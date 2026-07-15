# Lightsaber Duel

```yaml
id: lsVXRh
name: Lightsaber Duel
author: Maurogik
source_url: https://www.shadertoy.com/view/lsVXRh
local_folder: assets/love-top-1000/000210-lsVXRh-Lightsaber_Duel
thumbnail: assets/love-top-1000/000210-lsVXRh-Lightsaber_Duel/thumbnail.jpg
render_sample: artifacts/render-samples/lsVXRh-Lightsaber_Duel.png
deep_status: reviewed_visual_and_code_lightsaber_sdf_volume_runtime_issue
```

## 简介

一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。

## 视觉理解

源站缩略图是有效画面：夜色雾气中两个简化卡通角色进行光剑对决，一把红色、一把绿色，光剑照亮角色、地面和周围体积雾。本地 `render_sample` 仍是黑屏/loading，因此不能用本地截图评价视觉质量，但源码和缩略图可以确认预期效果。

视觉上它应归入“光剑/能量线 + 程序角色动画 + 体积雾夜景”。作品包含明确 Star Wars/lightsaber 语境，只适合作为个人学习和技术拆解参考。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加

函数 f初始化并动画角色(时间):
    f初始化绝地角色(); f初始化西斯角色()
    把两角色分别平移到 x=+2.7 与 x=-2.7，并旋转到相向姿态
    [1] 入口阶段使用 -4.5 到 0 秒，之后把时间折回 9.5 秒动作循环
    f按时间段执行站姿_攻击_格挡_旋转动作()
    f简化逆运动学对齐光剑_持剑手_身体_脚与眯眼形变()
    f预计算两角色的光剑与剑柄局部偏移()

函数 f场景查询(世界点):
    绝地点 = f变换到角色局部(世界点, 绝地逆旋转与平移)
    西斯点 = f变换到角色局部(世界点, 西斯逆旋转与平移)
    [2] 角色距离与材质 = f组合身体蛋形_眼嘴手脚_剑柄_缓存光剑距离(绝地点, 西斯点)
    地面距离 = f绝对平面距离(世界点, y=-1)
    柱点 = f在世界xz平面周期重复(世界点 - (7.5,0,2), 周期 15)
    六棱柱距离 = f六棱柱距离(柱点, 半径 1.5, 半高 3)
    返回三者最近距离及对应材质

函数 f雾密度(世界点):
    [3] 五频体噪声 = f采样体纹理(0.02 * 世界点 - 上升时间相位, 5 层)
    返回 0.03 + 2 * f高度雾门控(世界点.y, 世界点.xz长度, 五频体噪声)

函数 f追踪场景与雾(射线):
    行进距离 = 0; 上次场距离 = 0; 上次步长 = 0; 透射率 = 1; 散射光 = 0
    剑间距离 = f沿绝地光剑固定采样33点并查询西斯光剑()
    接触增亮 = 1 + 3 * f接近门控(剑间距离, 0.3, 0.15)

    最多循环 256 次:
        世界点 = 射线.起点 + 行进距离 * 射线.方向
        [4] 查询两把光剑胶囊距离、剑柄邻近增强、重叠增强与各4次差分得到的灯光方向
        抖动雾点 = 世界点 + 射线.方向 * 上次场距离 * (像素随机数 - 0.5)
        雾密度 = f雾密度(抖动雾点)
        两把剑各沿灯向取2个雾影样本，得到入射光
        段散射 = 入射光 * (1 - f指数(-雾密度 * 上次步长)) / 雾密度
        散射光 += 透射率 * 段散射
        透射率 *= f指数(-雾密度 * 上次步长)
        如果 透射率 < 0.005: 结束循环

        场记录 = f场景查询(世界点)
        步长偏置 = f最大值(0.6, 2 * 行进距离 / 75)
        当前步长 = 场记录.距离 * 步长偏置
        行进距离 += 当前步长
        上次场距离 = 场记录.距离; 上次步长 = 当前步长
        [5] 如果 场记录.距离 <= 0.01:
            法线 = f四面体差分法线(世界点, 4 次场景查询)
            环境遮蔽 = f采样二维噪声纹理(世界点)
            表面色 = f环境光加两把剑的包裹漫反射与高光(场记录, 法线, 环境遮蔽)
            结束循环
        如果 行进距离 >= 75 或 已执行最后一步: 使用夜空色并结束循环

    返回 f以透射率混合背景雾与表面并加散射光()

函数 f渲染像素(像素坐标, 分辨率, 时间, 鼠标):
    像素随机数 = f采样二维噪声纹理(像素坐标 / 1024) 并混入帧号
    f初始化并动画角色(时间)
    [6] 构造鼠标x与时间驱动的环绕相机，生成世界空间射线
    构造固定夜景天空，并从二维噪声纹理采样星点
    颜色与距离 = f追踪场景与雾(射线)
    未命中时叠加星点与太阳小亮斑
    输出 f伽马编码(颜色, 1 / 2.2)
```

### 逻辑梳理

1. `shader.json` 只有 Image Pass，但有两个外部 byte 资源：`iChannel0` 是 2D 噪声纹理，`iChannel1` 是 3D volume；两者 sampler 均为 mipmap、repeat、`vflip=true`、`srgb=false`。当前目录只保存引用信息，没有媒体资源副本。
2. 每像素先重建两份 `StickmanData`，把时间切成 4.5 秒入口和 9.5 秒循环，再由动作片段与简化 IK 计算角色、手脚和光剑姿态。
3. 场景查询在世界空间组合 y=-1 地面、周期 15 的六棱柱和两个角色；角色内部继续进入角色、身体、手脚、嘴和光剑各自局部空间。
4. 默认 `QUALITY_MEDIUM`、`TWO_EGGS`、体积雾、体积阴影和高质量剑光方向均启用；每轮先用光剑距离求近场强光，再对世界空间高度雾执行分段散射与透射率递推。
5. 同一循环随后查询最近表面，并用 `distance*max(0.6,2*t/75)` 前进；它兼做 sphere tracing 和非均匀步长体积积分，体积段长度实际使用上一轮算出的 `dStep`。
6. 命中 `dist<=0.01` 后才做四次场查询估算法线、一次纹理 AO 和红绿剑表面照明；到 75、耗尽 256 步或透射率低于 0.005 时终止。
7. 追踪结果与背景雾、沿程散射合成；未命中再加星点和太阳亮斑，最后整体执行 `pow(1/2.2)`。

### 关键算法

**1. 分段动作与简化 IK。** `animateJedi` 和 `animateSith` 先处理 `[-4.5,0]` 的入场，再对非负时间取 `mod(t,9.5)`；宏按互斥时间区间调用 pose、hit、parry、whirling 和 forward 过程，末尾统一 `invKinematics` 对齐光剑方向、持剑手和身体。没有骨骼缓存或上一帧状态，每像素都会从初始角色完整重算同一时刻姿态。

**2. 分层局部坐标 SDF。** `colorDistanceField` 对每个角色调用 `fStickman`，以蛋形体表示身体、眼嘴与手脚，以 capsule 表示剑柄和光剑，再和世界地面、重复六棱柱取最近项。`FieldData.fSaber` 由主循环当前点预先写入，辅助法线的偏移场查询仍复用这个缓存值，因此靠近光剑时它不是纯函数式的完整重算，调用顺序会影响距离梯度的可信度。

**3. 五层高度雾。** `layeredNoise` 对[多频信号叠加](../公共逻辑/多频信号叠加.md)的参数为 5 层、频率每层乘 2、权重 `0.5/0.25/0.125/0.08/0.0625`，每次 `atmThickness` 恰好读取 `iChannel1` 五次。噪声控制高度雾上下边界，常量 `0.03` 保证整个场景仍有稀薄介质；它不是流体反馈。

**4. 光剑近场光与分段体积积分。** 循环外 `distBetweenSabers` 固定沿一把剑取 33 点，每点查询另一把剑一次；循环内默认双角色每步直接查询 2 次光剑距离，并为两把剑各做 4 次差分查询求灯向。中质量体积阴影每把剑再调用 2 次 `atmThickness`，加主雾样本后每 march 步为 5 次雾密度求值、即 25 次 `iChannel1` 读取，256 步理论上限 6400 次。`Sint=(S-S*exp(-cloud*dStep))/cloud` 与透射率递推表达齐次段散射，但这里的 `dStep` 和抖动距离来自上一轮，首轮为零长度段。

**5. 表面终止与辅助查询。** 表面距离小于等于 `0.01` 时结束；超出 75 或 256 步预算也结束，透射率低于 `0.005` 则在场查询前退出。命中法线固定做 4 次 `distanceField`，随后 `noise3` 读取 `iChannel0` 一次给 AO；源码先以初值 `roughness=0` 调 `computeNormal`，之后才令 `roughness=dfRes.w`，所以材质粗糙度的法线扰动实际为零，只保留 AO 纹理值。透射率提前退出路径没有先初始化 `rmRes`，是当前顺序的潜在未定义结果边界。

**6. 固定夜景与屏幕输出。** `day` 被硬编码为 0，日夜和日落公式始终落在夜间；太阳表面照明调用也被注释。`iChannel0` 每像素至少读取两次，分别用于步进抖动和星点，命中时再多一次 AO。`QUALITY_HIGH/LOW/OFF`、单角色路径和延迟时间抖动均未启用；其中移除 `TWO_EGGS` 后，循环外剑间距离仍会读取西斯数据，源码并未完整保护该降级路径。

### 难点效果怎样形成

- **可读的程序角色动作：** 蛋形和 capsule 提供低部件数轮廓，时间段函数给攻击节奏，IK 把手和身体跟随剑目标；动作清晰主要来自姿态而不是表面细节。
- **光剑同时贯穿多条数据流：** 同一个 capsule 距离用于可见剑身、逆平方近场强度、灯向差分、角色表面照明、雾中散射和两剑接触增强，因此几何与发光不会轻易脱节。
- **夜雾中的红绿光柱：** 五层体噪声塑造介质厚度，分段消光保留前后遮挡，两次灯向雾影削弱被厚雾遮住的光；接触时全链路一起乘最高 4 倍增亮。
- **复杂度集中位置：** 最昂贵的不是角色 SDF 数量本身，而是每 march 步的 10 次光剑距离评估和 25 次 volume 纹理读取，以及命中后的 4 次完整场查询。
- **删层验证：** 关闭 `VOL_FOG` 后，角色、剑身、表面红绿照明、星空和动作仍存在，但空气中的彩色光束与距离层次消失；保留雾而删除剩余透射率乘法，远处散射会穿过近处浓雾持续叠亮。

## 其他信息

### 可复用技巧

- 复杂角色不一定需要模型；少量 egg/capsule SDF 加姿态数据就能形成可读角色动画。
- 光剑这类线状强光源可用“到 capsule 的距离场”同时服务于几何、表面照明和体积散射。
- 预览失败时要区分本地 WebGL/volume 支持问题和源码本身的技术价值。

### 局限

- 本地样张仍是失败样本；需要继续排查 volume 纹理与 `textureLod` 路径。
- 作品包含 Star Wars/lightsaber 语境和外部 IP 指涉；适合作个人学习理解，不应进入训练素材池。

### 旧版教学内容

#### 当前代码阅读

这是单 Image pass，但源码规模很大。前半部分定义质量档位、体积雾、光剑颜色、SDF primitive、旋转/对齐矩阵和 `StickmanData`。角色由 egg/sphere/capsule/hex prism 等 SDF 组成，手脚、眼睛、嘴和光剑都有独立 deform/rotation。`animateJedi`、`animateSith` 用一系列 pose/hit/parry/whirling/forward 动作片段构成 9.5 秒循环，并通过简化 inverse kinematics 把手、身体和光剑方向对齐。

后半部分 `colorDistanceField` 把角色、地面和重复 hex 柱体放到场景里；`rmAtmosphere` 同时 sphere trace 表面和积分体积雾。每一步都会计算两把光剑到当前采样点的距离，距离越近发光越强；两把光剑接近时还有 contact light 增强。体积部分参考 Seb Hillaire 风格的 volumetric light integration，表面部分用光剑方向做局部照明。

#### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。

学习说明：

一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。

学习要点：
- 复杂角色不一定需要模型；少量 egg/capsule SDF 加姿态数据就能形成可读角色动画。
- 光剑这类线状强光源可用“到 capsule 的距离场”同时服务于几何、表面照明和体积散射。
- 预览失败时要区分本地 WebGL/volume 支持问题和源码本身的技术价值。
- 手写姿态序列和简化 IK 可以驱动清楚的攻击、格挡、旋转和接触闪光，不必引入骨骼模型。
- `rmAtmosphere` 同时 sphere trace 表面和积分雾体，光剑距离场每一步都参与红/绿散射。
- 外部 IP 指涉明显，应作为个人学习/reference-only 技术拆解，不进入可复用素材语境。

练习方向：
- 第一阶段搭简化 stickman。用 capsule、egg、sphere、hex prism SDF 拼头、身体、手臂、腿、手脚和光剑柄，每个部件使用局部坐标，并输出骨骼点/关节点调试图。
- 第二阶段写姿态与简化 IK。准备站立、攻击、格挡、旋转 2 到 4 个关键姿态，让手部目标对齐光剑 capsule，再做时间插值和左右角色相位差。先保证动作清楚，再加体积光。
- 第三阶段让光剑距离场多用途。把红/绿光剑 capsule 距离同时用于可见几何、表面照明、体积散射和接触闪光，分别输出红剑距离、绿剑距离、两剑接近度和 contactLightPower。
- 第四阶段拆 `rmAtmosphere`。先只 sphere trace 表面，再只显示 volume noise，再逐步加每步 transmittance、红/绿散射、接触闪光和背景雾，定位黑屏来自表面、volume 还是透过率。
- 第五阶段导出关键调试帧。导出无雾表面版、只显示 volume noise 版、完整体积版，以及 9.5 秒循环中的 entrance、parry、contact、whirling 帧。建立复杂 shader 的分层排查样例。
- 第六阶段写 reference-only 边界。它可学习 SDF stickman 动画、线状强光源和体积散射；但有外部 IP 指涉和本地 volume 预览风险，应作为个人学习/reference-only 技术拆解。
- 增加动作时间轴面板。9.5 秒循环中 Jedi/Sith 的 pose、hit、parry、whirling、forward、contactLightPower 逐段列出，并配关键帧截图位。
- 做 stickman 骨架调试。输出关节点、IK 目标、手部到光剑方向误差、身体朝向和每个 capsule/egg primitive 的对象 ID，帮助分离动作和渲染。
- 建光剑多用途距离图。红剑/绿剑 capsule 距离、几何 glow、表面照明、体积散射和接触闪光分别显示，说明同一距离场服务多层视觉。
- 做 runtime 失败排查卡。禁用 fog、显示 volume noise、显示 transmittance、显示 surface hit、源站缩略图对照和当前本地黑屏状态统一呈现。
- 前端展示建议：提供 action timeline scrubber、stickman rig debugger、saber distance-field viewer、volume-fog diagnostics、reference-only badge 和“预览受限”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 volume 输入、预览失败、复杂 SDF 角色动画、体积雾和外部 IP 风险；需要把技术价值和复用边界分开。
- Pass / 状态结构：单 Image pass。源码定义 `StickmanData/FieldData`、egg/sphere/capsule/hex prism 等 SDF primitive、`animateJedi/animateSith` 时间轴、pose/hit/parry/whirling/forward 动作和简化 IK；`fStickman/fSaber/fHandle` 生成角色与光剑距离场，`colorDistanceField` 合并角色、地面和重复柱体。`rmAtmosphere` 同时 sphere trace 表面并沿 ray 积分雾，采样两把光剑到当前点的距离作为红/绿散射，光剑接近时 `contactLightPower` 增强碰撞闪光。
- 资源判断：没有模型资源；依赖 noise texture ch0 和 volume ch1。当前 capability 已支持 volume，但历史 compile failure 仍要求重跑截图和 `textureLod` 路径验证。
- 预览边界：黑屏不能评价动画；需要固定 9.5 秒循环中的关键动作帧，并检查 volume 采样是否非空。
- 调试建议：导出 entrance/parry/contact/whirling 四帧，另导出禁用 volume fog 版；知识库拆“SDF stickman animation with pose macros”“lightsaber capsule as geometry and volumetric light”“IP/reference-only shader tagging”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与视觉质量审计，可作为 SDF 角色动画、光剑 capsule 光源和体积散射综合案例进入教学手册；当前本地 runtime 黑屏，前端应标记为渲染链路受限，并优先展示缩略图与源码分析。
- 技术定位：角色完全由 egg/sphere/capsule/hex prism 等 SDF primitive 组合，没有模型资源。`animateJedi` / `animateSith` 用时间片段、姿态宏和简化 IK 驱动 9.5 秒循环，`fSaber` 既是光剑几何距离场，也是表面照明与体积散射的强光源。
- 运行依赖判断：输入包含 noise texture 和 volume 纹理；旧/当前本地样张对 volume 或 `textureLod` 仍不稳定，但源站缩略图证明预期画面不是黑屏。
- 教学边界：可学习“程序角色动画”和“线状强光源的体积照明”；外部 IP 指涉要在前端和手册里保留 reference-only 提示。
- 后续渲染排查：先导出禁用 `VOL_FOG` 的表面版，再单独显示 `layeredNoise(iChannel1)`，最后恢复 fog 检查 `rmAtmosphere` 的 transmittance 是否过早归零。
