# cube wave 3

```yaml
id: lcSGDD
name: cube wave 3
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/lcSGDD
local_folder: assets/love-top-1000/000172-lcSGDD-cube_wave_3
render_sample: artifacts/render-samples/lcSGDD-cube_wave_3.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成从左到右传播的 cube wave。

## 视觉理解

截图是黑底白线的 wireframe cube 网格。左侧立方体排列整齐，右侧像波浪一样逐渐旋转扭曲，形成一片由线框立方体构成的传播波。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。`segment` 计算点到线段距离，用来画线。`T(vec3 p)` 是简化投影函数：对 3D 点依次做 `xy`、`xz`、`yz` 旋转后返回 `p.xy`，没有真正透视，整体更像等距/正交投影。

主函数把屏幕分成大小 `M=vec2(2,2.3)` 的 tile。外层 `k<4` 检查当前 tile 周围 2x2 个 cube，保证跨边界线条不断。每个 cube 的相位 `t = tanh(-.2*(J.x+J.y)+mod(2*iTime,10)-1.6)*.785`，使旋转波沿网格传播。内层 `a` 每 90 度取一组顶点 `A/B`，宏 `L(A,B)` 用 `smoothstep` 根据线段距离累加三类边，画出完整 cube。

### 教学拆解建议

- 标签建议：线框 cube、2D segment distance、伪 3D 投影、tile 邻域、tanh wave、短代码图形。
- 手册中应画出 `3D corner -> T projection -> segment distance -> line alpha`。
- 可与真实 3D raymarch/mesh 区分：本条只做无深度的线段绘制。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。

学习说明：

一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成从左到右传播的 cube wave。

学习要点：
- 线框几何可先把 3D 顶点投影成 2D，再用 point-segment distance 画边。
- 对 tile 图案，采样周围 2x2 cell 可以避免边界裁切。
- tanh(phase)*angle 能让旋转波有柔和进入和饱和停止。
- 宏封装线段绘制能让短代码中的重复边绘制更清晰。

练习方向：
- 先写点到线段距离 `segment`，用 `smoothstep` 控制线宽，画一条可抗锯齿的 2D 线段。这个 shader 的所有立方体边最终都是 2D 线段距离场，基础线段质量直接决定 wireframe 是否干净。
- 手动列出 cube 的 8 个角点，用 `T(vec3 p)` 做正交/等距投影，再逐条连接边线。这里的 3D 只存在于角点生成和投影函数中；投影后没有真正的深度测试，边线只是按公式叠在屏幕上。
- 把屏幕切成 tile，并额外采样当前 cell 周围 2x2 邻域，验证跨 tile 边线不会被裁掉。线框立方体会伸出当前格子，如果只绘制当前 cell，边缘处会突然截断；邻域采样是 tile 图案中常见的补边方法。
- 用 `tanh(phase)*angle` 控制每个 cell 的旋转角，对比线性 phase、step phase 和 tanh 饱和波的运动感。线性相位会持续转动，step 会突跳，tanh 会让旋转波柔和进入并逐渐饱和，适合做从左到右传播的 cube wave。
- 增加一个真实透视投影版本，和原始无深度线框对照，明确这类伪 3D 线段绘制的边界。透视版本会更有空间感，但也会暴露遮挡和排序问题；原版适合作短代码图案，因为它避免了复杂 3D 管线。
- 在总结里写明它没有透视遮挡、深度排序或材质，适合作短代码线框图案，不适合作复杂 3D 场景基础。复用时应把它当作 2D vector drawing + pseudo-3D projection 练习。
- 增加 projection pipeline 面板。显示 3D corner、`T(vec3 p)` 旋转后坐标、最终 2D 投影点和 point-segment distance，解释所有边线都是屏幕线段。
- 做 tile 邻域可视化。当前 cell 与周围 2x2 cell 用不同颜色绘制，打开/关闭邻域采样时展示跨格边线被裁切的问题。
- 建旋转波曲线对照。linear、step、smoothstep、tanh 四种 phase-to-angle 曲线并排，观察旋转传播、饱和停顿和突跳。
- 做伪 3D/真透视实验。原始正交线框、简单透视、带深度排序三版比较空间感、遮挡问题和代码复杂度。
- 前端展示建议：提供 segment-distance debugger、cube-edge projection viewer、tile-neighbor toggle、phase-curve compare、pseudo-vs-perspective view 和“2D 线段绘制非真实 wireframe renderer”提示。

## 其他信息

### 可复用技巧

- 线框几何可先把 3D 顶点投影成 2D，再用 point-segment distance 画边。
- 对 tile 图案，采样周围 2x2 cell 可以避免边界裁切。
- `tanh(phase)*angle` 能让旋转波有柔和进入和饱和停止。
- 宏封装线段绘制能让短代码中的重复边绘制更清晰。

### 局限

- 没有透视、遮挡和深度排序，线框只是 2D 绘制结果。
- 立方体边没有材质或颜色编码，视觉重点单一。
- 适合作短代码图案，不适合作复杂 3D 场景基础。

### 二次复查记录

这条应放进“2D 线段绘制伪 3D 线框”章节。它并不做真正的 3D rasterization，而是把立方体 8 个顶点通过 `T(vec3 p)` 做几次固定旋转后取 `p.xy`，再用 `segment` 计算当前像素到投影线段的距离。线宽由 `smoothstep(15./R.y, 0., distance)` 控制，所有 cube 边都是 2D 线段累加。

tile 组织很简洁。屏幕坐标按 `M=vec2(2,2.3)` 切成网格，外层 `k<4` 检查当前 tile 周围 2x2 个 cell，避免跨 tile 的 cube 边被裁掉。每个 cell 的相位 `t = tanh(-.2*(J.x+J.y)+mod(2*iTime,10.)-1.6)*.785`，让旋转从一侧传播到另一侧，并在 tanh 饱和后停在稳定角度。

内层每 90 度取一次 `A/B`，宏 `L(A,B)` 画前后面和连接边，组合出完整线框 cube。它适合教“很多 3D-looking 小品其实是 3D 顶点投影到 2D 后画线”，也是理解 shader 矢量绘图的短例子。

### 质量审计记录

审计结论：这条应归入“2D 矢量绘制伪 3D”，不是 raymarch、mesh 或真实 wireframe renderer。它的所有立方体边都是在 fragment shader 里用点到线段距离画出来的，3D 只存在于顶点生成和投影函数中。

教学拆解要抓住 `segment` 和 `T`。`segment` 是 2D 线框绘制基础，计算像素到投影边的最近距离；`T(vec3 p)` 对 3D corner 做若干旋转后直接取 `p.xy`，源码里透视投影版本被注释掉，因此最终是正交/等距感。内层循环每 90 度生成一组角点，宏 `L(A,B)` 负责画前后面和连接边。

tile 与动画也适合做短章节：屏幕按 `M=vec2(2,2.3)` 切块，周围 2x2 cell 都参与绘制以避免边线跨 tile 被裁切；每个 cell 的 `tanh(-.2*(J.x+J.y)+mod(2*iTime,10.)-1.6)*.785` 控制旋转波传播和饱和停顿。

质量边界：源码是变体/复刻类短代码，没有明确许可证。代码中存在强压缩写法，对本地 GLSL 编译兼容性要保持关注；教学中最好展示展开版，避免读者把它误认为可直接扩展的 3D 渲染框架。
