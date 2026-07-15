# Single Scattering

```yaml
id: ltj3zW
name: Single Scattering
author: koiava
source_url: https://www.shadertoy.com/view/ltj3zW
local_folder: assets/love-top-1000/000149-ltj3zW-Single_Scattering
thumbnail: assets/love-top-1000/000149-ltj3zW-Single_Scattering/thumbnail.jpg
render_sample: artifacts/render-samples/ltj3zW-Single_Scattering.png
deep_status: reviewed_visual_and_code
```

## 简介

Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。

## 视觉理解

本地截图显示一个均匀雾介质中的简单场景：地面、中心球体、两个发光球形光源，整体带明显景深和颗粒噪声。黄色光和蓝白光在雾中形成可见散射，球体和地面材质比较朴素。它不是一般烟雾粒子，而是单次散射采样技术展示。

该条目应归入 volumetric-clouds、lighting-materials、path-tracing、postprocessing 和 texture-media。重点是 equiangular sampling、球形光源直接采样、均匀介质单次散射、DoF 和 motion blur。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f更新本次子样本场景(子样本编号):
    [1] 在[iTime, iTime+0.05]内分层抖动相机位置目标光源和球体高度
    从iChannel0读取地面材质，从iChannel1读取球体材质

函数 f最近命中(射线, 最小距离):
    [2] 依次测试两个发光球一个普通球和地面平面
    返回最近命中记录与距离；无命中时距离写10000

函数 f球光直接采样(着色点, 球光):
    按球光对着色点的立体角均匀采样一个方向
    追踪阴影射线，只有最近命中距离等于目标球光距离才可见
    返回 光源强度 / 方向PDF

函数 f表面辐射(命中):
    若命中发光球: 返回其发光颜色
    [3] 对两个球光各取一个立体角样本
    用GGX/Torrance-Sparrow与Lambert项计算直接光
    返回 两个光源贡献的平均值

函数 f等角采样(相机射线, 最大距离, 随机数, 光心):
    求无限射线上离光心最近的位置delta和垂距D
    求视线起点终点相对光心的角thetaA与thetaB
    [4] 在角度区间均匀采样并转换为射线距离
    返回 粒子距离与 D/((thetaB-thetaA)*(D²+t²))

函数 f单样本辐射(相机射线, 分层随机数):
    命中, 距离 = f最近命中(相机射线, 0)
    表面项 = 命中 ? f表面辐射(命中) : 0
    体积项 = 0
    对两个球光:
        粒子距离, 距离PDF = f等角采样(射线, 距离, 同一分层随机数, 光心)
        粒子点 = 射线起点 + 粒子距离*方向
        [5] 光源项 = f球光直接采样(粒子点, 球光)
        体积项 += 0.01 * 光源项 / 距离PDF
    体积项 /= 2
    返回 表面项 + 体积项

函数 f渲染像素(像素):
    初始化材质场景和45度相机
    累计颜色 = 0
    [6] 循环8个像素子样本:
        f更新本次子样本场景(子样本编号)
        生成x方向分层抖动景深射线
        累计颜色 += f单样本辐射(射线, x方向分层随机数)
    输出 pow(累计颜色/8, 1/2.2)
```

### 逻辑梳理

1. 单 Image Pass 使用两张 mipmap/repeat 纹理：`iChannel0` 只给地面表面取色，`iChannel1` 给普通球取色和推导镜面比例；体积项不读取纹理。
2. 场景含两个半径 0.1 的球光、一个半径 1 的普通球和 y=-1 地面。光源 0、普通球与相机在 0.05 时间窗内抖动，形成运动模糊样本。
3. 每像素固定 8 个子样本。屏幕 x 与时间使用分层随机数，y 是普通随机；镜头采样产生景深，但圆盘角度代码只使用 `[0,1)` 弧度且镜头半径被乘了两次。
4. 表面路径先找最近命中；非光源表面对两个球光各取 1 个立体角方向样本，做可见性测试后计算 GGX/Lambert 直接光，再除以光源数 2。
5. 体积路径对每个球光沿相机射线只取 1 个 equiangular 粒子样本，再对该球光做 1 个立体角样本和阴影测试。两个光源共用同一个 equiangular 随机数，贡献最后也除以 2。
6. 本例没有视线或光线 Beer 衰减、没有相函数、没有多次散射；所谓均匀介质只体现为常量 `VOLUME_SCAATTERING=0.01` 乘采样估计。循环停止条件均为固定 8 子样本、2 光源和最近命中距离。

### 关键算法

**1. 一套子样本同时承担时间和相机抖动。** `updateCamera(si)` 在 8 个时间 strata 中选位置与目标，`updateScene` 独立随机移动光源和球体，屏幕 x 也按 `si` 分层。`genRay` 的 `Xi1/Xi2` 参数未使用，内部重新调用全局 RNG；`uniformPointWithinCircle` 已传入 `lensSize` 后，位移时又乘一次 `lensSize`，实际最大孔径约为 `0.1²=0.01`。

**2. 解析最近命中与材质协议。** `raySceneIntersection` 每次固定测试 2 个球光、普通球和地面，输出命中位置、法线、UV、材质编号与距离。无命中时它把调用者的距离改写为 10000，所以体积 equiangular 区间不是 `Radiance` 初始化的 100，而会延伸到 10000。

**3. 球光立体角采样的表面直接光。** `calcDirectLight` 根据 `omega=2pi(1-cosMax)` 在朝光心圆锥内均匀采样方向，PDF 为 `1/omega`；阴影射线最近命中距离必须与该球光交点近似相等。`evalBRDF` 组合 GGX D、Smith G、Schlick F 与漫反射，并乘 `N·L`。两个球光贡献最后取平均而非求和，因而新增光源会改变归一化语义。

**4. Equiangular 距离分布。** `sampleEquiAngular` 输入相机射线、终点距离、随机数和点光中心近似，输出射线上一个距离及其 PDF。它先求最近点参数 `delta` 和垂距 `D`，在 `atan((0-delta)/D)` 到 `atan((tmax-delta)/D)` 之间均匀采角，再用正切变回距离。射线恰过光心时 `D=0` 没有保护，可能产生除零；球形光源也只以光心建立此分布。

**5. 粒子点只估计可见球光。** `calcLightOnParticle` 复用球光立体角采样与阴影测试，外层乘 `0.01/particlePdf`。代码没有乘各向同性 `1/(4pi)` 相函数，也没有从相机到粒子、粒子到光源的介质透射，因此不是完整单次散射渲染方程；它主要展示 equiangular 距离采样如何把样本集中到小光源附近。

**6. 固定成本的 8×2 估计。** 每像素产生 8 条相机射线和 16 个体积粒子；若命中普通表面，还产生 16 个表面球光样本。典型非发光表面每个子样本含 1 次主场景查询、2 次表面阴影查询和 2 次体积阴影查询，最多约 40 次完整场景查询/像素，最后只做算术平均与 gamma，没有跨帧历史。

### 难点效果怎样形成

- **小球光周围可见雾光**来自 equiangular PDF 把视线样本偏向光心最近处。替换成均匀距离采样后估计公式仍可运行，但单样本更常错过高贡献区域，颗粒方差会增大。
- **球体与地面的受光层次**来自独立的球光立体角采样、阴影射线和 GGX/Lambert BRDF。删除表面项后只剩悬浮雾光与直接可见发光球，场景几何失去材质明暗。
- **景深与运动拖尾**来自 8 个子样本共享孔径、时间和场景随机。固定 `frameSta=frameEnd` 会去掉运动模糊；把镜头位移归零会让焦外模糊消失，但都不影响 equiangular 体积采样本身。
- **当前雾感不是吸收形成的**。加入相机段和光源段 Beer 透射后，远粒子与被厚介质隔开的光会变暗；现有实现删除常量 `VOLUME_SCAATTERING` 则体积项完全消失，表面直接光保持不变。
- **双光颜色对比**来自暖色闪烁光与蓝白光分别采样后平均。删除任一光源会移除对应色雾和表面高光，但由于源码除以固定光源数，亮度对比不能直接解释为物理能量总和。

## 其他信息

### 可复用技巧

- 对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。
- 表面光照和体积散射可以在同一个 `Radiance` 函数里分开估计后相加。
- 用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。
- 球形光源直接按 solid angle 采样，可减少小光源噪点。
- 体积 demo 可以先从 homogeneous media 开始，再扩展到密度场。

### 局限

- 只有单次散射估计，没有多次散射、吸收颜色或空间变化密度。
- 没有 Beer 透射与相函数，严格说并非完整均匀介质积分。
- 采样噪声明显，提高质量需要增加 `PIXEL_SAMPLES`。
- 代码偏渲染方程教学，不是通用生产体积雾框架。
- 源码未明确许可标记，作为改写参考时应保留来源并避免直接复制完整实现。

### 原代码阅读与教学拆解

### 当前代码阅读

单 Image pass，使用两张 texture 作为地面和球体材质。`PIXEL_SAMPLES` 默认为 8，每个像素循环多次，随机更新 camera、场景和采样点，从而同时模拟抗锯齿、景深和运动模糊。

场景由两个 sphere light、一个普通球体和一个 ground plane 组成。`raySceneIntersection` 负责求光源、球和地面的最近交点。表面着色通过 `calcLightOnSurface` 完成：对每个球形光源做 solid angle 采样，再用 `evalBRDF` 中的 Torrance-Sparrow / GGX 风格项计算直接光。

体积部分在 `Radiance` 内完成。对每个球形光源，`sampleEquiAngular` 根据 ray 和 light position 选择一个更适合点光/小球光附近散射的采样距离，随后在该粒子点调用 `calcLightOnParticle`，乘以 `VOLUME_SCAATTERING / particlePdf` 加入结果。它没有做多次散射或真实参与介质积分，而是示范单次散射估计。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：法线、阴影、AO 与基础光照、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度。难度 4，定位：进阶样本。

学习说明：

Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。

学习要点：
- 对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。
- 表面光照和体积散射可以在同一个 Radiance 函数里分开估计后相加。
- 用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。
- 球形光源直接按 solid angle 采样，可减少小光源噪点。

练习方向：
- 第一阶段先建立表面场景。实现两个 sphere light、一个普通球和 ground plane 的 `raySceneIntersection()`，用 id 色区分普通表面、光源命中和背景；暂时不加入体积，先保证几何和直接可见光正确。
- 第二阶段为球形光源写 solid-angle 采样。在 `calcLightOnSurface()` 中只调表面 BRDF、阴影和直接光，不加入任何体积项；观察小光源如果不用合适采样会怎样产生噪声。
- 第三阶段实现均匀距离体积采样。沿相机 ray 均匀选择粒子点，计算到光源的散射贡献、pdf 和 transmittance；这一步作为 equiangular sampling 的对照基线。
- 第四阶段加入 `sampleEquiAngular()`。对同一个小球光比较均匀距离采样和 equiangular sampling，可视化采样粒子位置、pdf、到光源距离和贡献权重；学习它为什么更关注小光源附近的高贡献区域。
- 第五阶段实现 `calcLightOnParticle()`。将 `VOLUME_SCATTERING / particlePdf` 的体积贡献与表面直接光相加，分屏显示 surface radiance、volume radiance 和 combined radiance。
- 第六阶段加入多样本相机效果。分别打开 AA、lens radius DOF、scene time jitter motion blur 和 `PIXEL_SAMPLES`，记录这些随机采样共享同一套多样本循环的成本与噪声。
- 第七阶段做介质参数实验。改变散射系数、相位函数近似、光源尺寸和光源位置，观察体积光柱、雾感和噪声如何变化；明确它是均匀介质单次散射，不含多次散射和复杂密度场。
- 最后把它作为体积渲染入门基线：先会表面直接光，再会球光 solid-angle，再会视线单次散射，再进入云、雾、参与介质和预计算体积光照。

### 学习拆解与前端展示补充

- 这篇应作为体积渲染入门的单次散射基线。前端要把表面直接光和体积散射分成两条积分路径：surface radiance、volume radiance、combined radiance 三个视图必须并排。
- 场景学习应从解析几何开始：两个 sphere light、普通球、地面、最近命中 id、光源采样和 BRDF。没有体积前先确认表面直接光与球形光源 solid-angle 采样。
- Equiangular sampling 是核心交互点。前端应显示均匀距离采样与 equiangular sampling 的粒子位置、pdf、到光源距离和贡献权重，让用户看到为什么小光源附近的散射噪声会降低。
- 多样本循环要拆开：AA、lens DOF、motion blur、体积随机采样都共享 `PIXEL_SAMPLES`。前端可以显示每项开启后的噪声/成本变化，避免把所有颗粒感都归因于体积。
- 前端展示建议：做成“均匀介质单次散射实验台”，包含表面/体积分项、球光 solid-angle、均匀 vs equiangular 采样、粒子 pdf 热力图、DOF/运动模糊开关和进入复杂云体的下一课链接。

### 原其他信息

### 原可复用技巧记录

- 对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。
- 表面光照和体积散射可以在同一个 `Radiance` 函数里分开估计后相加。
- 用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。
- 球形光源直接按 solid angle 采样，可减少小光源噪点。
- 体积 demo 可以先从 homogeneous media 开始，再扩展到密度场。

### 原局限记录

- 只有单次散射，没有多次散射、吸收颜色或空间变化密度。
- 采样噪声明显，提高质量需要增加 `PIXEL_SAMPLES`。
- 代码偏渲染方程教学，不是通用生产体积雾框架。
- 源码未明确许可标记，作为改写参考时应保留来源并避免直接复制完整实现。

### 复核证据

- 本地截图：`artifacts/render-samples/ltj3zW-Single_Scattering.png`
- 本地源码：`assets/love-top-1000/000149-ltj3zW-Single_Scattering/image.glsl`
- 输入资源：`texture` x2，本地预览可加载。

### 二次复查记录

这篇适合作为体积渲染学习中的“单次散射基线”。它比雾效后处理更接近渲染方程，因为它真的沿相机 ray 选择介质中的粒子采样点并估计光照；但它又比 `Photoreal Clouds` 简单很多，因为介质是均匀的，没有空间密度场，也没有多次散射。手册里应把它放在复杂云体之前，让学习者先把表面直接光、球形光源采样和视线体积采样分清。

场景结构非常干净：两个小球形光源、一个普通球、一个 ground plane。`raySceneIntersection()` 找最近的光源/球/地面命中，`calcLightOnSurface()` 对每个球形光源按 solid angle 采样方向，再用 `evalBRDF()` 里的 Torrance-Sparrow/GGX 风格项计算表面直接光。这里表面部分没有递归 bounce，重点是让小光源采样和 BRDF 计算可控。

体积部分集中在 `Radiance()`。代码先求出相机 ray 与场景的最近交点距离 `dist`，再对每个光源调用 `sampleEquiAngular(ray, dist, Xi, lightPos, particleDist, particlePdf)`，选择一个沿视线的粒子位置。Equiangular sampling 的意义在于：对点光/小球光附近的散射，均匀距离采样很容易错过靠近光源的高贡献区域，而 equiangular 会按 ray 到 light 的角度范围分布样本，降低小光源体积散射噪声。粒子点再调用 `calcLightOnParticle()` 估计到球形光源的可见直接光，乘以 `VOLUME_SCAATTERING / particlePdf` 加入结果。

`PIXEL_SAMPLES=8` 同时承担抗锯齿、景深、运动模糊和随机积分。`updateCamera()` 和 `updateScene()` 在一个 frame 的小时间区间内抖动相机/物体，`genRay()` 用 lens radius 做 DoF，最后多样本平均并 gamma。它的独特亮点是把一套小型路径采样框架压在单 Image pass 内，便于对照公式读源码；局限是介质没有吸收颜色、密度变化和多次散射，所以只能作为“看懂单次散射估计”的起点，而不是完整体积雾或云渲染方案。

### 质量审计记录

审计结论：这是均匀介质单次散射与 equiangular sampling 教学样本，源码没有明确统一许可证。它应放在复杂云体和体积雾之前，用来建立表面直接光、球形光源采样和视线介质采样的基础。

教学拆解应分两条积分路径：表面命中由 `raySceneIntersection` 和 `calcLightOnSurface` 处理，球形光源按 solid angle 采样；体积部分在 `Radiance` 中对每个光源调用 `sampleEquiAngular`，沿相机 ray 选择粒子点，再用 `calcLightOnParticle` 估计到光源的单次散射贡献。

质量边界：介质均匀，无多次散射、吸收颜色或密度场；噪声明显，`PIXEL_SAMPLES` 同时承担 AA、DoF、motion blur 和积分。手册中应把它作为体积渲染入门基线。
