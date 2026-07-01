# Tribute - Journey!

```yaml
id: ldlcRf
name: Tribute - Journey!
author: Shakemayster
source_url: https://www.shadertoy.com/view/ldlcRf
local_folder: assets/love-top-1000/000773-ldlcRf-Tribute_-_Journey_
render_sample: artifacts/render-samples/ldlcRf-Tribute_-_Journey_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是明显致敬游戏 Journey 的沙漠场景：披风旅人站在金色沙丘前，远处有尖塔/山，天空有云和飞行布片/风筝。画面由暖橙色、强逆光和沙面高光构成，风格化程度很高。

## 代码理解

单 Image pass，但代码巨大。它不是简单地形，而是由许多 SDF 子模块组合成完整场景：

- `sdCharacter`、`sdMainCloak`、`sdScarf`、`sdHead` 等构造旅人。
- `sdTerrain`、`sdLargeWaves`、`sdSmallWaves` 构造沙丘。
- `sdClouds`、`sdCloud` 构造前后云层。
- `sdFlyingHelpers` 构造飞行风筝。
- `sdBigMountain` 和 tomb 相关函数构造远景地标。
- 材质 ID 系统控制地形、云、角色、披风、风筝等着色。

它是完整场景级 shader，比一般 SDF demo 更接近“程序化短片镜头”。

## 重写简介

一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。

## 可复用技巧

- 复杂场景要建立材质 ID，而不是只返回距离。
- 角色、地形、云、道具分模块写，最后在 `map` 统一组合。
- 风格化场景可以用 rim light、雾、bloom 和固定色彩方案撑起氛围。

## 局限

- 代码规模大，局部参数多，难以自动复用。
- 有音乐和纹理输入，也有明确游戏致敬元素，后续数据用途要保守标注。

