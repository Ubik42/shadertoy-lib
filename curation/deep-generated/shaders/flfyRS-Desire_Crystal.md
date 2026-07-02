# Desire Crystal

```yaml
id: flfyRS
name: Desire Crystal
author: Hyeve
source_url: https://www.shadertoy.com/view/flfyRS
local_folder: assets/love-top-1000/000176-flfyRS-Desire_Crystal
render_sample: artifacts/render-samples/flfyRS-Desire_Crystal.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉色背景中的透明晶体团，许多粉紫、蓝色碎片和圆润透明瓣片叠在一起，像折射玻璃花或水晶簇。它的重点是简单形体、多次折射和半透明叠色。

## 代码理解

单 Image pass，但变量压缩得很强。`lattice` 反复旋转、取绝对值和偏移，把空间折成重复晶格；`mp` 里把 lattice 后的点组合成 cylinder、box 和 shatter plane，`sd = abs(sd)-0.001` 变成薄壳。命中薄壳时设置 object color `oc`、折射率 `io=1.1`、opacity `oa` 和雾/体积参数 `vb`。

`render` 从相机 `ro=(0,0,-15)` 发 ray，最多 20 次界面交互。每次 `tr` 做最多 512 步 tracing，`nm` 求法线，随后在折射和反射之间切换：`refract(rd, cn, i%2==0 ? 1/io : io)`，全反射时改用 reflect。`px` 根据法线、ray、fresnel、AO 近似和背景 glow 算颜色，最后用前向 alpha compositing 累积。

## 重写简介

一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射/全反射和 alpha 叠加，把简单几何渲染成粉紫色玻璃水晶团。

## 可复用技巧

- `abs(sd)-thickness` 是把实体 SDF 变成薄壳玻璃的快捷方法。
- 简单晶体可用空间折叠 lattice 生成，不必手工摆多个晶面。
- 多界面透明材质要把折射/全反射和前向 alpha 合成写成循环。
- 用长度/位置混合颜色可让透明对象内部出现渐变层次。

## 局限

- 变量名高度压缩，可读性较差。
- 折射率、opacity 和形体都硬编码，物理准确性有限。
- 没有真实环境贴图，背景 glow 和颜色主要是程序近似。
