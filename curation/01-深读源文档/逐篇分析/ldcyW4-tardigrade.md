# tardigrade

```yaml
id: ldcyW4
name: tardigrade
author: zguerrero
source_url: https://www.shadertoy.com/view/ldcyW4
local_folder: assets/love-top-1000/000172-ldcyW4-tardigrade
render_sample: artifacts/render-samples/ldcyW4-tardigrade.png
deep_status: reviewed_code_local_preview_issue
```

## 简介

一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。

## 视觉理解

历史本地截图是黑屏，只剩预览遮罩。渲染报告没有显式编译错误，但 Image 依赖 Buffer A/B/C/D 的模糊链，旧截图没有得到有效 buffer 输出，因此预览不能代表原作，后续需要用当前 viewer 重跑验证。

从源码看，它应是一个 raymarched 水熊虫模型：椭球躯体、口器、牙齿、多对腿和爪子，外加背景、三向纹理、曲率和多级 blur 后处理。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f水熊虫场(世界点) -> 距离估计:
    [1] 形变点 = f沿身体轴时间扭转(世界点)
    身体 = f平滑合并4个椭球并减去尾部孔洞(形变点)
    身体 -= 0.15 * f柱面纹理位移(形变点, 纹理0)
    头部 = f椭球头口与周期牙齿布尔组合(形变点)
    对称点 = (-f绝对值(形变点.x), 形变点.yz)
    对 四组腿:
        腿 = f椭球腿与三枚旋转椭球爪合并(对称点)
    返回 f平滑合并(身体, 四组腿, 头部)
函数 f缓冲区A(像素坐标) -> (灰度, 末次距离, 0, 迭代比例):
    相机射线 = f鼠标或时间轨道相机(像素坐标)
    [2] 追踪结果 = f最多128轮整距推进(相机射线, f水熊虫场, 阈值0.01, 最远30)
    背景 = f两次纹理0与太阳方向合成(相机射线)
    如果 追踪结果.末次距离 < 0.01:
        法线曲率 = f四点法线与曲率(命中点, 5次场查询)
        遮蔽 = f三层法线采样(命中点)
        表面纹理 = f三向投影纹理1(命中点, 法线曲率.法线)
        灰度 = f曲率漫反射镜面边缘光合成(表面纹理, 法线曲率, 遮蔽)
    否则: 灰度 = 背景
    [3] 返回 (灰度, 追踪结果.末次距离, 0, 追踪结果.迭代次数 / 128)
函数 f模糊链(像素坐标):
    [4] 缓冲区B = f源码五点偏移采样(缓冲区A, 距离1.5)
    缓冲区C = f源码五点偏移采样(缓冲区B, 距离3.0)
    缓冲区D = f源码五点偏移采样(缓冲区C, 距离6.0)
函数 f图像输出(像素坐标) -> 输出颜色:
    扭曲坐标 = 像素坐标 + 0.005 * f双层正弦位移(像素坐标, 时间)
    模糊数据 = f采样(缓冲区D, 扭曲坐标)
    [5] 强度 = (模糊数据.x + 1.5 * 模糊数据.w) * f噪声调制(模糊数据.y)
    输出颜色 = f幂次色调(1.1 * 强度, 1.75)
```

### 逻辑梳理

1. Common 定义共享模糊函数；Buffer A 读取两张重复纹理，独立完成相机、距离场建模、raymarch 和灰度着色。
2. 水熊虫由四段身体椭球、头口、周期牙齿和四组镜像腿组成；每组腿再合并一个腿椭球与三枚旋转爪椭球。
3. 主射线最多推进 128 次，以末次距离小于 `0.01` 或总距离超过 30 停止；纹理位移、平滑布尔和近似椭球使其只是距离估计。
4. 命中后五次场查询同时重建法线与曲率，三次场查询形成经验遮蔽，再用三向纹理、漫反射、镜面和边缘光得到单通道表面结果。
5. Buffer A 将灰度、末次距离和迭代比例打包到 x、y、w；B、C、D 依次消费上一层，没有上一帧反馈。
6. 三个模糊 Pass 的循环变量写错，实际每级只采 5 点且固定纵向偏移，并非预期的 `5×5` 核；这个错误会贯穿全部四通道。
7. Image 对 Buffer D 坐标做轻微正弦扭曲，把灰度、迭代比例和距离调制混为强度，再以 1.75 次幂形成高反差微距风格。

### 关键算法

**1. 对称椭球生物与局部纹理位移。** `Tardigrade()` 先由 `TransformPosition()` 按 z 位置和时间扭转 yz、xy 平面，再平滑合并四个身体椭球。`symPos=(-abs(x),y,z)` 把左右两侧折到同一局部空间，一份四腿代码便同时描述两侧。每组 `Leg()` 固定评估 1 个腿椭球和 3 个爪椭球；身体、头、腿还各读取一次 `iChannel0` 做位移，因此每次完整场查询固定有 3 次纹理0采样。位移和 smooth CSG 让返回值成为经验距离估计。

**2. 整距推进与命中后查询预算。** `RayMarch()` 每轮执行 `totalDist += dist` 与 `pos += dist*rayDir`，最多 128 轮，在 `dist<0.01` 或 `totalDist>30` 时退出。它没有步长安全系数，位移过强时可能跨过薄爪。命中后 `NorCurv()` 调 5 次 `Tardigrade()`，`AO()` 再调 3 次，因此一条命中射线最多 136 次场查询，对纹理0形成 `136×3=408` 次几何位移采样。一般停止边界见[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。

**3. Buffer A 的四通道协议。** 输出为 `vec4(res, dist.x, 0, dist.z)`：x 是主体或背景灰度，y 是追踪结束时最后一次场值，w 是实际迭代数除以 128，而不是线性深度。命中路径除 408 次几何位移采样外，背景方向最多再采纹理0四次，三向投影固定采纹理1三次。后续模糊会同时平均 x、y、w，所以 Image 读取到的是被空间滤波后的诊断量，而非原始几何数据。

**4. 写错变量后的真实五点模糊。** Common 原文是外层 `for(i=-2;i<=2;i++)`，内层却写成 `for(j=-2;i<=2;i++)`：判断和增量都操作 `i`。第一次进入内层后，`i` 从 -2 递增到 3，`j` 永远等于 -2；随后外层再把 `i` 加到 4 并结束。因此每级只采 `(i,-2), i=-2..2` 五点，且偏移还乘以离屏幕中心的径向权重 `v`。它既不是 25 taps，也不是无限循环；修正为真正的 j 循环会显著扩大且对称化模糊。

**5. 把颜色、场值和步数重新解释为风格强度。** Image 只采一次 Buffer D。`SinusNoise()` 用两层耦合正弦把 UV 偏移最多约百分之一量级；随后 `x+1.5w` 把模糊灰度与步数热度相加，`mix(1,h,clamp(y,0.5,1))` 再按模糊场值引入 `[0.8,1]` 的哈希颗粒。这里的 y 不是规范化深度，所以该调制是风格化数据复用，不是景深或物理雾。

### 难点效果怎样形成

- 水熊虫识别度来自“分段椭球躯干 + 镜像四对腿 + 三爪结构 + 口器牙齿”。删除三爪 `Claws()` 后身体和腿仍完整，但足端会变成圆钝椭球，微观生物特征明显下降。
- 软体表面来自几何纹理位移、三向材质纹理、曲率乘色和边缘光四层。只关闭柱面位移会保留材质斑驳与光照，但轮廓和法线上的细褶皱消失。
- 最终朦胧高反差来自错误五点链、UV 正弦扭曲、迭代比例增亮和幂次色调。直接绕过 B/C/D、让 Image 读取 Buffer A 后，模型与着色仍在，固定纵向拖影和多级柔化会消失，也能据此定位历史黑屏是在主体还是后期链。

## 其他信息

### 可复用技巧

- 生物建模可以从 ellipsoid 组合开始，先做好躯体、头、肢体和重复爪子的层次。
- 对称肢体用 `symPos = vec3(-abs(pos.x),...)` 能把左右建模成本减半。
- 曲率项配合 triplanar texture 能给软体表面增加褶皱感。
- 多级 blur buffer 适合给微距/柔焦类画面补后期质感。

### 局限

- 历史本地 renderer 下多 buffer 链未正常出图，预览为黑屏；当前静态能力已覆盖 buffer/texture，需重新验证运行结果。
- Common 的 blur 双循环把内层条件和增量都误写为 `i`；实际每级执行 5 次固定行采样，结果与预期二维模糊不同。
- 模型由大量手调椭球和旋转构成，修改姿态或比例需要逐项调参。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。

学习要点：
- 生物建模可以从 ellipsoid 组合开始，先做好躯体、头、肢体和重复爪子的层次。
- 对称肢体用 symPos = vec3(-abs(pos.x),...) 能把左右建模成本减半。
- 曲率项配合 triplanar texture 能给软体表面增加褶皱感。
- 多级 blur buffer 适合给微距/柔焦类画面补后期质感。

练习方向：
- 第一阶段只单独渲染 Buffer A。用 ellipsoid、sphere 和 smooth CSG 搭出身体、头、口器、牙齿、四组腿和重复爪子，先不接 B/C/D 模糊链；目标是确认主体 SDF 建模本身成立，避免被后期 pass 的兼容问题干扰。
- 第二阶段给每个部件上 debug 材质 ID。身体、头、腿、爪、牙齿、背景分别用伪彩色显示，逐层打开 `Tardigrade()` 中的组合；学习重点是复杂生物模型也可以拆成一组可验证的椭球和局部 CSG。
- 第三阶段练习对称建模。使用 `symPos = vec3(-abs(pos.x), ...)` 复用左右肢体，再分别关闭/开启对称坐标，观察左右腿和爪子如何用同一份 SDF 描述；这一步适合作为软体角色程序建模的基础模式。
- 第四阶段加入局部动画。用 `TransformPosition` 给整体身体或腿部做轻微蠕动，不直接移动最终坐标，而是在建模局部空间中变形；比较局部坐标动画和屏幕空间扭曲的差异。
- 第五阶段叠软体表面细节。加入 `ZCylindricalDisplace`、triplanar texture、曲率估计、rim light 和 specular，先看纯椭球版本，再看有褶皱/微距质感的版本；总结哪些细节属于形体，哪些属于材质读感。
- 第六阶段逐级恢复后期链路。依次打开 Buffer B、C、D 的模糊，再打开 Image pass 的 `SinusNoise` 扭曲和色调增强，每一步截图对比主体清晰度、柔焦范围和画面氛围；出现黑屏时优先回退到 Buffer A。
- 第七阶段专门修读 `BlurPass` 风险。检查内层循环变量条件，把错误的 `i/j` 使用作为代码审计案例；记录这种多 pass shader 里“一个后期小循环错误导致整条预览链失效”的排查流程。
- 最后把它整理成“从椭球到微距生物”的案例：主文档讲 Buffer A 建模，附录讲 blur chain 与兼容风险；这样学习者能先学到稳定建模方法，再理解后期风格管线。

### 学习拆解与前端展示补充

- 增加 BufferA-first debug flow。先显示主体 raymarch、material id、normal/curvature、triplanar texture，再逐级打开 Buffer B/C/D blur 和 Image 扭曲。
- 做 tardigrade-body atlas。拆身体 ellipsoid、头部、口器、牙齿、四组腿、爪子、对称坐标、局部蠕动和材质分区。
- 建 blur-chain diagnosis panel。显示 Common `BlurPass` 源码风险、B/C/D 模糊半径、每级输入输出、黑屏定位和单独禁用后期后的结果。
- 做 soft-body-surface lab。对比纯 ellipsoid、Z cylindrical displacement、triplanar texture、curvature、rim/specular 和最终微距软体读感。
- 前端展示建议：提供 BufferA/B/C/D/Image pass split、body-part toggles、symmetry/debug axes、curvature/texture channels、blur loop warning badge、preview-limited badge 和“程序软体生物建模 + 多 pass 柔焦后期非稳定截图样本”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧本地预览受限和 4 个 buffer 的多 pass 链；静态能力为 `complete`，真正风险在 buffer 顺序和 blur pass。
- Pass / 输入：Common + Buffer A/B/C/D + Image。Buffer A 读两张 texture 并渲染主体；Buffer B/C/D 逐级读上一层 buffer 做 blur；Image 读 Buffer D。未发现 video、volume、sound 或 mesh/model 资源。
- 源码确认：`Tardigrade()` 用 `sdEllipsoid`、`sdSphere`、`smin/smax`、`Leg()`、`Claws()`、`Teeth()` 拼出水熊虫；`RayMarch()` 最多 128 步；`NorCurv()` 同时求法线和曲率；`TriplanarTexture()` 叠纹理褶皱；Image 用 `SinusNoise()` 扭曲最终 buffer。
- 特殊风险：Common 的 `BlurPass()` 内层循环条件写成 `for(float j = -2.0; i <= 2.0; i++)`，这很可能导致本地或不同 GLSL 编译器行为异常；黑屏排查应先隔离 Buffer A，再修正/验证 blur。
- 教学补充：先单独渲染 Buffer A 确认水熊虫主体，再逐级开启 B/C/D；若 Buffer A 正常而 Image 黑屏，问题集中在 blur chain。

### 质量审计记录

审计结论：这条应归入“生物 SDF 建模 + 多 pass 柔焦后期”，同时在前端标成预览风险条目。它的主体建模很有价值，但历史本地截图黑屏，原因更可能来自 blur chain / pass 编译兼容，而不是 Buffer A 主体完全无效。

教学拆解应以 Buffer A 为主。`Tardigrade` 用 `sdEllipsoid`、`sdSphere`、`smin/smax` 拼身体、头、嘴、牙齿、四组腿和重复爪子；`symPos = vec3(-abs(pos.x), ...)` 复用左右肢体；`TransformPosition` 给整体蠕动；`ZCylindricalDisplace`、textureLod、triplanar texture 和曲率项共同制造微距软体褶皱。这个部分适合写成“从椭球搭软体生物”的步骤化案例。

后期链路需要明确画出来：Common 定义 `BlurPass`，Buffer B/C/D 逐级以 1.5、3.0、6.0 采样距离模糊，Image 再用 `SinusNoise` 扭曲和色调增强。这个结构说明多 pass 并不只是性能拆分，也能作为图像风格管线。

质量边界：Common 中 `BlurPass` 内层循环源码为 `for(float j = -2.0; i <= 2.0; i++)`，条件和增量都错误地使用了 `i`，这是明确的兼容风险。前端预览/渲染器应先支持单独打开 Buffer A，再逐级排查 B/C/D。源码没有明确许可证声明，并依赖两张纹理，知识库以分析和链接引用为主。
