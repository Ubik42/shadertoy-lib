# Anisotropic surface reconstruct

```yaml
id: csdfD2
name: Anisotropic surface reconstruct
author: michael0884
source_url: https://www.shadertoy.com/view/csdfD2
local_folder: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct
thumbnail: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/thumbnail.jpg
render_sample: artifacts/render-samples/csdfD2-Anisotropic_surface_reconstruct.png
deep_status: reviewed_visual_and_code_anisotropic_sph_surface_reconstruct
```

## 简介

SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。

## 视觉理解

本地截图显示一个非常近景的透明液体/玻璃质表面，像把环境 cubemap 通过厚水体折射后铺满屏幕。画面有强烈模糊、折射和高光，底部状态栏也显示它依赖多个 buffer、common、cubemap 和 keyboard。

它不是普通烟雾粒子，而是 SPH 粒子模拟加各向异性表面重建。适合归入 simulation-fluid、multi-pass-feedback、lighting-materials、texture-media 和 shader-fundamentals。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::多维状态纹理的线性化与分段寻址
引用 公共逻辑::二维纹理中的三维双簇SPH粒子管线

函数 f推进SPH粒子(上一帧C, 当前A, 当前B, 键盘):
    [1] 当前A = f从3x3x3邻域收集推进后落入本格的粒子并聚成两簇()
    当前B = f从5x5x5邻域计算两粒子密度和体素中心密度()
    当前C = f累加5x5x5粒子对压力黏性与spike力并积分速度()
    前 10 帧重建初始水块，按键执行发射、删除和旋转
    返回 (当前A粒子, 当前B密度, 当前C下一帧状态)

函数 f计算粒子协方差(当前A, 体素):
    [2] 对本格每个粒子，在 3x3x3 邻域求半径3加权质心
    在除中心外的 5x5x5 邻域累加 加权外积(质心-邻粒子)
    统计核内有效邻居数
    返回 两个 3x3 协方差矩阵与邻居数

函数 f协方差转椭球(协方差, 邻居数):
    [3] 对 A转置*A 做 5 轮、每轮 3 次 Jacobi Givens 特征分析
    排序奇异值，并用 3 次 QR Givens 求 U 与 Sigma
    旋转 = f矩阵转四元数(U)
    如果 邻居数 <= 6: 轴比 = (1,1,1)
    否则: 限制短轴不小于长轴四分之一，并归一化最长轴为1
    返回 f压缩两组轴比与轴角旋转()

函数 f解析椭球命中(射线, 当前A, 当前B, 当前D):
    [4] 与整个体素盒求交
    从入盒点开始最多循环 200 次，每次前进 1.5:
        如果体素中心密度非空:
            对周围 3x3x3 格中最多 54 个粒子读取协方差椭球
            把射线旋到椭球局部空间并求二次方程最近根
        命中后再允许一次探测，然后停止
        越过盒出口则停止
    返回 最近椭球命中或未命中

函数 f重建连续表面法线(命中点, 椭球法线, 密度场):
    [5] 密度法线 = f四面体差分四次三线性密度()
    返回 归一化混合(椭球法线, 密度法线, 0.72)

函数 f透明介质着色(命中点, 法线, 观察方向):
    [6] 沿光线最多 40 步、步长 4 积分密度作为阴影
    沿反射线最多 40 步、步长 4 积分吸收
    沿折射线最多 60 步、步长 1 积分等值面占据
    如果首次从密度内穿出且距离大于4:
        计算出口法线，只改变折射方向一次；全反射时改为反射
    用 GGX、Fresnel、环境 cubemap 与吸收合成并色调映射
    返回 最终液体颜色
```

### 逻辑梳理

1. Common 动态把三维体素 z 切片平铺进二维 Buffer。A/C 的一个 RGBA 纹素以位压缩保存每格最多两个粒子的质量、格内位置与速度，必须 nearest 读取。
2. Buffer A 读取 Buffer C 上一帧，完成 gather 迁移、双簇合并和单簇拆分；Buffer B 读取当前 A，计算粒子密度与体素中心密度。
3. Buffer C 读取当前 A/B，执行压力、黏性、spike、摆动重力和盒边界积分，再写成下一帧 A 的输入；前 10 帧初始化水块。
4. Buffer D 只读取当前 A。它为每格两粒子分别求邻域质心、协方差和固定预算 SVD，把旋转与轴比压回一个 RGBA 纹素。
5. Image 读取当前 A/B/D 与环境 cubemap。主射线不是 SDF marching，而是固定步长密度门控后，对各向异性椭球做解析求交。
6. 命中后以 72% 密度差分法线平滑椭球法线；阴影、反射和折射分别执行有界密度积分，最终由 GGX/Fresnel 与 cubemap 构成近黑透明液体。

### 关键算法

**1. 二维切片上的三 Pass SPH 反馈。** `dim2from3/dim3from2` 以 z 选择图块、xy 选择格内纹素，接入[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)与[二维纹理中的三维双簇 SPH 粒子管线](../公共逻辑/二维纹理中的三维双簇SPH粒子管线.md)。A 每格检查 27x2 个迁入候选；B 扫描 125x2 个候选；C 对 124 个非中心格做每格四次 `ApplyForce`，再补两次同格交互，最坏 498 次调用。它也接入[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：A 只看到 C 上一帧，B/C/D 和 Image 消费当前上游。与 3D Water Box 相比，本例压力半径 0.85、压力系数 2.5，并删去了表面张力项。

**2. 两阶段邻域协方差。** `Buffer D::mainImage` 先对 27 格中两个候选、两个目标粒子调用最多 108 次 `UpdatePos` 求半径 3 的质量加权质心；再对排除中心的 124 格调用最多 496 次 `UpdateC`，最后额外加入两次同格交叉粒子贡献。`KernelW=1-(r/3)^3` 在半径外为零，`N` 统计有效贡献次数而不是质量和。空体素没有为 `fragColor` 显式赋值，但 Image 会先从 A 判断该格无粒子后返回，不消费其 D 数据。

**3. 固定预算 SVD 到受限椭球轴。** 每个粒子调用一次 `svd`：`symmetric_eigenanalysis` 固定 5 轮，每轮三次 Givens 旋转，随后排序列范数并做三次 QR Givens。旋转取 `U` 而轴长取 `Sigma` 对角；邻居数不超过 6 时强制球形，否则短轴至少是长轴的 1/4，最后除以最长轴。两组轴比与四元数轴角都用共享指数 `packvec3` 打包为 float 位模式，量化和 SVD 近似误差会直接改变椭球。

**4. 密度门控的各向异性解析求交。** 主循环最多 200 次、固定步长 1.5；每步先以 B 的体素中心密度 `rho.z<1e-3` 跳过空区，非空时检查 27 格、最多 54 个椭球。`iEllipsoid` 用共轭四元数把射线旋进局部空间，以轴长 `0.8*scale` 解二次方程并维护最近 t。命中后 `stop` 只在本轮末尾置位，下一轮仍会再调用一次 `TraceCells` 才退出，这是源码真实的额外探测。固定步进依赖 Gaussian 密度宽支撑；稀疏椭球仍可能被跨过。

**5. 椭球几何法线与连续密度法线混合。** 解析椭球根直接给出局部梯度法线；`calcNormal` 再对 B 的体素中心密度做四面体差分。每次 `Density` 是手工三线性，最多读取 8 个原始纹素，因此一条密度法线约 32 次纹素读取。最终 `NORMAL_SMOOTHNESS=0.72` 让外观主要服从平滑密度场，又保留部分协方差椭球方向；这是“重建面”而非明显椭球堆的关键。

**6. 有一次出口折射的密度介质 PBR。** `TraceDensity` 最多 40 步、每步 4，离开 `[1,size3d-1]` 即停止；它分别用于光照阴影和反射方向吸收。`TraceDensityMedium` 最多 60 步、每步 1，以 `smoothstep(0.18,0.22,density)` 累加占据厚度；检测到从正密度跨到负密度且已走 4 单位后，线性估计出口、差分法线，并以 1.333 折射一次，之后不再处理第二个界面。全反射由 `refractFull` 回退为 reflect。六张本地 cubemap 面只提供环境颜色；黑色 albedo 使主体主要由环境折射、反射、Fresnel 和 Beer-Lambert 式吸收可见。

### 难点效果怎样形成

- **各向异性表面**来自 D 的局部协方差，而不是 Image 的模糊。把所有 `c.s` 固定为 (1,1,1) 后，模拟运动不变，但解析几何退回粒子球，拉伸液舌和薄片轮廓消失。
- **椭球不会无限变扁**来自 1:4 轴比下限。删掉 `FixScale` 的短轴限制后，邻域接近平面或直线时可能产生极薄椭球，求交更容易闪烁或漏命中。
- **连续水面**来自椭球命中与密度法线混合。把 `NORMAL_SMOOTHNESS` 设为 0 后，每个椭球的朝向更明显；设为 1 则轮廓仍由椭球决定，但高光完全服从体素密度梯度。
- **透明厚度和出口弯折**来自 `TraceDensityMedium`。删掉出口检测后，折射方向只在入口改变一次，环境图不会在离开水体时再次偏折；把整个介质积分删掉则厚薄吸收也消失。
- **高光与环境映射**来自 GGX/Fresnel 和 cubemap。关闭 REFLECT 后仍能看到折射体积，但掠射角亮边显著减弱；关闭 REFRACT 后只剩近黑反射壳。
- **性能主要消耗在预计算与多次密度查询**。去掉 D 可省每体素两次 SVD，却只能退回球形表面；去掉 B 的中心密度门控会让主射线每一步都检查 54 个椭球，成本快速上升。
- **默认旋转控制有实现细节**：未按 Left 时就给 p0 加一个旋转速度，Right 再加相反速度；Left 不是“向左旋转”，而是关闭默认方向。删层测试键盘交互时应按这条真实分支解释。

## 其他信息

### 可复用技巧

- 3D 模拟可以切片存进 2D buffer，用坐标映射函数统一读写。
- 每个 cell 存少量聚类粒子，比每像素只存一个粒子更适合维持密度。
- 先算协方差再把粒子渲染成椭球，是重建流体表面的有效近似。
- 密度场法线可以混合几何椭球法线，减少粒子感。
- 透明液体材质需要把反射、折射和 Beer-Lambert 吸收一起考虑。

### 局限

- 作者原始描述也说明实现偏慢，当前本地预览属于视觉可看但性能压力较大的样本。
- 体素分辨率由屏幕分辨率推导，画面尺寸变化会改变模拟规模。
- 键盘交互会影响 emitter 和 void，但本批只做默认状态截图。
- 源码没有明确整体许可证标记，后续复用应保留来源链接并核对上游限制。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/csdfD2-Anisotropic_surface_reconstruct.png`
- 本地源码：`assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/common.glsl`、`buffer_a.glsl`、`buffer_b.glsl`、`buffer_c.glsl`、`buffer_d.glsl`、`image.glsl`
- 输入资源：`buffer` x8、`cubemap` x1、`keyboard` x1；本地预览标记为 visual-only。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把 SPH 模拟、各向异性重建和透明材质链路作为高阶样本固定下来。
- Pass / 状态结构：Common 管理 3D 体素到 2D buffer 的编码、`Particle`、`Covariance`、pack/unpack、pressure、viscosity 和 boundary force。Buffer A advect/clusterize 粒子；Buffer B 计算 SPH 密度；Buffer C 计算压力、黏性、emitter/void 和速度积分，并读取 keyboard；Buffer D 对邻域做协方差、SVD/polar 分解；Image 读取粒子、密度、协方差和 cubemap 做透明表面渲染。
- 核心算法：每个 cell 聚合最多两个粒子，稀疏时 split，密集时 clusterize。渲染端 `TraceCell()` 把协方差椭球作为可求交几何，`TraceDensityMedium()` 用密度等值面影响折射路径，再结合 GGX/Fresnel、Beer-Lambert 吸收和 cubemap 反射得到液体表面。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；唯一外部视觉资源是 cubemap。核心难点在多 buffer 状态稳定、分辨率依赖和 keyboard 交互。
- 预览边界：本地 visual-only 可看默认状态，但没有覆盖 keyboard emitter/void/扰动，也不能代表长时间模拟稳定性；性能也明显高于普通 SDF。
- 知识库用途：适合作为“SPH in shader buffers”“3D 网格切片存储”“各向异性粒子表面重建”“SVD/polar 分解进 GLSL”“透明液体材质”的高价值技术案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张是透明/折射液体表面叠在 cubemap 环境上，能看到强模糊、折射和高光；它不是普通水面高度场，而是粒子液体表面重建。
- 分类结论：视觉主分类“液体_黏液_凝胶”合理，学习主章节“流体、粒子、反应扩散与元胞自动机”正确；辅助章节应覆盖透明材质、Fresnel/Beer-Lambert、3D buffer 切片和 SVD/polar 分解。
- 源码证据：Common 定义 `Particle`、`Covariance`、`packParticles`/`unpackParticles`；Buffer A 做 advect/clusterize/split；Buffer B 计算 SPH 密度；Buffer C 施加 pressure、viscosity、emitter/void 和速度积分；Buffer D 通过 SVD/polar 得到各向异性椭球；Image 的 `TraceCell()`、`TraceDensityMedium()` 做椭球求交、密度法线、折射和透明吸收。
- 运行能力：依赖 cubemap、keyboard 和多个反馈 buffer；默认 visual-only 截图不能覆盖 emitter/void/旋转扰动和长时间稳定性，性能成本也高于普通视觉 shader。
