# Julia - Quaternion 3

```yaml
id: 3tsyzl
name: Julia - Quaternion 3
author: iq
source_url: https://www.shadertoy.com/view/3tsyzl
local_folder: assets/love-top-1000/000158-3tsyzl-Julia_-_Quaternion_3
render_sample: artifacts/render-samples/3tsyzl-Julia_-_Quaternion_3.png
deep_status: reviewed_visual_and_code_restricted
```

## 简介

一个带时间重投影的四元数 Julia path tracing shader。它用 `z^3+c` 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。

## 视觉理解

截图是一个奶油色、珊瑚状的四元数 Julia 分形雕塑，主体像被切开的多孔岩块，表面有环状纹理和柔和间接光。边缘有少量蓝色细管/阴影延伸，整体比早期 quaternion Julia 更像一个经过 path tracing 调色的艺术品。

## 代码理解与教学拆解

### 当前代码阅读

两 pass 结构。Buffer A 完成实际渲染并把颜色和深度写入 buffer，Image pass 只读取 Buffer A 做调色、gamma 和 vignette。源码说明它是 `f(z)=z^3+c` 的四元数 Julia 集，用于 Geodes 视频开场，并通过减少 GI bounce 与 temporal reprojection 保持实时。

`map(p)` 把三维点扩成四元数 `vec4(p,0)`，循环最多 `kNumIte=200` 次执行 `z = qCube(z) + kC`。同时维护导数长度平方 `dz2`，用 `0.25*log(m2)*sqrt(m2/dz2)` 得到分形距离估计。开启 `TRAPS` 时还计算 orbit trap，把实际距离与 `length(z.xz-vec2(0.45,0.55))-0.1` 取 min，形成表面孔洞/纹路；开启 `CUT` 时用 `max(d,p.y)` 切掉一部分结构。

`raycast` 先裁剪到 bounding sphere 和下方 clipping plane，再用距离估计 march。因为 orbit trap 后距离场不够理想，步长被限制到 `min(res.x,0.01)` 并乘随机因子，减少条纹。命中后 `calcNormal` 使用 tetrahedral SDF 差分。

`render` 是简化 path tracer，最多 `kNumBounces=3` 次。每次命中后用 `colorSurface` 根据迭代次数 `tn.y` 和位置给表面上色，然后用 cosine hemisphere 采样下一条漫反射射线。Buffer A 还把上一帧相机矩阵存进左下 3 个像素，并用当前命中点投影回上一帧屏幕位置，以 `mix(old,new,0.06)` 做时间累积降噪。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

一个带时间重投影的四元数 Julia path tracing shader。它用 `z^3+c` 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。

学习要点：
- 这篇是四元数 Julia distance estimation、orbit trap 造型、简化 GI 和 temporal reprojection 的高级链路。
- `map` 把 3D 点扩成四元数 `vec4(p,0)`，迭代 `z=qCube(z)+kC`，不能按普通 3D SDF 理解。
- `dz2` 同步传播导数长度平方，最终 `0.25*log(m2)*sqrt(m2/dz2)` 才能得到距离估计。
- `TRAPS` 把 orbit trap 与真实距离取 min，制造表面孔洞/环纹，但也破坏理想 SDF，步进要更保守。
- `CUT` 用平面切开几何，让内部结构可见，是“雕塑化”分形的重要构图手段。
- Buffer A 在低像素区域保存旧相机矩阵，用当前世界命中点重投影到上一帧，再 IIR 混合历史颜色。
- 时间重投影比简单全屏反馈更稳，但遮挡变化和边缘会有残影风险；源码授权也限制复用。

练习方向：
- 第一阶段实现纯四元数 Julia DE。关闭 trap、切割和平滑 GI，把 3D 点扩成 `vec4(p,0)`，执行 `z=qCube(z)+c`，用 bounding sphere 和基础 raymarch 得到雕塑轮廓。
- 第二阶段调试导数传播。单独输出迭代次数、`dz2`、逃逸半径和最终距离估计值，理解导数传播如何影响步进。
- 第三阶段做错误对照。把关闭导数传播、错误导数和正确导数三版并排，观察穿透、条纹、漏步和步长保守度。
- 第四阶段加入 orbit trap。开启 orbit trap 后输出 trap 值、孔洞/环纹 mask 和最终距离，观察它如何雕塑表面同时破坏理想 SDF。
- 第五阶段加入切割平面。用 `CUT` 打开内部结构，单独显示切割面、内部纹理和外壳，让构图目的清晰。
- 第六阶段做 3 bounce path tracing。先写普通漫反射 bounce，再加入 Buffer A 历史累积，保存 1、8、32、128 帧比较噪声下降。
- 第七阶段实现 temporal reprojection。存旧相机矩阵，把当前世界命中点投影回上一帧，测试相机慢移、遮挡变化和边缘残影。
- 第八阶段写 restricted 边界。学习算法链路，不抽取可复用实现或训练素材；时间累积和受限授权都要在教学书中明确。
- 做 orbit trap 分解图：关闭 trap、只显示 trap 值、trap 参与距离、trap + cut 四版并排，解释孔洞和环纹来自造型项，而不是 Julia 原始集合本身。
- 建立保守步进表：普通 DE 步长、TRAPS 下 `min(res.x,0.01)` 限制、随机缩放三种模式下记录条纹、穿透、步数和收敛稳定性。高级分形学习必须讲“为什么慢下来”。
- 做时间累积收敛序列：1、4、16、64、256 帧同一相机截图，观察 GI 噪声、细节稳定和残影。path tracing + reprojection 的视觉质量来自时间，而不是单帧公式。
- 增加历史有效性调试：显示上一帧投影坐标、历史深度/颜色、当前命中点和混合权重，在遮挡边缘、切割面和相机快速移动时检查残影。重投影不是普通 feedback。
- 前端学习页只展示结构化分析和未修改样张，不提供复用模板入口。受限授权条目仍可作为算法路线学习，但要和可改写 CC0/宽松案例分区。

- 增加四元数 DE stepper。显示 `vec4(p,0)`、`qCube(z)+c` 每轮迭代、逃逸半径、`dz2` 导数传播、距离估计和迭代次数热力图。
- 做 orbit trap / cut 拆层。并排显示关闭 trap、trap 值、trap 参与距离、trap + cut、切割平面和内部结构，解释孔洞环纹来自造型项。
- 建保守步进对照。比较普通 DE 步长、TRAPS 下 `min(res.x,0.01)` 限制、随机缩放三种模式的条纹、穿透、步数和收敛稳定性。
- 做 temporal reprojection 调试。显示旧相机矩阵状态像素、当前世界命中点、上一帧投影坐标、历史颜色、混合权重、遮挡边缘残影和帧数收敛序列。
- 前端展示建议：提供 quaternion-iteration viewer、derivative/distance heatmaps、orbit-trap/cut comparison、conservative-step table、temporal-reprojection debug strip、restricted-license badge 和“受限授权算法分析非复用模板”提示。

## 其他信息

### 可复用技巧

- 四元数分形距离估计需要同步传播导数长度，不能只迭代位置。
- orbit trap 可直接参与距离场，制造被切开的纹理/孔洞。
- 在 buffer 低像素区域保存相机矩阵，是 Shadertoy temporal reprojection 的实用做法。
- 对高噪声 path tracing，可用世界点重投影回上一帧做 IIR 累积。

### 局限

- Image pass 源码包含严格限制声明，本条仅作为个人理解资料，不作为训练候选。
- 时间累积依赖连续帧；单张截图只代表收敛过程中的某一帧。
- orbit trap 改动距离场后需要保守步进，性能成本较高。

### 二次复查记录

这篇是四元数距离分形的高级样本，适合放在“距离估计分形 -> orbit trap 造型 -> 路径追踪式柔光 -> 时间重投影降噪”的学习链路里。它不是普通 Mandelbulb，也不是单纯 raymarch 表面着色；它把一个 `f(z)=z^3+c` 的四元数 Julia 集做成可切开的雕塑，并用 3 次漫反射 bounce 和历史帧稳定得到柔和 GI。

`map(p)` 是核心数学。三维点先扩成 `vec4(p,0)`，循环最多 `kNumIte=200` 次执行 `z = qCube(z) + kC`；同时 `dz2 *= 9.0*qLength2(qSquare(z))` 传播导数长度平方，最后用 `0.25*log(m2)*sqrt(m2/dz2)` 得到距离估计。这里要教的重点是：距离分形不能只迭代位置，必须同步估计导数，否则 raymarch 没有可靠步长。`TRAPS` 开启后又把 orbit trap `length(z.xz-vec2(0.45,0.55))-0.1` 和真实距离取 min，制造表面孔洞/环状纹理；`CUT` 用 `max(d,p.y)` 切开模型，让内部结构可见。

`raycast()` 先与 bounding sphere 和切割平面求范围，再在范围内最多 1024 步 marching。因为 orbit trap 破坏了理想 SDF 性质，TRAPS 下步长被限制到 `min(res.x,0.01)*(0.5+0.5*frand())`，宁愿慢也要减少条纹和穿透。命中后 `render()` 不做复杂材质，只用 `colorSurface()` 由迭代次数、位置和 inside 过渡调色，然后 `cosineDirection(nor)` 继续下一次漫反射，最多 3 bounce。这是“复杂几何 + 简化 GI”的取舍。

时间重投影是这篇的工程亮点。Buffer A 把当前相机矩阵写进左下角 3 个像素；下一帧从这 3 个像素取旧相机矩阵，把当前命中的世界点投影回上一帧屏幕位置，再读取旧颜色并 `mix(old,new,0.06)`。这不是普通全屏上一帧叠加，而是基于世界点的历史复用，所以相机缓慢移动时仍能稳定降噪。局限是历史有效性判断很简化，遮挡变化和边缘区域会有残影风险。由于源码授权限制严格，手册应讲算法与结构，不把它作为可直接复用实现。

### 质量审计记录

审计结论：这是受限授权的四元数 Julia 分形/path tracing 案例，只适合阅读分析和算法理解。它的价值在“距离估计分形 + orbit trap 造型 + 简化 GI + 时间重投影”这一整套高级链路。

教学拆解应从 `map` 的四元数迭代和导数传播讲起：`z=qCube(z)+kC` 与 `dz2` 同步更新，才能得到可靠距离估计。再讲 `TRAPS` 如何把 orbit trap 并入距离形成孔洞，`CUT` 如何切开几何；最后讲 Buffer A 保存旧相机矩阵、把当前世界命中点投影回上一帧并混合历史颜色的 temporal reprojection。

质量边界：Image pass 含严格限制声明，不能作为训练或复用代码；时间累积对连续帧和遮挡变化敏感。手册中应只抽象算法结构，不复制实现细节进入可复用库。
