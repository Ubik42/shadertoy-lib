# Kirby Jump

```yaml
id: lt2fD3
name: Kirby Jump
author: fizzer
source_url: https://www.shadertoy.com/view/lt2fD3
local_folder: assets/love-top-1000/000238-lt2fD3-Kirby_Jump
render_sample: artifacts/render-samples/lt2fD3-Kirby_Jump.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉色背景中的 Kirby 跳跃姿态：圆身体、大眼睛、红鞋、星星背景和柔和地面阴影都很完整。风格是可爱的 3D SDF 角色静帧。

## 代码理解

`sceneDist` 用基本 SDF 拼角色：`shoesDist` 处理两只红鞋，主体是球，左右手臂是拉伸椭球，嘴巴通过 `smax` 从身体里裁掉一块，舌头再用小球/椭球加回。`smin` 让身体、手臂和舌头连接柔和，`smax` 用于切割嘴部。

主渲染做 80 步 raymarch，命中后用 `sceneNorm` 求法线，向灯光方向追 shadow ray，并计算 ambient occlusion。材质通过命中位置和 `shoesDist` 判断皮肤、鞋、嘴、舌头和地面；背景用粉色渐变与 `starShape` 画出星星，地面有柔和阴影和反弹绿光。

## 重写简介

一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。

## 可复用技巧

- 卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。
- 嘴巴这类凹形细节适合用 smooth max 从主体中裁切。
- `shoesDist` 既可参与几何，也可在着色阶段作为材质 mask。
- 背景星星和地面软阴影能显著提升角色完成度。

## 局限

- Kirby 是 Nintendo 既有角色，本地理解可以，公开复用需注意 IP。
- 作者说明“只为这张构图和光照建模”，模型不具备通用动画骨架。
- 未在源码中看到明确许可声明。
