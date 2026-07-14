# Voxel Cone Tracing

```yaml
id: WdlyWs
name: Voxel Cone Tracing
author: Mathis
source_url: https://www.shadertoy.com/view/WdlyWs
local_folder: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing
thumbnail: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_cone_tracing
```

## 简介

一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。

## 视觉理解

画面是一个小型体素化室内场景：棋盘式发光墙、墙体和地面球体在房间角落里产生柔和的间接照明、阴影和镜面反射。缩略图能看到典型 voxel cone tracing 的效果：亮色墙面把绿色光泄到附近表面，球体和地面保留高光。

原始标签包括：global, illumination, light, voxel, cone, tracing。它适合作为“在 Shadertoy 里用 cubemap 伪装 3D voxel volume”的工程参考。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::立方体贴图中的三维体数据分页
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::反馈状态生命周期
函数 f缓冲区A(像素坐标):
    状态 = f读取上一帧缓冲区A(像素坐标)
    若 首帧: [1] 状态 = f初始化鼠标_视角_位置_太阳参数(像素坐标)
    否则: 状态 = f按鼠标键盘更新相机与太阳(状态)
    输出 = 状态
函数 f立方体页(立方体方向):
    若 非正z主面: 输出 = 0
    页面坐标 = f方向转正z面坐标(立方体方向, 1024)
    若 页面坐标.y < 320:
        [2] 体素坐标 = f反解64尺度切片(页面坐标)
        场样本 = f场景SDF(体素坐标/8, 时间)
        输出 = f编码发光颜色与占用权重(场样本, 距离阈值1/16)
    若 320 < 页面坐标.y < 384:
        [3] 输出 = f平均上一帧立方体页的两个下级体素(页面坐标, 层级1到5)
函数 f读取体素层级(体素坐标, 层级):
    [4] 两个切片样本 = f从正z面对应层级取样(体素坐标)
    返回 f切片插值(两个切片样本) * f体积边界衰减(体素坐标)
函数 f锥追踪(起点, 方向, 锥半径, 起始距离):
    累积 = 0; 距离 = 起始距离
    循环 步号 = 0 到 57:
        足迹 = f最大值(1, 距离*锥半径); 层级 = f对数2(足迹)
        样本 = f层级间插值(f读取体素层级(起点+方向*距离, 层级))
        [5] 累积 += 样本 * (1-累积.a); 距离 += 足迹
    返回 累积 + f未遮挡天空(方向, 1-累积.a)
函数 f图像输出(像素坐标):
    相机射线 = f读取状态并构造射线(缓冲区A)
    [6] 首交 = f连续SDF首交(相机射线, 最多128步, 阈值0.001, 房间边界)
    若 发光材质: 颜色 = 首交颜色
    若 镜面材质: 颜色 = f锥追踪(反射方向, 材质粗糙度, 蓝噪声起点) * 首交颜色
    若 漫反射材质: [7] 颜色 = f五方向固定层级锥查询(首交点, 法线) * 首交颜色
    若 未命中: 颜色 = f天空(相机射线)
    输出 = f伽马(fACES映射(颜色))
```

### 逻辑梳理

1. Buffer A 用自身上一帧保存少量相机状态：前 6 个像素依次记录鼠标、视角角度、视线、玩家位置、太阳角和太阳方向；键盘通道驱动 WASD、Shift 与太阳角。
2. Cube A 不渲染可见画面，只使用正 z cubemap 面作为二维存储页。LOD0 把 Common 中的 SDF 场景离散为占用 alpha，只有 `Mat>1.5` 的体素把发光颜色写入 RGB。
3. Cube A 的通道 3 是自身上一帧。LOD1 从上一帧 LOD0 两两平均，更高层再从上一帧下一级平均，因此 mip 信息逐帧向上传播；声明的 Buffer A 通道 0 在 cubemap 源码中没有读取。
4. Image 从 Buffer A 读取相机，却仍用 Common 的连续 SDF 做最多 128 步的精确首交；命中法线来自 6 次额外 SDF 查询，体素页不参与第一可见面判断。
5. Image 根据命中材质选择光照：发光面直接显示；粗糙镜面沿反射方向做 58 步连续 LOD 锥查询；漫反射固定取法线及 4 个斜方向，每方向遍历 7 个倍增层级。
6. 体素 RGB 只缓存发光，alpha 缓存占用。前向 alpha 合成让近处实体遮住更远发光体，剩余透明度再补天空，因此这里近似的是发光传播与遮挡，不是完整的漫反射辐照度体。
7. ACES 与幂次输出完成最终画面；这篇的核心组合是“SDF 精确首交 + cubemap 体素 mip 光照查询”，不同于用 DDA 直接命中方块或用体密度求等值面。

### 关键算法

**1. 小型状态纹理。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。Buffer A 只为首行前 6 个像素定义状态语义；外层条件虽然圈定 `x<10`，第 6 到 9 格没有更新分支，其余纹素也只是复制上一帧。鼠标按下沿保存起点，角度产生视线，WASD/Shift 更新位置。太阳状态虽被维护，Image 读取的 `SunDir` 与计算的 `Rot` 随后都未使用，Cube A 也完全不读其声明的 Buffer A 输入，因此太阳键在当前实现中不影响体素化或着色。

**2. 本例的 LOD0 SDF 体素化。** 复用[立方体贴图中的三维体数据分页](../公共逻辑/立方体贴图中的三维体数据分页.md)。本例只占正 z 面，不像 `Isosurface with SSS` 用相反面容纳 128 层和多页。页面公式以 `64×64` 小片反解 `(x,y,z)`，`Sample.D<1/16` 时写 `weight=min(0.9999,1-Sample.D/(1/16))`；RGB 仅对发光材质写颜色，其余材质只写 alpha。注释宣称 `64×40×64`，但 LOD0 坐标公式可生成 80 个 y 层，Image 又把 y 最大限制为 44.5，存储范围与读取范围并不完全一致。

**3. 跨帧 mip 金字塔。** LOD1 区域位于页面 y=`320..352`，更高层依次占 `352..383`。每个目标 texel固定读取 self cubemap 2 次并平均；因为 `iChannel3` 是自反馈，LOD1 看到上一帧 LOD0，高层也看到上一帧下级，不是同帧递归生成。动态 SDF 改变后至少要经过多个帧级才传播到最粗 mip，且循环没有收敛判断。

**4. 切片与层级插值。** `SampleMip0..5()` 在相邻 y 切片间各做 2 次 cubemap 采样；`VoxelFetch()` 又在相邻 mip 间线性混合，所以 `Lod<5` 的一次查询通常需要 4 次 cubemap 读取，最粗层需要 2 次。`VoxelFetch60()` 的盒距离乘子把体积外采样衰减到 0，避免 clamp 后把边界体素无限拉伸；未使用的 `VoxelFetch60NC()` 是无边界衰减版本。

**5. 前向 alpha 锥累积。** `Cone()` 每步令采样直径 `sD=max(1,t·CR)`、`Lod=log2(sD)`，距离越远或粗糙度越大就选择越粗 mip；状态更新 `L←L+sC(1-L.a)`，固定 58 步且不因 alpha 饱和或离开体积提前停止。最坏每条镜面锥触发 `58×4=232` 次 cubemap 读取；越界后依靠边界乘子变零，最终以剩余 `1-L.a` 补蓝色天空。

**6. 连续 SDF 首交与几何载荷。** 复用[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。本例先把射线裁到 `[0,8]^3` 房间，再最多 128 次执行 `SDF()`，以 `D<0.001` 命中、`dist>FAR` 或预算耗尽停止。命中时 `Gradient()` 再做 6 次 SDF 查询，所以最多 134 次；距离、位置、法线、颜色和 `Mat` 一起返回，材质值直接选择后续体素光照路径。

**7. 漫反射的五条固定层级锥。** `Cone60()` 不按连续粗糙度选 LOD，而是固定 7 步，距离和采样直径每步翻倍、层级每步加 1。Image 实际调用 5 个方向，不是源码历史说明中的 3 个；每条 14 次 cubemap 读取，总计 70 次。数组 `ConeDirections[16]`、常量 `VoxelSize`、辅助函数 `boxfar2()`、`VTrace()/SS()` 与无边界版本 `VoxelFetch60NC()` 都没有进入有效调用链。由于体素 RGB 不含普通表面反照率，结果主要是多方向看到的发光缓存加剩余天空，再乘首交颜色，并非能量守恒的多次漫反射。

### 难点效果怎样形成

- 发光房间的间接亮感来自 LOD0 发光 RGB、占用 alpha、跨帧 mip 与多方向锥查询；首交边缘和法线仍由连续 SDF 提供，因此低分辨率体素不会直接把可见几何变成方块。
- 粗糙镜面模糊由 `CR` 扩大足迹并提高 LOD 形成；漫反射则用五个固定方向粗采样。ACES 只压高亮，不会生成 GI。
- 删除 Cube A 的 RGB 发光写入、保留 alpha 占用后，SDF 几何、材质底色和天空仍在，锥查询也仍会产生遮挡，但绿色/红色发光向周围传播的亮度消失。
- 反过来关闭 `TraceRay()`、尝试直接用 cone alpha 找首交，会失去亚体素精确轮廓、法线和材质 ID；体素 mip 是光照缓存，不是当前实现的可见性结构。

## 其他信息

### 可复用技巧

- 用 cubemap 的 2D face 打包 3D 体素切片，可以绕开普通 2D buffer 不方便表达体数据的问题。
- 先 SDF raymarch 命中表面，再按材质分支选择 emissive、glossy reflection 或 diffuse cone tracing。
- 把相机/太阳状态写进 Buffer A 前几个像素，能让复杂 pass 共享交互状态。
- 多级 `VoxelFetch()` 让远距离 cone 采样天然变粗，减少锯齿和采样成本。

### 局限

- 本地预览能力标记为 `visual-only`，因为该 shader 依赖 cubemap feedback、键盘交互和部分 previz cubemap 资源；实际质量需要专门抽检。
- 体素分辨率固定为 64x40x64，细节和漏光都受这个离散化限制。
- 代码和 pass 组织偏实验性，扩展场景时要同步维护 SDF、voxel packing、mip layout 和 cone sampling。

### 教学拆解与改写

- 做一次本地实时预览验证，确认 cubemap self-feedback 和 mip 区域是否按 Shadertoy 语义更新。
- 把 cubemap face 的 voxel/mipmap 布局画成示意图，便于 AI 检索时解释。
- 与 GI、voxelization、cone tracing、SDF scene storage 条目建立交叉引用。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。

学习要点：
- 主可见性仍由 Common 的 SDF 场景和 Image pass 的 `TraceRay()` 求第一交点；体素体主要服务 GI、粗糙反射和漫反射，不是替代首交渲染。
- Buffer A 前几个像素存鼠标、视角、玩家位置和太阳方向，让 Cube A 与 Image pass 共享交互状态。
- Cube A 把 64x40x64 场景切片打包进 cubemap positive z face，并用 self-feedback 生成 LOD/mip 区域。
- `VoxelFetch/SampleMip` 把 3D 体素坐标映射回 cubemap UV，`Cone` 根据 cone 半径和距离选择 LOD。
- `Mat == 2` 走 emissive，`Mat < 1` 走 glossy/specular cone，其它材质走 diffuse cone 组；材质 ID 决定 GI 查询路径。

练习方向：
- 先只渲染 SDF 首交颜色、法线和材质 id，不采样体素 mip，确认可见性路径独立成立，避免把 GI 问题误判为 raymarch 求交问题。
- 显示 Cube A positive z face 的 LOD0 和 mip 区域，画出 64x40x64 体素切片、mip packing 和 temporal self-feedback 的层级布局。
- 在 Image pass 中单独输出 `VoxelFetch` 的 emissive cache、diffuse cache 和空体素 mask，看发光墙、房间边界和物体如何进入体素体。
- 改变 cone 半径 `CR`、采样步长和 `log2(sD)` LOD 选择，观察反射/漫反射如何随距离变粗，以及漏光、模糊和锯齿如何变化。
- 分别关闭 emissive、glossy cone、diffuse cone 和反射方向二次查询，对比三类间接光对最终房间读感、发光墙扩散和粗糙镜面贡献。
- 做体素分辨率假想测试。把采样坐标量化到更粗/更细层级，观察墙角漏光、发光面扩散和细物体丢失。这个练习说明 voxel GI 的主要限制来自离散体素和 mip 查询。
- 做动态状态测试。移动相机、改变太阳方向或发光材质，观察 Cube A self-feedback 需要多少帧稳定。Shadertoy 里的 mip/反馈语义会影响截图时机，不能只看第一帧。
- 迁移到真实引擎时把 cubemap packing 改写成 3D texture + mip chain，保留“精确首交 + 体素 mip 查询间接光”的架构，并单独验证初始化/反馈语义。教学中应配一张 cubemap/mip 布局图。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“用 SDF 场景生成体素 mip，再用 cone tracing 查询间接光”的核心样本。它不是把主可见性也完全体素化；主射线仍由 `TraceRay()` 对 SDF 场景求第一交点，体素体主要服务于全局光照、反射和粗糙漫反射。

教学拆解建议按两条路径讲：

- 可见性路径：Common 的 `SDF()` 定义房间、发光墙、旋转发光体、球和 glossy plane；Image pass 的 `TraceRay(Pos, Dir, Pixel, iTime)` 仍用 sphere tracing 找到屏幕像素的真实表面、法线、颜色和材质。
- 体素化路径：Cube A 只使用 cubemap 的 positive z face，把 64x40x64 左右的场景切片打包到 1024x1024 面上。`UV.y < 320` 是 LOD0，`UV.y > 320 && UV.y < 384` 是更高 mip 区域。
- mip 生成路径：Mip1 直接从上一帧 cubemap 的 LOD0 采样平均；后续 mip 使用 temporal self-feedback 逐级平均。这个做法用 cubemap pass 模拟 3D texture + mip chain。
- 光照查询路径：Image pass 的 `SampleMip0..5()` 和 `VoxelFetch()` 负责把 3D 体素坐标转回 cubemap UV，并在不同 LOD 之间插值；`Cone()` 根据 cone 半径决定 LOD，粗糙反射会越走越宽；`Cone60()` 则用少量固定级别采样近似漫反射半球。

源码复核补充：

- Buffer A 前六个像素分别存鼠标、视角角度、视角向量、玩家位置、太阳角和太阳方向；WASD 移动，Shift 加速，`,` / `.` 调太阳角度。
- `DF.Mat` 同时承担材质粗糙/镜面语义：`Mat == 2` 是 emissive，`Mat < 1` 进入 specular cone，其他进入 diffuse cone 组。
- `Cone()` 中 `sD=max(1.,t*CR)` 和 `Lod=log2(sD)` 是 cone tracing 的关键：越远采样 footprint 越大，自动转向更粗 mip。
- `VoxelFetch60()` 在边界处乘以 `Box()` 衰减，避免体素体边缘 clamp 后出现硬伪影。

学习定位：

- 适合放在“体素 GI / cone tracing / SDF 到 volume 缓存”章节，和普通 voxel DDA 几何渲染分开。
- 对 AI 检索很有价值的关键词是：voxel cone tracing、SDF voxelization、cubemap volume storage、temporal mipmap、roughness cone radius、diffuse cone sampling、emissive voxel cache。
- 迁移到真实引擎时应把 cubemap packing 改成 3D texture / voxel mip chain；保留“主射线精确求交 + 体素 mip 查询间接光”的架构。

### 质量审计记录

审计结论：这是 SDF 场景体素化后用于 voxel cone tracing GI 的工程案例，应放在 geometry.voxel-grid / voxel GI and cone tracing 节点。它不是把主可见性也体素化；屏幕首交仍由 SDF `TraceRay()` 精确求得，体素 mip 主要服务间接光、粗糙反射和漫反射采样。

教学拆解应分成四条路径：Buffer A 保存鼠标、视角、玩家位置和太阳方向等交互状态；Common 定义 SDF 房间、发光面、球体和材质；Cube A 把场景切成 64x40x64 体素并打包到 cubemap positive z face，同时用 self-feedback 生成 mip 区域；Image pass 首先 SDF raymarch 命中表面，再通过 `VoxelFetch/SampleMip` 和 `Cone/Cone60` 按 cone 半径选择 LOD，估计 emissive voxel cache 带来的反射和漫反射间接光。

质量边界：本地运行依赖 cubemap feedback、键盘交互和 mip 布局兼容；体素分辨率固定会带来漏光和细节限制。手册中应配 cubemap face/mip 布局图，并说明真实引擎里应迁移为 3D texture 或 voxel mip chain。
