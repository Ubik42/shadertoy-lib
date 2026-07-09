# Waterworld

```yaml
id: lsBSWm
name: Waterworld
author: frankenburgh
source_url: https://www.shadertoy.com/view/lsBSWm
local_folder: assets/love-top-1000/000166-lsBSWm-Waterworld
render_sample: artifacts/render-samples/lsBSWm-Waterworld.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是海面、岩石和远景地形组成的水世界。近处水面有波纹、泡沫和亮点，远处地形被空气透视压低对比度，整体是经典 heightmap terrain + water shading。

## 代码理解

单 Image pass，使用多张噪声/纹理输入。`height_map` 先用自写噪声和纹理 octave 生成地形高度，再用 `FLAT_LEVEL=0.525` 控制海岸附近的平整和抬升。`terrain_map` 给岩石/砂岩提供颜色纹理。

水面由 `water_map` 生成：大尺度交叉波形负责主要起伏，9 octave 小波叠加细碎波纹，并带有时间平移。`nautic` 生成泡沫和水面噪声，`particles` 增加闪光点。`test_shadow` 沿光线方向多次查询 `height_map`，用于地形软阴影；`CalcTerrain` 估算法线并输出阴影、坡度等地形数据。

主渲染里鼠标 x 控制 `WATER_LEVEL`，鼠标 y 控制水体清澈度和深水衰减。若地形高于水位就渲染陆地；否则用水面法线扰动 uv，采样水下地形，再混合浅水色、深水色、specular、泡沫、粒子和海岸 fade。

## 重写简介

一个完整的程序化海岸地形 shader。它把 heightmap 地形、水面多尺度波、浅深水混合、泡沫粒子和地形阴影组合成可交互水世界。

## 可复用技巧

- 水下地形可以用水面法线扰动采样坐标，再按深度混合浅水和深水色。
- 海岸泡沫适合由水位和地形高度差驱动，而不是只贴在固定 uv。
- 鼠标参数映射到水位和清澈度，是调试水体 shader 的实用入口。

## 局限

- 水面不是严格反射/折射物理模型，重点是视觉近似。
- 地形和水体逻辑都在单 pass 中，继续扩展到天气、浪花或船只交互时会比较拥挤。

## 二次复查记录

这条应放进“高度图地形、水陆边界与浅水材质”章节。它不是三维相机穿行的海洋，而是把一张平面 heightmap 做成水世界：`height_map` 用噪声和纹理 octave 生成岛屿地形，`FLAT_LEVEL` 对海岸高度做重新映射，让低处更平、岸线过渡更可控。

水体部分的关键是把水位、地形高度和波面扰动统一起来。`water_map` 负责多尺度波纹，主函数用水面法线差分扰动采样位置，再根据水深、海岸 fade、`nautic` 泡沫和 `particles` 亮点混合浅水色、深水色和高光。`test_shadow` 同时服务地形和水面，让水陆不只是颜色分层，而是共享一套高度场遮蔽关系。

教学上可把它拆成“地形高度生成、海岸重映射、水面法线、浅深水混合、泡沫/粒子点缀”五步。它的亮点是完整而清楚的水陆耦合；局限是光学折射、反射和体积水都只是美术近似，不能按物理水体案例来讲。

## 后续复查重点

- 标签建议：heightmap terrain、water level、coast fade、foam、shallow/deep water、height shadow。
- 手册中建议和纯海面 raymarch 区分：本条核心是平面地形上的水位合成。
- 可补一张流程图说明 `height_map` 与 `water_map` 如何共同决定最终像素。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 heightmap 水世界案例，重点是地形高度、水位、浅深水混合、泡沫和阴影的耦合。它比纯海面 shader 更适合讲“水陆边界”和“地形下的水体材质”。

教学拆解应分成五层：`height_map` 生成地形并用 `FLAT_LEVEL` 控制岸线，`water_map` 生成多尺度波，水面法线扰动水下采样坐标，水深/海岸 fade 决定浅水与深水颜色，`nautic` 与 `particles` 加入泡沫和亮点。`test_shadow` 让地形遮蔽关系也影响水体，是这条 shader 真实感的重要来源。

质量边界：反射、折射和体积水都属于视觉近似；鼠标会改变水位和清澈度，样张需要记录交互参数。索引中应把它和开放海面、raymarched wave 区分开，避免学习路径混淆。
