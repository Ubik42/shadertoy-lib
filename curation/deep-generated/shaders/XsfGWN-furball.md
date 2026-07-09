# furball

```yaml
id: XsfGWN
name: furball
author: simesgreen
source_url: https://www.shadertoy.com/view/XsfGWN
local_folder: assets/love-top-1000/000401-XsfGWN-furball
render_sample: artifacts/render-samples/XsfGWN-furball.png
deep_status: reviewed_visual_and_code_shell_volume_fur_kajiya_kay_quality
```

## 视觉判断

截图是黑背景中的彩色毛球，表面由密集细长毛发组成，毛发随球面方向向外延伸并轻微下垂。彩虹色来自纹理采样，不是单色皮毛。

## 代码理解

单 Image pass。先用球相交找到毛层入口，然后沿射线在球体体积内分层采样。`furDensity` 把三维位置转球面 UV，读取毛发纹理，用 `furThreshold` 决定哪里有毛，并按半径位置 `t` 让毛发沿长度衰减。

`furNormal` 对密度场做差分当作法线，`furShade` 使用 Kajiya-Kay 风格的发丝高光近似：基色来自第二张纹理，深度越靠外越亮，并叠加 specular。前向 alpha 合成让毛层逐步累积，透明度到 0.95 就提前停止。

## 重写简介

一个 raymarched 毛球。它把球体外壳当作体积毛层，沿视线分层采样由球面纹理控制的毛发密度，再用密度梯度估算法线、纹理上色和发丝高光合成出蓬松彩色毛发。

## 可复用技巧

- 毛发可以建模为壳层体积密度，而不是单根曲线。
- 球面 UV + density texture 能控制毛发分布和长度。
- 前向 alpha 合成适合半透明毛层/草丛/绒毛。

## 局限

- 毛发方向主要受球面和纹理控制，不是真实发丝动力学。
- 只适合近似球体毛发，泛化到任意模型需要 UV/法线支持。
- 依赖两张纹理输入。

## 二次复查记录

这篇适合放在“shell/volume hair 近似”的章节。它没有生成单根毛发曲线，而是把球体外侧当作一个半透明毛层，沿视线分层采样密度和颜色。对于实时 shader 来说，这是比几何发丝便宜得多的做法，也能解释草丛、绒毛、皮毛壳层的共同思路。

`furDensity(pos, uv)` 先把三维位置投到球面 UV，采样毛发密度纹理，再根据 `furThreshold` 和半径位置控制 alpha。越靠近毛尖，密度越弱；越靠近内层，毛发更实。这个径向衰减让毛球有蓬松边缘，而不是一层硬壳。

`furNormal()` 对 density field 做差分，把“密度变化最快的方向”当作法线；`furShade()` 再读取颜色纹理，叠加类似 Kajiya-Kay 的发丝高光和深度变化。主循环从球体相交入口开始，按 `furLayers` 分层前向 alpha 合成，并在透明度接近 0.95 时提前停止。

手册中应强调它的限制：这种方法适合球或有良好 UV/法线的模型，不适合动态梳理、碰撞或真实毛束阴影。复用到角色毛发前需要解决模型 UV、毛向、长度贴图和多光源阴影；但作为“毛发可以看成体积密度壳层”的入门样本很清楚。

## 质量审计记录

这篇应归到“shell/volume hair / Kajiya-Kay 风格毛发近似”。它不是透明玻璃或普通 SSS，而是把球外壳当作半透明毛层，用密度贴图和分层 alpha 合成做出毛发厚度。本地样张中彩色长毛、边缘蓬松和黑背景下的半透明层次都与源码一致。

源码先用 `intersectSphere()` 找到球体入口，再沿射线执行 `furLayers=64` 层采样。`furDensity()` 把 3D 点转球面 UV，读取 `iChannel0`，用 `furThreshold` 和径向位置 `t` 控制毛发存在与长度衰减；`furNormal()` 对密度场差分；`furShade()` 读取颜色纹理 `iChannel1`，叠加近似 Kajiya-Kay 的 diffuse/specular，并随毛层深度调整亮度。主循环用 premultiplied alpha 前向合成，并在 `c.a>0.95` 时提前退出。

它适合教学“毛发可以先看成有方向和长度的体积密度壳层”。源码只有 copyright 标识，没有标准开源许可证；复用到角色或任意模型时还需要 UV、毛向、长度贴图、阴影和动态梳理系统。
