# Marble Marcher: SE

```yaml
id: 3lKyDR
name: "Marble Marcher: SE"
author: michael0884
source_url: https://www.shadertoy.com/view/3lKyDR
local_folder: assets/love-top-1000/000195-3lKyDR-Marble_Marcher_SE
render_sample: artifacts/render-samples/3lKyDR-Marble_Marcher_SE.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。

## 视觉理解

截图停在标题菜单：大字标题、Play/Levels 两个选项、背景中有带重复分形细节的平台和强烈景深模糊。它已经不是单一视觉 demo，而是完整交互游戏入口；画面底部 pass 信息显示 image/common/多个 buffer/keyboard/cubemap/texture 都参与渲染。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲
fBufferA(像素, 上一帧A, 键盘纹理, 鼠标):
  从反馈第0行16个地址恢复鼠标、当前/前帧相机、球位置速度、计时模式、旗帜和分形参数 [1]
  若前5帧：载入关卡1并进入主菜单
  若在菜单：旋转展示相机；鼠标命中Play/Levels/关卡按钮时切换模式或 f载入关卡
  若在游戏：处理F/Backspace/R/P/O与WASD/方向键/QE
  根据平滑帧时估算 iterations = clamp(10*dt*60, 4, 32)
  重复iterations次：
    若倒计时结束：f物理迭代(分形最近点, 碰撞推出, 反弹, 重力, 摩擦, 操作力) [2]
  必要时用 f光线步进 限制第三人称相机穿模
  若球到旗帜距离 < 4×旗帜尺度：进入完成模式
  更新鼠标增量、计时器和16个状态纹素

fBufferB(当前A, 蓝噪声纹理, 环境Cubemap):
  f加载场景与相机
  用16相位Halton抖动生成主射线
  当前配置调用 f简单PBR着色：
    f光线步进主射线，最多256步，命中阈值=max(视角×距离, 1e-5)，距离>30时未命中 [3]
    命中后求材质/法线/GGX直射；阴影最多40步，随机AO最多7步
    未命中则采样Cubemap
  输出色调映射颜色RGB与首个交点深度A

fBufferC(当前B, 上一帧C, 当前A):
  去掉当前Halton抖动并读取B颜色/深度
  从深度重建世界点，按材质速度回退动态球位置
  用前帧相机与分辨率 f重投影 到上一帧C坐标
  在当前B的4×4邻域计算Oklab最小/最大并夹取历史颜色
  按越界、角度差、相机位移和前2帧条件拒绝历史
  当前色 + 0.9×有效历史 -> 累积色 [4]
  把(2/深度, 累积样本权重)打包进A通道并写回C反馈

fImage(当前C, 当前A, SDF字体纹理):
  根据C中样本权重在五点模糊与锐化之间 f自适应采样 [5]
  读取游戏模式与计时器
  主菜单绘制标题与Play/Levels；关卡菜单绘制Back和11关
  游戏中绘制倒计时或计时器；完成后绘制时间与继续提示
  输出最终画面

f帧循环():
  每帧按 Buffer A -> Buffer B -> Buffer C -> Image 执行
  物理固定跑4..32个子步；射线遇命中、超过30距离或跑满256步停止 [6]
  C的历史只推进一帧，首2帧清零；模式与游戏状态由A反馈持续
```

### 逻辑梳理

1. Common 定义场景、11 个关卡、16 个状态地址、SDF、材质、相机重投影和文字协议。Buffer A 的 `iChannel2` 是自身反馈，`iChannel3` 是键盘纹理。
2. Buffer A 以模式号管理主菜单、关卡菜单、游戏、完成和自由相机；按键既有按下沿事件，也有持续按住状态。鼠标位移、相机前后帧数据、球体和分形参数全部写回第 0 行。
3. 游戏物理不是刚体引擎：每个子步用分形距离场及四点有限差分估计最近表面点，再做穿透推出、法向反弹、重力、摩擦和输入力。子步数随平滑后的 `iTimeDelta` 在 4..32 之间变化。
4. Buffer B 的 `iChannel2` 读取当前 A，`iChannel1` 是蓝噪声，`iChannel3` 是 Cubemap。当前 `PATH_TRACING` 宏被注释，因此实际执行 `simple_shading`，而 6 bounce 折射路径只是在源码中保留的可选分支。
5. Buffer C 在 B 之后读取当前颜色/深度，并通过 `iChannel1` 自反馈取历史；它利用前一相机和动态球速度重投影，再做 Oklab 4×4 邻域夹取和多项拒绝，形成时域累积。
6. Image 读取当前 C、当前 A 和外部 SDF 字体图；它先依据历史样本权重自适应模糊/锐化，再按模式覆盖菜单、关卡名、倒计时、计时器和完成提示。
7. 三张外部资源职责明确：蓝噪声驱动 B 的采样，Cubemap 提供环境反射/背景，字体图只在 Image 生成文字；Buffer C 的历史和 A 的游戏状态则来自反馈纹理。

### 关键算法

**1. 16 纹素游戏与相机状态。** [固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md) 和 [反馈状态生命周期](../公共逻辑/反馈状态生命周期.md) 对应 A 的第 0 行：地址 0..15 保存鼠标、当前/前帧相机角度位置、前帧分辨率、相机速度、光方向、球位置/位移/速度、计时与模式、旗帜和三组分形参数。`MODE=GMODE*64+curLVL` 把模式与关卡压进一个 float。

**2. 距离场驱动的球体物理。** `closestPoint` 对分形距离做四点有限差分；每次距离查询内部有 12 次空间折叠。`PhysicsIteration` 用最近点距离判断接地，推出穿透、消除朝表面的速度并施加反弹，再积分重力、摩擦和操作力。每帧执行 `clamp(10*timers.z*60,4,32)` 次，倒计时为负时传入 `dt=0` 暂停球体，但计时仍推进。

**3. SDF 主射线与局部光照。** [SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 在 B 中使用 `scene=union(fractal,marble,flag)`。`trace` 最多 256 步，命中条件是步长小于 `max(CAM_ANGLE*travel,1e-5)`，超过 30 返回未命中；若耗尽 256 步，源码仍返回 `true`，这是边界风险。命中后四点法线进入 GGX，阴影最多 40 步且在命中或越过光程时停，AO 最多 7 步。

**4. 带速度补偿的时域累积。** C 用 B 的深度重建交点，`getMaterial` 给球体返回 `dMarblePos`，先减去该速度再投影到上一相机。历史色经 bicubic 采样后转 Oklab，被当前 B 的 `[-2,1]×[-2,1]` 共 16 个邻居范围夹取；前两帧清零，角差阈值 `6e-4`、屏外和相机位移共同削弱历史，最后乘 `REPROJECTION=0.9` 累积。

**5. 样本权重控制的终端滤波。** C 把逆深度和累积权重各量化到 16 bit 后塞进 alpha。Image 解码权重，用 `smoothstep(0.15,0.3, weight*(1-0.9))` 在 `k=-1` 的低样本五点模糊和 `k=1.25` 的高样本锐化间插值，再叠加 SDF 字体菜单。

**6. 多种停止条件共同守住实时预算。** 物理按 4..32 固定子步结束；分形每次固定 12 折；主 trace 在命中、距离超限或 256 步后结束；阴影/AO 分别以 40/7 为上限；TAA 每帧只取一份历史。可选 path tracing 若开启则最多 6 bounce，并在吞吐量通道和小于 `0.03` 或射线离开场景时提前停，但当前画面不走此分支。

### 难点效果怎样形成

- **同一 SDF 同时服务玩法与画面：** 分形距离既给球体最近点碰撞，也给相机防穿和 B 的可见表面；关卡参数改变折叠尺度、角度、偏移与颜色，就同时改变地形、物理和材质。
- **稳定而不僵硬的画面：** Halton 抖动和蓝噪声打散采样误差，速度补偿重投影跟随球体，Oklab 邻域夹取压制拖影，最终按样本数从模糊过渡到锐化。
- **完整游戏包装：** A 的状态机、11 关数据、倒计时和胜利吸附力与 Image 的 SDF 文本菜单叠加，让渲染器成为可操作游戏而非静态 marcher。
- **删层验证：** 把 C 的自反馈替换为零，B 的当前帧 PBR 与菜单仍可见，但时域累积消失，运动和细线边缘更易闪烁；删除 `closestPoint/PhysicsIteration` 的碰撞修正后，渲染仍能画出球和分形，球会穿入地形或持续坠落，玩法立即失效。

## 其他信息

### 可复用技巧

- 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。
- 距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。
- 菜单文字可以直接用 shader 字体绘制，不必依赖 DOM。
- 路径追踪和 cubemap 资源能让抽象分形平台获得更强材质感。

### 局限

- 当前截图只覆盖菜单态，真正关卡玩法还需要交互录制或多帧验证。
- 多 buffer 状态依赖键盘和历史帧，静态文档无法完整证明稳定性。
- 代码体量大，适合做深度案例，不适合作为普通生成模板直接复制。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把它从“菜单截图”提升为完整 Shadertoy 游戏/渲染工程案例。
- Pass / 状态结构：Common 定义分形关卡、球体、材质、PBR 与编码工具。Buffer A 读取 keyboard 和状态 buffer，处理 `KeyPressEvent()`、菜单点击、`LoadLevel()`、`PhysicsIteration()`、计时器、关卡与 marble 物理。Buffer B 读取 cubemap、噪声和状态，执行 `pathtrace()`/`ggxSample()` 等渲染采样。Buffer C 读取 B、历史帧和状态做 temporal/adaptive 合成。Image 读取渲染 buffer、状态和字体 texture，绘制菜单/文字与最终图。
- 核心算法：`de_fractal()`/`de_marble()` 同时服务渲染距离估计和游戏碰撞，`PhysicsIteration()` 用距离场法线、摩擦和按键力推进 marble。渲染侧包含 cubemap 环境、GGX 采样、Henyey-Greenstein 介质项和多帧合成；UI 侧用 shader 字体和 buffer 状态实现 Play/Levels 菜单。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 keyboard、cubemap、texture 和多 buffer 状态。它是完整交互应用，不是单帧视觉 demo。
- 预览边界：静态截图只验证标题菜单；完整能力需要键盘/鼠标进入关卡、等待路径追踪收敛，并采样游戏过程。
- 知识库用途：适合作为“Shadertoy 游戏状态机”“SDF 分形用于碰撞和渲染”“path-traced PBR game shader”“菜单/UI/物理/渲染多 buffer 分层”的深度案例。

### 质量审计记录

审计结论：这篇应归入 full Shadertoy game architecture / SDF fractal collision-and-rendering / multi-buffer stateful renderer。它已经超出视觉 demo，更接近把 Marble Marcher 的玩法、状态、菜单、物理和渲染移植到 Shadertoy。

教学手册中建议按 buffer 架构讲：Common 定义 `de_fractal`、`de_marble`、`scene`、材质和 PBR 工具，距离场既用于渲染又用于 marble 碰撞；Buffer A 用 1 行状态纹理保存鼠标、相机、marble 位置/速度、计时器、关卡参数，并处理 `KeyPressEvent`、菜单点击、`LoadLevel` 和 `PhysicsIteration`；Buffer B 从状态和 cubemap/噪声资源做 `simple_shading` 或 `pathtrace`，包含 GGX、Fresnel、Henyey-Greenstein、AO、shadow 和多 bounce 逻辑；Buffer C/Image 再做 temporal/adaptive 合成、菜单文字和最终输出。它非常适合做“shader 应用架构”章节的 capstone。

质量边界：当前截图只停在菜单，完整评估需要交互进入关卡、采样运动过程和收敛状态。源码未见统一明确许可证，并且是 Marble Marcher/CodeParade 作品移植；学习书中应强调架构分析价值，避免把它当作可直接复用的游戏模板。

### 原教学材料（迁移保留）

#### 当前代码阅读

`common.glsl` 集中定义几何、颜色编码、PBR 和关卡基础函数。`de_fractal`、`de_marble`、`mengerFold`、`boxFold` 等距离估计函数负责 Marble Marcher 的分形平台和球体碰撞；`pathtrace`、`ggxSample`、`fresnel`、`HenyeyGreenstein` 表明渲染层包含路径追踪/PBR 采样。

Buffer A 更像输入和物理状态层，包含 `PhysicsIteration`、`KeyPressEvent`、`LoadLevel`。Buffer B/C 负责渲染缓存、相机或时间积累，Image pass 做菜单、文字和最终输出。它是“游戏状态 + 分形 SDF + path tracing + UI”的多 buffer 工程。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。

学习要点：
- 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。
- 距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。
- 菜单文字可以直接用 shader 字体绘制，不必依赖 DOM。
- 路径追踪和 cubemap 资源能让抽象分形平台获得更强材质感。

练习方向：
- 第一阶段定义状态纹理。用一条状态纹理保存菜单页、关卡号、球体位置/速度、相机参数和计时器，并用调试文本显示当前状态值。
- 第二阶段做菜单状态机。实现 Play/Levels 两级菜单跳转、鼠标点击、键盘确认和返回，确认 UI 状态和游戏状态都能跨帧保存。
- 第三阶段写简化距离场。实现简化 `de_fractal`/`de_marble`，让同一距离函数同时用于 raymarch 命中、球体碰撞法线和关卡地形判断。
- 第四阶段验证物理迭代。在灰盒材质下调 `PhysicsIteration`、重力、摩擦、弹性和碰撞法线，先让球体运动稳定，再加入高质量渲染。
- 第五阶段拆 Buffer A 逻辑。把键盘事件、菜单点击、`LoadLevel`、输入边沿检测、持续按键和状态保存分开写，避免游戏逻辑散落到显示 pass。
- 第六阶段拆渲染链路。把低采样 pathtrace/simple shading、temporal accumulate、Image UI 分成三层，分别观察未收敛采样、累积后画面和菜单文字覆盖。
- 第七阶段做玩法验证清单。记录进入关卡、重置、不同关卡加载、球体运动、采样收敛和菜单覆盖，不以静态菜单截图代表完整验证。
- 第八阶段整理为 shader 应用架构。列出 Common、Buffer A、Buffer B/C、Image 各自拥有的数据和职责；强调它是架构分析案例，不是可直接复用的游戏模板。
- 增加多 buffer 应用架构图。Common、Buffer A 状态/物理、Buffer B pathtrace、Buffer C temporal 合成、Image UI 的读写关系和状态 texel 布局统一展示。
- 做菜单到关卡状态机。Play/Levels、关卡号、球位置/速度、相机、计时器和输入边沿检测分层显示，避免只用菜单截图代表完整能力。
- 建距离场双用途面板。`de_fractal/de_marble` 同时用于渲染和碰撞，显示 ray hit、物理法线、碰撞深度和关卡材质。
- 做采样收敛视图。simple shading、pathtrace 低采样、temporal accumulate、Image 菜单覆盖四层并排，说明游戏画面需要时间收敛。
- 前端展示建议：提供 state texture viewer、input replay、physics debug、render convergence、menu overlay 和“完整玩法需交互验证”提示。
