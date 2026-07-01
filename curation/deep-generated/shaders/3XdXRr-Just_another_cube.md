# Just another cube

```yaml
id: 3XdXRr
name: Just another cube
author: mrange
source_url: https://www.shadertoy.com/view/3XdXRr
local_folder: assets/love-top-1000/000252-3XdXRr-Just_another_cube
render_sample: artifacts/render-samples/3XdXRr-Just_another_cube.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深蓝背景中的发光圆角立方体。立方体表面有霓虹蓝圆环和细小高光点，边缘柔和，整体像一个紧凑的 raymarch/glow demo。

## 代码理解

核心距离函数 `D(p)` 非常压缩：先旋转坐标，再通过高阶幂构造接近圆角立方体/超椭球的形状，并叠加高频正弦细节。函数还维护一个全局 glow 累积量 `G`，让射线靠近表面但未命中时也能贡献蓝色光晕。

`mainImage` 是紧凑 raymarcher：从相机发射射线，迭代表面距离；命中后用中心差分估算法线，计算反射、菲涅耳、天空/地面颜色和 glow，最后用平方根做近似 gamma。代码行数很少，但把距离场、法线、反射和发光都压进一个完整效果里。

## 重写简介

一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。

## 可复用技巧

- Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。
- Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。
- 中心差分法线足够支撑小型 SDF demo 的反射和高光。
- 压缩 shader 也值得拆解，因为很多技巧被塞在短表达式里。

## 局限

- 源码标注 CC0。
- 代码高度压缩，可读性不如教学版本。
- 场景只有一个主体，复用时需要重新组织相机、材质和背景。
