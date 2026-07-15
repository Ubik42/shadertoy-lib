# 8.1 纹理坐标、过滤、LOD 与重采样

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

理解 sampler、UV、mipmap、textureGrad/Lod 和采样域变换。

## 学习定位

### 要掌握的概念

- 纹理坐标、过滤、LOD 与重采样
- 理解 sampler、UV、mipmap、textureGrad/Lod 和采样域变换。

### 练习目标

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 已深读，已有二次复查记录（reviewed_visual_and_code_voxel_cone_tracing） | 一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel textu… | [doc](../../../01-深读源文档/逐篇分析/WdlyWs-Voxel_Cone_Tracing.md) |
| #82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray … | [doc](../../../01-深读源文档/逐篇分析/4dtGWM-Arlo.md) |
| #499 Fractal Texturing / 多尺度纹理采样教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_tutorial） | 一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。 | [doc](../../../01-深读源文档/逐篇分析/mds3R4-Fractal_Texturing.md) |
| #924 Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。 | [doc](../../../01-深读源文档/逐篇分析/XsfGDn-Texture_-_Better_Filtering.md) |
| #978 Texture Repetition V / iq 的纹理去重复示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 iq 的纹理去重复示例。它用低频随机纹理选择两个主纹理 offset，并在两者之间平滑混合，同时保留显式梯度以维持 mipmap。 | [doc](../../../01-深读源文档/逐篇分析/Xtl3zf-Texture_Repetition_V.md) |
| #883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_analytic_checker_filtering_deep） | 一个程序棋盘格解析滤波教学 shader。它在 ray traced 3D 场景中计算当前像素的 UV footprint，再用 checker 函数的 box-filter 积分近似返回平均黑白值，从而减少远处和斜视角棋盘格的摩尔纹。画… | [doc](../../../01-深读源文档/逐篇分析/XlcSz2-filtered_checker_box_2D_.md) |
| #739 Morning Commute / 清晨列车通勤场景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。 | [doc](../../../01-深读源文档/逐篇分析/wdKBz1-Morning_Commute.md) |
| #887 Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 已深读，已有二次复查记录（reviewed_visual_and_code_creepy_mountains_2d） | 一个很适合学习 2D 氛围剪影的样本。它不用真实体积光，而是多次缩放采样剪影场，把遮挡图案积累成逆光雾效；树、鸟和山脊都由小函数程序化生成。 | [doc](../../../01-深读源文档/逐篇分析/Xlf3Rj-Creepy_Mountains.md) |

### 横向比较顺序

- 外部媒体与紧凑数据解码：2 个。先读 #924 Texture - Better Filtering / 单次纹理采样的改进滤波演示、#499 Fractal Texturing / 多尺度纹理采样教学 shader，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 纹理投影、映射与过滤：2 个。先读 #978 Texture Repetition V / iq 的纹理去重复示例、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 反馈纹理与状态生命周期：1 个。先读 #740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- SDF 表面查询与光线步进：1 个。先读 #82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 完整场景与异构模块组织：1 个。先读 #739 Morning Commute / 清晨列车通勤场景，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。

本章学习目标：理解 sampler、UV、mipmap、textureGrad/Lod 和采样域变换。

## 本章技术分布

- Shader 数量：10
- 难度范围：1-5
- 角色结构：教程 4，参考 2，案例 1，封顶 1，核心 1，进阶 1
- 预览能力：完整可预览 9，视觉可预览 1
- 整理质量：初次深读 10，二次复查 10，二次审计候选 8

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Buffer 管线、反馈初始化与状态生命周期 | 3 |
| 闪电、极光、霓虹与发光能量线 | 2 |
| Cubemap、视频、体纹理与外部数据解码 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 高度场步进、割线与单值表面求根 | 1 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 屏幕导数、像素覆盖率与抗锯齿 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| 音频纹理、频谱分析与音画映射 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 外部媒体与紧凑数据解码（2）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 共享技术主要是 Cubemap、视频、体纹理与外部数据解码。 本章目标仍然是：理解 sampler、UV、mipmap、textureGrad/Lod 和采样域变换。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #924 Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 2 | 教程 | 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。；f*f*(3-2*f) 是非常便宜的平滑权重替代。… |
| #499 Fractal Texturing / 多尺度纹理采样教学 shader | 3 | 教程 | 自然纹理可按深度在多个尺度间混合，减少近看糊、远看碎的问题。；多尺度采样配 textureGrad 更稳定，避免自动导数在缩放纹理上失真。；左右分屏是展示纹理算法差异的高效形式。… |

### 纹理投影、映射与过滤（2）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 共享技术主要是 高度场步进、割线与单值表面求根、屏幕导数、像素覆盖率与抗锯齿。 本章目标仍然是：理解 sampler、UV、mipmap、textureGrad/Lod 和采样域变换。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #978 Texture Repetition V / iq 的纹理去重复示例 | 2 | 教程 | 去平铺可以不切 tile，而是用低频噪声决定采样 offset，cache 友好。；两个 offset 之间插值比硬切换更不容易出现块状边界。；textureGrad 保留原坐标… |
| #883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader | 3 | 教程 | 程序 checker、stripes、grid 等高频 pattern 都需要解析过滤。；Ray traced 表面可以通过相邻像素射线和切平面估算 UV footprint。；… |

## 案例详解

### #740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap

- 原站：https://www.shadertoy.com/view/WdlyWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdlyWs-Voxel_Cone_Tracing.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voxel_cone_tracing）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、Cubemap、视频、体纹理与外部数据解码、Diffuse、Specular、Rim 与经验补光、镜面反射、环境贴图与二次射线、SDF 基元与距离函数语义
- Pass/Input：pass buffer 1，common 1，cubemap 1，image 1；input buffer 3，cubemap 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。

**做法拆解**

### Pass 与数据流 这是 Common + Buffer A + Cube A + Image 的多 pass shader。Common 定义 SDF 场景、材质编号和相机辅助函数；场景里有地面、墙、棋盘发光面、旋转发光盒、重复球体和 glossy plane。TraceRay() 仍然用 SDF raymarch 找第一交点。 Buffer A 不是画面缓存，而是状态缓存：前几个像素存鼠标、视角向量、玩家位置和太阳方向。它读取 keyboard 纹理，WASD 移动，Shift 加速，, / . 调整太阳角度，鼠标拖动改视角。 Cube A 把 SDF 场景写成 64x40x64 体素和一组 mipmap。mainCubemap() 只在 cubemap 的正 z 面中打包数据：低区域是 LOD0，高区域是逐级 mip。Image pass 通过 SampleMip0..5() / VoxelFetch() 读取这个体素 mipmap，并用 Cone()、Cone60() 沿若干方向做 cone tracing，近似反射、漫反射间接光和天空补光。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3:cubemap Cube A/previz cubemap<br>0:buffer Buffer A<br>2:texture noise/blue-noise texture | 0:4dfGRr | | Common | common | co…

**独特亮点**

用 cubemap 的 2D face 打包 3D 体素切片，可以绕开普通 2D buffer 不方便表达体数据的问题。；先 SDF raymarch 命中表面，再按材质分支选择 emissive、glossy reflection 或 diffuse cone tracing。；把相机/太阳状态写进 Buffer A 前几个像素，能让复杂 pass 共享交互状态。；多级 VoxelFetch() 让远距离 cone 采样天然变粗，减少锯齿和采样成本。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#499 Fractal Texturing / 多尺度纹理采样教学 shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#739 Morning Commute / 清晨列车通勤场景、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader

**边界与注意**

- 本地预览能力标记为 visual-only，因为该 shader 依赖 cubemap feedback、键盘交互和部分 previz cubemap 资源；实际质量需要专门抽检。
- 体素分辨率固定为 64x40x64，细节和漏光都受这个离散化限制。
- 代码和 pass 组织偏实验性，扩展场景时要同步维护 SDF、voxel packing、mip layout 和 cone sampling。

### #82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景

- 原站：https://www.shadertoy.com/view/4dtGWM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dtGWM-Arlo.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：线段、Bezier、曲线距离与描边、包围代理、分层查询与混合加速
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可严格受限，知识库中只作为机制学习和链接引用，不作为可复用代码素材。

**做法拆解**

### 当前代码阅读 代码结构为 single image pass，复杂度为 high。一个 pass 内同时完成角色 SDF、地形高度、ray differentials、材质过滤、阴影/AO、天空云和最终调色。 主要技术归类应收敛为：SDF character modeling、procedural fan-art、Bezier limb/neck/tail SDF、ellipsoid body modeling、terrain height field、ray differentials texture filtering、soft shadow/AO、cartoon material shading、restricted IQ license。 - GLSL 行数：882 - GLSL 字节数：26548 - 主要函数名：base, calcNormal, calcOcclusionArlo, calcOcclusionTerrain, calcShadowArlo, calcShadowTerrain, cloud, det, getClosest, headTransform, leg, legSimple, mainImage, mapArlo, mapArloSimple, mapTerrain, mapTotal, raycast, render, sdBezier, sdEllipsoid, sdSegment, sdSphere, setCamera, shade, smax, smin, sphIntersect, texcube, textureImproved - bufferRead…

**独特亮点**

角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。；用简化 SDF 版本服务阴影查询，可降低复杂角色的额外 raymarch 成本。；ray differentials 能把 raymarched 命中点的屏幕导数传入纹理采样，改善地形和皮肤纹理的边缘过滤。；皮肤颜色可以用位置、法线和纹理噪声混合，形成腹部、鼻子、背部斑纹等区域差异。；地形、角色、天空云可以在单 pass 内做出完整构图，但需要严格控制 bounding 和采样成本。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#887 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#499 Fractal Texturing / 多尺度纹理采样教学 shader、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader

**边界与注意**

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；只能作为学习笔记与链接引用。
- 角色是固定姿态 fan-art，不是可动画骨骼模型。
- 材质依赖三张纹理输入；本地渲染要确保资源完整。

### #499 Fractal Texturing / 多尺度纹理采样教学 shader

- 原站：https://www.shadertoy.com/view/mds3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/mds3R4-Fractal_Texturing.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tutorial）
- 技术标签：Cubemap、视频、体纹理与外部数据解码
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。

**做法拆解**

### 当前代码阅读 单 Image pass，是一个纹理 LOD 技巧教学。fractal_texture 根据传入的 depth 计算 LOD=log(depth)，取 floor(LOD) 和小数部分，构造三个不同尺度的 uv：exp(LOD_floor-1)、exp(LOD_floor)、exp(LOD_floor+1)。然后采样三次纹理，将中间尺度与前后尺度的插值平均，得到连续尺度过渡。 fractal_texture_mip 是实际展示使用的版本。它在相同三尺度采样基础上，用 dFdx(uv)/depth*exp(1) 和 dFdy(uv)/depth*exp(1) 构造连续导数，再通过 textureGrad 显式传入梯度，避免自动 mip 在多尺度 uv 上跳变。 主函数构造一个伪透视地面：perspective=1/abs(5-uv.y*8)，coords=uv*perspective*scale，其中 scale=exp(cos(iTime*.5)*2.5) 做缩放动画。depth=length(vec3(uv,1))*scale*perspective 再按分辨率校正。左半屏采样普通 texture(iChannel0, coords*4)，右半屏调用 fractal texture，并加顶部亮度和中线。 ### 教学拆解建议 - 标签建议：fractal texturing、LOD blending、textureGrad、mipmap、procedural material scale、tutorial。 - 手册中建议配 log(depth) -> floor/fract -> uv/e…

**独特亮点**

自然纹理可按深度在多个尺度间混合，减少近看糊、远看碎的问题。；多尺度采样配 textureGrad 更稳定，避免自动导数在缩放纹理上失真。；左右分屏是展示纹理算法差异的高效形式。；log(depth) 给出连续尺度索引，比手动阈值切换平滑。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#924 Texture - Better Filtering / 单次纹理采样的改进滤波演示、#978 Texture Repetition V / iq 的纹理去重复示例、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader

**边界与注意**

- 作者说明砖块等结构性纹理不一定适合，会破坏固定尺度语义。
- 需要额外 3 次纹理采样，成本高于普通 mip。
- 这只是平面伪透视示例，实际 3D 材质还要接入真实深度或 footprint。

### #924 Texture - Better Filtering / 单次纹理采样的改进滤波演示

- 原站：https://www.shadertoy.com/view/XsfGDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGDn-Texture_-_Better_Filtering.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。

**做法拆解**

### 当前代码阅读 textureNice 是核心：它先根据纹理尺寸把 uv 转到 texel 空间，拆出整数 texel 坐标和小数偏移，然后用三次 smoothstep 曲线重映射小数部分，最后仍然只做一次硬件双线性 texture 采样。 普通 bilinear 的小数权重是线性的，放大或低分辨率纹理时容易显得块状、过渡生硬。这里把插值权重改成平滑曲线，使 texel 间过渡更柔和。mainImage 用一个移动分界线把普通采样和 textureNice 并排比较。 ### 教学拆解建议 - 教学书中放在 texture sampling 章节，和 nearest、bilinear、bicubic、mipmap 对照。 - 可补“texel fractional coordinate remapping”的一维曲线图。 - 前端标签建议补 texture-filtering、single-fetch-smoothing、mit-reference。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。 学习要点： - 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。 - f*f*(3-2*f) 是非常便宜的平滑权…

**独特亮点**

在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。；f*f*(3-2*f) 是非常便宜的平滑权重替代。；对比型 shader 应保留同屏分界线，便于判断改动是否真的有效。；只做一次 texture fetch 的滤波技巧适合性能敏感场景。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#499 Fractal Texturing / 多尺度纹理采样教学 shader、#978 Texture Repetition V / iq 的纹理去重复示例、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#387 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...

**边界与注意**

- 源码标注 MIT。
- 改进的是视觉平滑度，不是完整 bicubic 或各向异性过滤。
- 对高频纹理可能变软，不能无脑替代所有采样。

### #978 Texture Repetition V / iq 的纹理去重复示例

- 原站：https://www.shadertoy.com/view/Xtl3zf
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xtl3zf-Texture_Repetition_V.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 iq 的纹理去重复示例。它用低频随机纹理选择两个主纹理 offset，并在两者之间平滑混合，同时保留显式梯度以维持 mipmap。

**做法拆解**

### 当前代码阅读 单 Image pass，iChannel0 是被重复的主纹理，iChannel1 是低频随机纹理。核心函数 textureNoTile(x,v) 先用 texture(iChannel1,0.005*x).x 得到低频随机值 k，把它映射到 8 个 offset 档位：l=k*8，ia=floor(l)，ib=ia+1，f=fract(l)。 两个 offset 由 sin(vec2(3,7)*ia/ib) 生成。函数用 dFdx/dFdy 保存原始纹理坐标梯度，然后对 iChannel0 做两次 textureGrad(x+v*off, duvdx, duvdy)，最后用 smoothstep(0.2,0.8,f-0.1*sum(cola-colb)) 在两个 offset 采样之间混合。主函数随时间改变缩放 (4+6*s) 和 offset 强度 f，用于展示方法在不同重复尺度下的效果。 ### 教学拆解建议 - 标签建议：texture de-tiling、random offset、textureGrad、mipmap、crossfade、iq。 - 手册中应画出 low-frequency random -> two offsets -> gradient-preserved blend。 - 可与简单 noise overlay 区分：本条重点是保持原纹理细节而减弱重复。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：Hash、随机、噪声与 fBM。难度 2，定位：教程样本。 学习说明： 一…

**独特亮点**

去平铺可以不切 tile，而是用低频噪声决定采样 offset，cache 友好。；两个 offset 之间插值比硬切换更不容易出现块状边界。；textureGrad 保留原坐标导数，避免 offset 采样破坏 mipmap 选择。；混合权重略受颜色差影响，可以减少高反差纹理的明显 crossfade。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#499 Fractal Texturing / 多尺度纹理采样教学 shader、#924 Texture - Better Filtering / 单次纹理采样的改进滤波演示、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap

**边界与注意**

- 仍会有轻微 ghost/crossfade，作者也说明 mipmap 结果只是折中。
- 需要额外低频随机纹理通道。
- 对带方向性或结构语义强的贴图，offset 混合可能产生不合理局部结构。

### #883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader

- 原站：https://www.shadertoy.com/view/XlcSz2
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlcSz2-filtered_checker_box_2D_.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_analytic_checker_filtering_deep）
- 技术标签：屏幕导数、像素覆盖率与抗锯齿、高度场步进、割线与单值表面求根
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序棋盘格解析滤波教学 shader。它在 ray traced 3D 场景中计算当前像素的 UV footprint，再用 checker 函数的 box-filter 积分近似返回平均黑白值，从而减少远处和斜视角棋盘格的摩尔纹。画面用竖直分割线对比未滤波点采样和解析滤波结果。 在学习地图里，它是“程序纹理也需要 mipmap 思维”的案例。没有贴图不等于没有采样问题，pattern 函数必须知道当前像素覆盖范围。

**做法拆解**

### 当前代码阅读 未滤波版本非常简单： 它直接按整数格子做 xor，结果只有 0 或 1。问题是当一个像素覆盖多个棋盘格时，这个函数仍然只采一个点，必然 alias。 滤波版本 checkersTextureGradBox 接受 UV 和两个导数： w 是当前像素在 UV 空间里的 footprint 近似宽度。后面的公式可以理解为对周期 checker 函数做 box filter 积分，得到当前像素覆盖区域内黑白格的平均值。w 越大，结果越接近 0.5；w 越小，结果越接近锐利 checker。 这个 shader 没有只依赖 dFdx(uv)，而是演示了 ray tracing 场景里的 ray differentials。主函数先计算当前像素、右侧像素、上方像素对应的相机射线： 命中表面后，把相邻像素的射线与当前命中点切平面相交，得到 ddx_pos 和 ddy_pos。再通过同一个 texCoords 函数把这些位置转成 UV 差分： 这一步很重要：在 ray traced / raymarched 表面上，纹理 footprint 不是简单屏幕坐标导数，尤其是球面、斜面和远距离地面。显式 ray differentials 能更准确地估算当前像素覆盖多少 UV。 场景本身由解析球和地面组成。intersect 做 ray-sphere/ray-plane 求交，texCoords 对地面使用 xz，对球使用经纬坐标，doLighting 加上软阴影、环境遮蔽和基础光照。鼠标控制分割线位置，分割线左侧用未滤波 checker，右侧用解析滤波 checker。 ### 教学拆解 建议按六步读： 1. 先…

**独特亮点**

程序 checker、stripes、grid 等高频 pattern 都需要解析过滤。；Ray traced 表面可以通过相邻像素射线和切平面估算 UV footprint。；当 footprint 很大时，checker 平均值应趋向 0.5，而不是继续黑白跳变。；用屏幕分割线对比滤波前后，是展示抗锯齿算法的有效方式。；程序纹理函数最好设计成接收导数或 footprint 参数。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#499 Fractal Texturing / 多尺度纹理采样教学 shader、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#553 Deform - square tunnel / 2D 方形 tunnel 平面变形 shader

**边界与注意**

- 这是 box filter 近似，不是任意形状 footprint 的精确积分。
- 经纬球面 UV 在极区和 seam 仍有映射问题，滤波不能解决所有畸变。
- 只演示 checker，一般 procedural noise/图案需要各自推导滤波方式。

### #739 Morning Commute / 清晨列车通勤场景

- 原站：https://www.shadertoy.com/view/wdKBz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdKBz1-Morning_Commute.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、Buffer 管线、反馈初始化与状态生命周期、CRT、Glitch、像素化与显示设备模拟、运动模糊、重投影与时域屏幕效果、景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。

**做法拆解**

### 当前代码阅读 这是 Common + 三个 buffer + Image 的多 pass 场景。Common 定义 train、catenary、city、map、ambient occlusion 和蓝噪声/交错 hash 等基础。Buffer A 做主 raymarch：同时渲染车厢内部结构、窗外城市、电缆/杆线，并把颜色、深度和反馈结果写出。Buffer B 基于 Buffer A 的深度/遮挡做半分辨率体积光采样，用相函数和 shadow accumulation 生成窗外太阳穿过车厢的光束。Buffer C 对远景/天空部分做 depth-aware blur。Image pass 叠加色差、godray buffer、模糊结果、调色和 vignette。 音乐输入来自 Thylacine - Train，但当前视觉主要依靠几何和光照成立。它的核心不是复杂模型，而是用程序化 SDF/重复结构塑造车厢，再让体积光承担叙事中心。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。 学习要点： - 室内通勤氛围来自空间叙事：重复窗框、座椅和扶手形成车厢透视，窗外城市和低角度太…

**独特亮点**

室内场景可以把“窗外强光 + 室内重复结构”作为主要视觉组织方式。；Godrays 单独放半分辨率 buffer，成本低且便于后期叠加。；深度信息不仅用于遮挡，也能驱动远景 blur 和最终调色。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#887 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#387 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景

**边界与注意**

- 依赖反馈 buffer、噪声纹理和 musicstream；声音输入没有在本地截图中验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #887 Creepy Mountains / 很适合学习 2D 氛围剪影的样本

- 原站：https://www.shadertoy.com/view/Xlf3Rj
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xlf3Rj-Creepy_Mountains.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_creepy_mountains_2d）
- 技术标签：闪电、极光、霓虹与发光能量线、Shaping、阈值、Mask 与图层混合、预计算缓存、昂贵查询复用与加速层、程序地形、LOD 与大尺度景观、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个很适合学习 2D 氛围剪影的样本。它不用真实体积光，而是多次缩放采样剪影场，把遮挡图案积累成逆光雾效；树、鸟和山脊都由小函数程序化生成。

**做法拆解**

### 当前代码阅读 这是单 Image pass，iChannel0 是噪声纹理：_media/media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png。noise(p) 直接从该纹理读取，fnoise() 做四层纹理噪声叠加。 terrain(x) 用正弦和递减振幅迭代生成山脊高度。tree(p, tx) 是程序树剪影：先把 x 方向按树间距重复，再用多轮 abs folding、缩放、旋转和矩形距离近似生成分叉结构。bird(p) 用周期性折叠和抛物线翅膀形状生成小飞鸟剪影。 scene(p) 把地形、随机树和 bird 合成成 0/1 剪影；aascene() 用 4 次偏移采样做简单抗锯齿。mainImage() 的关键是 50 次循环：它用逐渐增大的 scale 对同一个 scene(p+c) 采样，并按中心亮斑权重累积 v，形成从光源向外扩散的体积光/雾感。最终再叠加云雾 clo 和远山层，输出单通道灰度。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | - | ### 教学拆解建议 - 与 2D silhouette、cheap volumetric li…

**独特亮点**

2D scene mask 经过多尺度重复采样，可以模拟廉价体积光。；树枝可用 abs folding、重复单元和旋转矩阵生成，不必画独立几何。；bird/bat 小剪影可以用时间相位和抛物线翅膀快速生成。；单通道灰度加开场 fade 能强化阴森氛围，不需要复杂材质。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#739 Morning Commute / 清晨列车通勤场景、#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#499 Fractal Texturing / 多尺度纹理采样教学 shader、#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap

**边界与注意**

- 依赖外部噪声纹理，缺纹理时山雾和树形随机性会变化。
- 所有元素都是 2D mask，无法自由移动相机或产生真实深度遮挡。
- 体积光是经验累积，光源位置和遮挡关系不能按物理解释。

### #387 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...

- 原站：https://www.shadertoy.com/view/lsKGDW
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsKGDW-oilArt.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：5 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_image_codec_cc_by_nc_sa）
- 技术标签：音频纹理、频谱分析与音画映射、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，image 1；input buffer 7，musicstream 2，texture 2；预览 完整可预览

**为什么读它**

一个把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成油画画面的工程实验。Buffer A/B 从两路音频流中做 pilot 采样率检测、windowed-sinc 重采样、频带相位解码和 DCT packet 定位；Buffer C 选择更可靠的解码结果并做 JPEG-like 8 x 8 IDCT 与缺块补全；Image pass 最后做 sharpen、oilify 分桶和画笔式显影。适合学习“音频不只是反应源，也可以是数据载体”。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Buffer B + Buffer C 的四 pass 系统。它没有模型资源；关键外部资产也不是普通背景音乐，而是两路 musicstream，图像内容被编码在音频频谱/相位里。两个解码 pass 之后，Buffer C 才把恢复出的块重建成图像，Image pass 再做最终显示和油画化。 Buffer A 和 Buffer B 是同一套音频解码器。作者在注释里说明：音频流由 160 samples 的 packet 组成，每 6 个 packet 做冗余，以抵抗 mp3 压缩、浏览器 WebAudio analyzer 的 512 buffer 限制和帧率波动。编码中可用 61 个频带：一个低频 carrier 做 packet 同步，4 个频带用量化相位编码图像 block 位置，48 个频带交错存亮度 DCT 系数，8 个频带存色度系数。 解码器首先用开头 pilot tone 推断采样率。因为 Shadertoy 不能稳定拿到真实 WebAudio sample rate，代码在 iChannelTime[0] 的 1.1 到 1.5 秒之间检测 pilot，再在 44.1、48、88.2、96 kHz 中选择。随后用 windowedSinc 对输入波形重采样到 44.1 kHz，保证 packet 解析和 FFT 频带位置一致。 频带分析由 FFTBand_create / FFTBand_update 完成。每个 band 维护一个复数累积器，FFTBand_angle 给相位，FFTBand_amplitude 给幅度。位置编码不用…

**独特亮点**

音频/FFT 纹理可以作为低带宽数据通道，不只用于音乐可视化。；对压缩音频中的数据，phase 有时比 amplitude 更适合承载离散编码。；真实平台链路不稳定时，pilot tone、冗余 packet、双路解码和 error minimization 比单次解码更可靠。；JPEG-like 的 DCT/IDCT 思路可以用在 shader 里做块状图像重建或渐进式加载。；缺块补全不一定追求真实，可用周围扩散、噪声和笔刷 alpha 把技术缺陷转化为风格。；Oilify 的核心是局部亮度直方图主桶，不需要复杂笔刷纹理也能产生块面感。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#739 Morning Commute / 清晨列车通勤场景、#499 Fractal Texturing / 多尺度纹理采样教学 shader、#924 Texture - Better Filtering / 单次纹理采样的改进滤波演示

**边界与注意**

- 本地没有拿到两路 SoundCloud 音频数据时，预览会停在纸色、噪声或黑屏，不能代表完整作品。
- 它强依赖 WebAudio analyzer、iChannelTime、多帧反馈和足够长的播放时间，离线截图要专门做长帧 warm-up。
- 作品描述标注原始绘画来源，源码注释为 CC BY-NC-SA 3.0；再利用时要单独处理图像和代码许可。

### #553 Deform - square tunnel / 2D 方形 tunnel 平面变形 shader

- 原站：https://www.shadertoy.com/view/Ms2SWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2SWW-Deform_-_square_tunnel.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 纹理坐标、过滤、LOD 与重采样
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_square_tunnel_texturegrad_derivatives_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 方形 tunnel 平面变形 shader。它把屏幕像素映射到 (depth, angle) 纹理坐标：1/r 产生向中心延伸的深度，atan 产生环绕墙面的坐标，高阶 Lp norm 让圆形 tunnel 变成方形 tunnel。为了解决 atan 分支导致的纹理导数不连续，它使用 textureGrad，用折叠后的角度坐标计算导数、用原始坐标采样颜色，从而修复接缝 mip artifact。 在学习地图里，它是“为什么 shader 需要理解导数”的案例。很多平面变形效果不是公式本身错，而是隐式纹理梯度不适合不连续坐标。

**做法拆解**

### 当前代码阅读 屏幕坐标先归一化到中心： 角度坐标来自： 圆形 tunnel 可直接用 length(p) 作为半径；当前 SHAPE=1 使用 square-ish 半径： 这相当于 Lp norm，p 的指数很高时，等距线趋近方形。指数 8 让 tunnel 横截面比圆更接近方形，但边角仍然有一点圆润。 纹理坐标： 0.3/r 让越靠中心的点采样越远处的纹理，相当于沿隧道深度前进；0.2*iTime 让隧道向前移动；a/kPi 是环绕墙面的角度坐标。 如果直接： 在 atan 分支处，uv.y 会突然跳变，GPU 自动估算的 dFdx/dFdy 会认为纹理坐标变化极大，选择错误 mip 层，产生接缝。 修复版构造了一个只用于导数的 uv2： atan(p.y,abs(p.x)) 把左右两侧折到没有分支跳变的一侧，用它计算导数；真正采样坐标仍然是原始 uv。也就是说颜色位置正确，mip/过滤梯度更合理。最后 col *= r 让隧道中心变暗，增强深度。 ### 教学拆解 建议按五步读： 1. 先读 p、a、r。它们分别是中心坐标、角度、方形半径。 2. 再读 uv=(0.3/r+time, a/pi)。这就是 tunnel 变形的核心。 3. 再把 IMPLEMENTATION 改成 0。观察普通采样在 atan 分支处的问题。 4. 再读 uv2。它只用于导数，不用于实际采样位置。 5. 最后读 textureGrad。显式传入梯度可以控制 mip/filter 行为。 练习时可以把 SHAPE 改成 0 比较圆形隧道；把 Lp 指数从 8 改成 4 或 16，观察方形程度；也可以用高频棋盘纹理替换墙面，…

**独特亮点**

atan + 1/r 是 tunnel/极坐标变形的基本公式。；高阶 Lp norm 可以把圆形距离平滑推向方形距离。；纹理坐标不连续时，隐式导数会影响 mip 选择。；textureGrad 允许采样坐标和导数坐标分离。；对称折叠坐标可用于构造连续导数。

**学习动作**

- 在源码中定位“纹理坐标、过滤、LOD 与重采样”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#82 Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景、#740 Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap、#499 Fractal Texturing / 多尺度纹理采样教学 shader、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader

**边界与注意**

- 这不是真实 3D 隧道，不能处理几何遮挡或灯光。
- 修复主要针对 atan 分支接缝，其他变形仍需单独分析导数。
- tunnel 质感强依赖外部墙面纹理。
