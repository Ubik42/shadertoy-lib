# Ray Marching Experiment 43

```yaml
id: lstXRl
name: Ray Marching Experiment 43
author: aiekick
source_url: https://www.shadertoy.com/view/lstXRl
local_folder: assets/love-top-1000/000120-lstXRl-Ray_Marching_Experiment_43
thumbnail: assets/love-top-1000/000120-lstXRl-Ray_Marching_Experiment_43/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_displaced_refractive_shell_raymarch_deep
```

## 简介

Ray Marching Experiment 43 是一个纹理位移的反射/折射球壳 raymarch 实验。它用 2D texture 在球面距离场上制造厚壳和绿色裂片，再用 cubemap 同时做反射与折射；命中后补 AO、软阴影、Fresnel、雾和材质色混合。它的独特之处是把常规 SDF 壳体、外部纹理位移和环境光学放在一起，形成类似腐蚀玻璃星球的材质观感。

## 视觉理解

画面是一个悬浮在黑色背景中的紫色半透明球壳，表面有绿色岛状裂片和凹凸位移，边缘有粉紫色 rim glow。它像一个被腐蚀的玻璃/凝胶星球，靠 cubemap 反射折射获得环境质感。

这个案例适合学习“纹理位移球壳 + cubemap 反射/折射 + SDF 光照”的组合。它不是纯程序噪声场，因为表面形状和颜色强依赖外部纹理；也不是完整物理玻璃，因为折射只采样环境 cubemap，没有多次内部路径追踪。

原始标签包括：ray, experiment, marching, 43。

原始描述线索：use mouse for move cam

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，输入包括一张 cubemap 和一张 2D texture。核心函数 `map` 返回 `vec4(distance, color)`，同时通过全局变量 `dstepf` 记录 map 调用量，用于最后增强画面亮度/边缘实验效果。

- GLSL 行数：183
- GLSL 字节数：5511
- 主要函数名：`calcAO`, `calcNormal`, `displ`, `mainImage`, `map`, `march`, `softshadow`
- 关键技术：sphere tracing、纹理位移球壳、hollow shell SDF、cubemap reflection/refraction、AO、soft shadow、Fresnel、mouse camera

### 纹理位移

`displ(p)` 取 `p.xz` 作为纹理坐标，并加上 `iTime*0.1` 让纹理缓慢滑动。它返回：

- `dist`：纹理亮度压缩成一个位移量。
- `col`：纹理灰度重复到 RGB，用于后续材质颜色。

`map(p)` 会用两种尺度采样：

- `disp1 = displ(p*.1)`
- `disp2 = displ(p*.2)`

低频位移用于紫色壳体，较高频位移用于绿色裂片/内层结构。

### 空心球壳距离场

`m = length(p)` 是到球心距离。代码构造多个球面：

- `me = m - 4.78 + disp1.x`：外侧边界。
- `mi = m - 4.5 - disp1.x`：内侧边界。
- `mk = m - 4.5 + disp2.x`：另一组 displaced surface。

`mei = max(-mi, me)` 是典型 shell/截交写法：保留外侧面以内、内侧面以外的一层厚壳。然后如果 `mk < mei`，使用绿色材质；否则使用紫色材质。缩略图里的绿色岛状区域就来自这个距离比较和第二组位移。

### enhanced sphere tracing

`march` 最多 250 步，使用一个增强步长技巧：

- 若当前距离 `s` 比上一轮 `so` 更大，则乘 `1.5`。
- 再用 `d += s * mapPrec` 推进。

这能在距离增大时加速穿行，但因为 map 里有纹理位移，过度加速也可能产生漏判。这里 `marchPrecision = 0.5`，整体偏保守。

### 反射、折射与光照

命中后计算 normal、AO、soft shadow，并构造：

- `reflRay = reflect(rd, n)`
- `refrRay = refract(rd, n, refr_a)`

两者都采样同一个 cubemap，再分别乘 `refl_i` 和 `refr_i`。随后叠加 diffuse、specular、ambient、domain reflection、back light、Fresnel 和雾化混合。最后 `col = mix(col, map(p).yzw, 0.5)`，把距离场返回的绿色/紫色材质色混入 cubemap 光照结果。

比较特殊的是 `dstepf`：`map` 每次被调用都会增加全局数值，最终 `fragColor.rgb = col * dstepf`。这不是常规物理项，而是把 marching/normal/AO/shadow 的采样次数变成一种实验性增亮和边缘强调。

### 鼠标相机

默认相机绕球体旋转，`iMouse.z > 0` 时：

- mouse x 控制 elevation 参数 `cam_e`
- mouse y 控制 camera distance `cam_d`

这使它更像一个可观察的材质实验球，而不是固定动画场景。

### 教学拆解

1. 从 `length(p)` 开始建立球体基础距离。
2. 用 `max(-inner, outer)` 做空心 shell。
3. 用不同尺度的纹理位移生成外壳和内部裂片。
4. 让 `map` 返回 distance + material color，方便后续混色。
5. 命中后同时采样 reflection 和 refraction cubemap。
6. 用 AO、soft shadow、Fresnel 和雾增强球体立体感。
7. 用鼠标控制相机距离和高度，便于观察材质。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 2，定位：案例样本。

学习说明：

Ray Marching Experiment 43 是一个纹理位移的反射/折射球壳 raymarch 实验。它用 2D texture 在球面距离场上制造厚壳和绿色裂片，再用 cubemap 同时做反射与折射；命中后补 AO、软阴影、Fresnel、雾和材质色混合。它的独特之处是把常规 SDF 壳体、外部纹理位移和环境光学放在一起，形成类似腐蚀玻璃星球的材质观感。

学习要点：
- 空心球壳可以用 max(-inner, outer) 快速表达。
- 同一张位移纹理用不同尺度采样，可得到外层大结构和内层小裂片。
- 对半透明/玻璃感，cubemap 反射 + 折射是低成本近似。
- vec4(distance, materialColor) 是 SDF 场景里很实用的返回格式。

练习方向：
- 第一阶段建立空心 shell。 从 `length(p)` 球体开始，分别画出 inner sphere、outer sphere 和 `max(-inner, outer)`，确认空心壳体的内外边界如何被距离场表达。
- 第二阶段加入第一档位移。用 texture displacement 生成紫色外壳，只保留单一位移尺度时观察轮廓是否仍能稳定 raymarch，避免一开始混入两层扰动。
- 第三阶段加入第二档裂片。叠加第二档 displacement，并用两层距离比较切出绿色裂片；单独开关 `disp1/disp2`，记录每一层负责大形、裂片还是表面破碎。
- 第四阶段调试 map 返回值。把 `map()` 返回的距离和材质颜色拆开，先用纯色 material id 显示壳层、裂片和内部，再恢复 cubemap reflection/refraction。
- 第五阶段拆环境光学。分别显示 Fresnel、cubemap reflection、cubemap refraction、AO 和 soft shadow，观察低成本玻璃感由哪些近似叠成。
- 第六阶段检查实验副作用。单独显示 `dstepf` 增亮、增强 marching 和雾化，明确哪些是可迁移的玻璃材质近似，哪些只是这篇实验的视觉副作用。
- 第七阶段写资源边界。外部纹理决定主体形态，cubemap 决定反射/折射观感；迁移时需要替换纹理并重新检查 shell 稳定性。

### 学习拆解与前端展示补充

- 这篇适合做“低成本透明材质球”的拆解卡，而不是单纯放进普通 raymarch 球体列表。它的主体由空心壳距离场、两层纹理位移、cubemap 反射/折射和 Fresnel 共同构成，任何一层缺失都会改变玻璃凝胶感。
- 前端应提供几何层调试：基础 `length(p)` 球体、inner/outer shell、`max(-inner, outer)` 厚壳、`disp1` 外壳位移、`disp2` 绿色裂片。这样用户能看到绿色岛状结构不是贴上去的颜色，而是由第二尺度位移参与距离比较得到的材质区域。
- 环境光学要单独拆开显示：reflection cubemap、refraction cubemap、Fresnel、AO、soft shadow、雾和最终材质色混合。这里的折射是采样环境贴图的近似，不是厚介质内部多次追踪，教学时要把“看起来像透明”和“物理路径正确”区分开。
- `dstepf` 是非常适合前端标注的实验性项：它把 `map` 调用次数变成增亮/边缘强调，会干扰用户对光照项的判断。建议提供开关和热力图，显示采样次数如何影响最终画面。
- 前端展示建议：做成“位移玻璃球材质实验台”，主视口旁放 shell/disp/material id/debug 光学分层；右侧提供位移尺度、折射强度、反射强度、Fresnel、`dstepf` 开关和鼠标相机控制。

## 其他信息

### 可复用技巧

- 空心球壳可以用 `max(-inner, outer)` 快速表达。
- 同一张位移纹理用不同尺度采样，可得到外层大结构和内层小裂片。
- 对半透明/玻璃感，cubemap 反射 + 折射是低成本近似。
- `vec4(distance, materialColor)` 是 SDF 场景里很实用的返回格式。
- 交互相机非常适合材质实验 shader，能快速检查高光和边缘。

### 局限

- 折射没有真正进入球体内部追踪，也没有厚度吸收或色散。
- 表面细节依赖外部纹理，换贴图会改变核心视觉。
- `dstepf` 是实验性全局副作用，读代码和复用时要特别小心。
- 纹理位移下的 enhanced sphere tracing 可能出现漏步，需要根据资源重新调精度。

### 二次复查记录

### 学习定位

这个条目适合归入“纹理驱动 SDF 材质球”和“低成本反射折射材质”章节。它不像钻石案例那样追踪多次内部 bounce，而是在命中一个位移球壳后，用 cubemap 反射和一次折射方向采样快速建立半透明玻璃/凝胶感。

### 源码确认

源码中的 `displ` 直接用 `p.xz + iTime*0.1` 采样 2D 纹理，`map` 用两档尺度 `p*.1` 和 `p*.2` 生成外壳与绿色裂片。空心壳来自 `max(-mi, me)`，材质色通过 `vec4(distance, color)` 返回。`march` 使用距离增大时乘 `1.5` 的 enhanced sphere tracing；最终颜色叠加 cubemap 反射、cubemap 折射、AO、软阴影、Fresnel 和 `map(p).yzw` 材质色。

### 和相邻案例的区别

它与 `A lonely diamond...` 都依赖环境贴图，但本条目是“单次命中后的材质近似”，没有分 RGB 折射率，也没有在物体内部反复追踪。它与纯噪声球体的差异是表面形态强依赖外部纹理，换贴图会改变壳体裂片和颜色分布。

### 学习建议

建议先把 `cubeRefl` 和 `cubeRefr` 分开显示，再观察哪个项贡献边缘和内部颜色。下一步把 `disp2` 关掉，只保留紫色外壳，确认绿色裂片来自第二尺度距离比较。最后再研究 `dstepf`，把它当作实验性可视化项，而不是通用光照模型。

### 质量审计记录

- 分类确认：应归入 SDF 材质球/反射折射近似章节。它不是真实厚介质玻璃，而是纹理位移球壳加 cubemap 反射/折射的材质实验。
- 技术可信度：已有分析准确覆盖 shell SDF、两档纹理位移、绿色裂片距离比较、enhanced marching、AO/shadow/Fresnel 和 `dstepf` 副作用。需要提示外部纹理决定主体形态。
- 学习价值：适合作为“低成本玻璃感材质球”的改写案例。读者能拆出壳体几何、位移贴图、环境反射、折射采样和实验增亮项。
- 对照关系：可与 A Lonely Diamond、Creation Stone、Page Curl Ball、普通噪声球对照；本例代表单次命中后的环境折射近似。
