# Sphere mappings

```yaml
id: 4sjXW1
name: Sphere mappings
author: nimitz
source_url: https://www.shadertoy.com/view/4sjXW1
local_folder: assets/love-top-1000/000117-4sjXW1-Sphere_mappings
thumbnail: assets/love-top-1000/000117-4sjXW1-Sphere_mappings/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sphere_uv_projection_study_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是黑底上的网格球，球面和背景被分成不同颜色的投影区域：红、绿、蓝、青、黄、紫等网格显示出不同面之间的接缝和拉伸。它不是传统材质球，而是一个 sphere/cubemap/projection 技术对比 demo。

这个 shader 的价值在于把几种球面映射方式放在同一套可视化里：cube projection、triplanar、HEALPix、spherical coordinates。它用程序网格纹理直接显示每种映射的变形、接缝和极区问题，适合教学“为什么球面贴图没有完美方案”。

它适合放在“空间映射与 UV 投影”章节。很多 shader 学习只关注 SDF 和 raymarch，但一旦要做环境贴图、程序 cubemap、球体纹理、天空投影或行星表面，坐标映射就是核心问题。

它没有外部纹理输入，网格图案完全由 GLSL 程序生成。鼠标可以拖动旋转，时间会循环切换四种投影模式。

## 代码理解

`tex(vec2 p)` 是所有映射方式共用的程序网格：

```glsl
return vec3(1.) * smoothstep(.9, 1.05, max(sin(p.x*frq), sin(p.y*frq)));
```

它在二维坐标里生成高频网格线。把同一个 `tex` 套到不同投影坐标上，就能清楚看到该投影在球面上的拉伸和接缝。

`cubeproj` 是 cubemap 风格投影。它分别计算 x、y、z 三个方向的面投影：

```glsl
vec3 x = tex(p.zy/p.x);
vec3 y = tex(p.xz/p.y);
vec3 z = tex(p.xy/p.z);
```

然后根据 `abs(p)` 最大的轴选择一个面。它计算便宜、局部变形相对可控，但面与面之间会有明显接缝。代码还用轴向颜色给不同 face 上色，帮助观察 cubemap 分区。

`tpl` 是 triplanar projection。它采样 `p.yz`、`p.zx`、`p.xy` 三个平面，然后按坐标方向权重混合。这里的权重使用：

```glsl
p = normalize(max(vec3(0), abs(p)-.6));
return x*p.x + y*p.y + z*p.z;
```

这不是严格球面 UV，而是三平面投影混合。它可以减轻单一面投影的硬切换，但混合区域会出现纹理叠加和方向模糊。

`healpix` 是更专门的球面分区投影。代码根据 `atan(p.z,p.x)` 得到环向角度，用 `abs(p.y)` 判断纬度区域，并在赤道和极区使用不同映射公式。它的目标是减少某些球面采样问题，适合研究等面积或天文图像分区，但实现和理解成本高于 cubemap。

`sphproj` 是最直观的经纬球面坐标：

```glsl
vec2 sph = vec2(acos(p.y/length(p)), atan(p.z,p.x));
```

它非常容易写，也很适合很多简单球体贴图；但极点附近会严重压缩，经线 seam 也不可避免。缩略图里网格在球面某些区域的挤压正是这种问题。

主函数用 `iSphere` 做单位球求交。如果射线没打到球，就用 `rd` 作为方向显示背景投影；如果打到球，就用命中点 `pos` 显示球面投影。`sel = mod(floor(time*0.3),4.)` 让四种模式随时间轮换。

## 重写简介

一个球面 UV/投影方案对比 shader。它用同一个程序网格函数分别测试 cube projection、triplanar、HEALPix 和 spherical coordinates，并把结果绘制在 ray-sphere 命中的球面与背景方向上。不同颜色和网格变形直接展示了各投影的 seam、极区压缩和面切换问题。

在学习地图里，它是“坐标映射本身就是技术点”的案例。它不靠材质和光照取胜，而是帮助学习者比较不同投影坐标如何改变同一张二维纹理。

## 教学拆解

建议按五步读：

1. 先读 `tex`。同一张程序网格是比较投影差异的基准。
2. 再读 `cubeproj`。理解 dominant axis 如何决定 cubemap face。
3. 再读 `tpl`。看三平面混合如何缓解硬接缝，又如何引入混合模糊。
4. 再读 `healpix` 和 `sphproj`。比较专门球面分区与传统经纬映射。
5. 最后读 `iSphere` 和主函数。它把投影同时显示在球面命中点和环境方向上。

练习时可以固定 `sel`，逐个观察投影；再把 `frq` 降低，减少网格密度后看大尺度变形；最后把球面旋转到极区和 seam 附近，专门比较每种方案的缺点。

## 可复用技巧

- 用程序网格可视化 UV，是检查投影变形和 seam 的最快方法。
- Cubemap 投影便宜且局部变形可控，适合环境方向查找。
- Triplanar 混合适合无 UV 表面，但不是严格球面贴图。
- 经纬映射最简单，但极点和 seam 需要单独处理。
- 同一 shader 内循环切换多种映射，非常适合做技术教学和视觉调试。

## 局限

- 这是投影学习 demo，不是完整贴图系统；没有过滤、mip seam 修正或边界 padding。
- HEALPix 实现用于展示思路，实际工程要根据数据格式和采样需求重写。
- Triplanar 权重写法偏演示，生产材质通常需要更平滑和可控的 blend power。
- 源码未看到明确许可声明，复用前需要单独审查授权。

## 二次复查记录

这条应放在“坐标映射可视化”的基础章节。`tex(p)` 生成同一张高频程序网格，四种投影都使用它，因此学习者能直接比较接缝、拉伸和极区压缩。它的价值不是画一个漂亮球，而是让投影缺陷可见。

`cubeproj` 用 dominant axis 选择 cubemap 面，局部变形可控但面间接缝明显；`tpl` 对 yz/zx/xy 三平面采样并按方向权重混合，能减轻硬切换但会出现混合模糊；`sphproj` 用经纬坐标，最容易写但有极点压缩和 seam；`healpix` 展示更专门的球面分区思路，理解成本更高。

主函数把同一套投影同时画在球面命中点和背景方向上，`sel` 随时间切换模式。教学练习可以固定 `sel`，把网格频率降低，再旋转到 seam 和极区观察。它适合和行星、环境贴图、triplanar 材质条目互链，因为很多“贴图不好看”的问题本质是坐标映射问题。

## 质量审计记录

- 分类确认：应放在基础坐标/球面映射/UV 投影章节。它不是材质球，而是 cubemap、triplanar、HEALPix、spherical coordinates 的可视化比较。
- 技术可信度：现有分析准确说明统一网格基准、dominant axis cubemap、triplanar 混合、经纬极区/seam、HEALPix 分区和鼠标/时间切换。需提示缺少过滤和 mip seam 修正。
- 学习价值：适合作为环境贴图、行星、球体纹理和 triplanar 学习的前置工具。读者能直接看到投影缺陷。
- 对照关系：可与 filtered checker、行星 shader、cubemap 反射和 procedural texture filtering 对照；本例负责坐标映射可视化。
