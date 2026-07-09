# Tissue

```yaml
id: XdBSzd
name: Tissue
author: iq
source_url: https://www.shadertoy.com/view/XdBSzd
local_folder: assets/love-top-1000/000257-XdBSzd-Tissue
render_sample: artifacts/render-samples/XdBSzd-Tissue.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像进入一条粉色生物组织隧道，周围是柔软、半透明、层层堆叠的肉粉色褶皱，中心是深色通道。它不是医学准确器官，而是利用纹理堆叠和圆柱变形制造的组织感空间。

## 代码理解

这是 2D 平面变形和层叠纹理实验。主函数先做 per-pixel 随机和 8 次时间/空间 supersampling，再把屏幕坐标 `q` 转成圆柱坐标 `r = vec2(length(q), angle)`，相当于把平面图案卷进一个管道。

每个样本内部有 `HSAMPLES=128` 层深度扫描：`uv.z` 表示层深，`uv.xy` 根据半径和深度变换后去采样纹理；当纹理高度小于当前层深时停止，相当于在纹理高度场里找表面。后面用相邻纹理差分估计 diffuse，并混合多次纹理颜色、深度衰减和中心雾化，得到柔软组织隧道。

## 重写简介

一个把二维纹理堆叠成组织隧道的 shader。它将屏幕坐标卷成圆柱，再沿深度扫描 128 层纹理高度场，结合时间/空间采样、纹理差分光照和粉色调色，形成穿行在柔软 tissue 管道中的画面。

## 可复用技巧

- 2D 纹理高度场可以通过多层扫描伪装成体积隧道。
- `length + atan` 的圆柱映射适合把平面纹理卷成管腔。
- 深度层 `uv.z` 可同时控制遮挡、颜色和雾化。
- 少量随机采样能减少层叠纹理的规则 banding。

## 局限

- 源码头部明确禁止再分发和 AI 训练；这里只能作为本地理解资料。
- 它是艺术化组织质感，不是解剖或医学模拟。
- 层扫描成本高，且依赖输入纹理质量。

## 二次复查记录

Tissue 是“纹理高度场切片 + 圆柱映射”的体积错觉样本。画面像组织切片或半透明纤维管，但源码并没有真正的体素数据，也不是医学材质模型；它用一张噪声/纹理在深度方向反复测试阈值，找到近似表面后再做颜色和明暗。教学时应放在 texture-driven volume illusion，而不是真实皮肤/组织渲染。

空间构造从屏幕坐标 `p` 开始，先加入随机抖动，再做 8 次时间/空间 supersampling。`q = p + dof*0.04*msa*...` 提供轻微景深散布；`r = vec2(length(q), 0.5+0.5*atan(q.y,q.x)/PI)` 把画面变成极坐标/圆柱坐标。之后 HSAMPLES=128 的循环让 `uv.z` 从浅到深增加，`uv.xy = off + vec2(0.2/(r.x*(1.0-0.6*uv.z)), r.y)` 相当于沿圆柱径向扫描纹理层。

关键判断是 `textureLod(iChannel0, uv.xy, 0.0).x < uv.z` 时停止。可以把它理解为“纹理值是局部高度/密度，扫描深度超过纹理阈值就碰到组织层”。着色阶段再次采样纹理，利用 x 方向差分得到 `dif`，再混合白色、红褐色和纹理色，并用 `col *= 1.0-1.3*uv.z` 与 `exp(-0.35/(0.0001+r.x))` 制造深度衰减和中心管状暗化。

这个 shader 很适合讲“用 2D 纹理伪装 3D 层状介质”的思路：坐标映射负责结构，阈值扫描负责厚度，颜色混合负责材质联想。但它的复用边界很严格：IQ 源码声明禁止托管、分发、改作、商业/非商业项目使用和 AI 训练，因此知识库只能记录学习分析、链接和未改动截图引用。

## 后续复查重点

- 教学书中和 Storm、Clouds 类体渲染对比：一个是纹理切片命中，一个是密度积分。
- 可补“2D texture height threshold -> pseudo volume surface”的图解。
- 前端标签建议补 texture-volume、cylindrical-mapping、restricted-iq-reference。

## 质量审计记录

审计结论：这篇是受限许可的纹理切片体积错觉案例。截图像粉色组织管道，但源码不是医学模型、不是真实体渲染，也没有体素数据；它把 2D 纹理高度阈值沿圆柱方向扫描成伪体积表面。

教学重点是“坐标映射 + 高度阈值扫描”：`length(q)` 和 `atan(q.y,q.x)` 把屏幕坐标卷成管腔，`HSAMPLES=128` 沿 `uv.z` 扫层，`textureLod(...).x < uv.z` 判定命中，后续纹理差分和粉色调色把命中层解释成柔软组织。这个案例适合和云雾密度积分对照，说明 texture-driven volume illusion 与真实 volume raymarch 的区别。

质量边界：IQ 源码声明禁止托管、分发、项目使用和 AI 训练，知识库只能记录学习分析、链接和未改动截图引用。教学书中应标 restricted，并把它放在 texture-media / cylindrical mapping / pseudo volume 小节。
