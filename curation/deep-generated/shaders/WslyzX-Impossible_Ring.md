# Impossible Ring

```yaml
id: WslyzX
name: Impossible Ring
author: yx
source_url: https://www.shadertoy.com/view/WslyzX
local_folder: assets/love-top-1000/000143-WslyzX-Impossible_Ring
thumbnail: assets/love-top-1000/000143-WslyzX-Impossible_Ring/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_impossible_ring_raymarch
draft_source: curation/generated/shaders/WslyzX-Impossible_Ring.md
```

## 视觉判断

缩略图是紫色圆环结构，像被切成若干段的 Escher 式不可能环。画面左右两半的运动方向相反，形成“同一个环在视觉上不可能闭合”的错觉。

视觉重点是极简 SDF、柱坐标重复和左右屏幕 flip。它适合归入“impossible geometry”“raymarch doodle”“视觉错觉结构”参考。

## 代码理解

单 Image pass，无外部输入。`scene(p)` 先根据 `gl_FragCoord.x` 判断当前像素在屏幕左半还是右半，得到 `flip`，并让时间方向也随 `flip` 反转。随后把点绕 yz 平面旋转 45 度，再转成近似柱坐标：`a.x=length(p.xz)`、`a.y=p.y`、`a.z=atan(p.x,p.z)`。

`a.z` 被映射到 8 个重复段，`a.x` 向半径 1 附近偏移，`a.xy=abs(a.xy)-.25` 折叠出截面。距离场取圆角盒 `sdBox(a, vec3(.2,.2,.4), r)` 和二维圆角矩形 `sdRect(a.xy, vec2(.15), r)` 的最小值，形成分段环体。

`trace` 是基础 sphere tracing，最多 100 步；命中后做有限差分法线、简单 fake AO、wrap diffuse 和高光。未命中则输出紫色到白色的径向背景。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个极简不可能环 raymarch shader。它把空间转成柱坐标后按角度重复 8 段，再用屏幕左右半边反向旋转制造视觉错觉，最终用基础 SDF 光照渲染成紫色分段环。

## 可复用技巧

- 柱坐标的角度分段 `fract(angle/tau*N + time)` 很适合做环形重复结构。
- 直接读取 `gl_FragCoord.x` 可以做左右屏幕差异化效果，适合视觉错觉和 split-screen demo。
- 圆角盒和圆角矩形取最小值，可以用很少代码得到带厚度的机械段。
- 极简 fake AO 可以通过沿法线外推再采样 `scene(h+n*A)` 得到。

## 局限

- 几何错觉强依赖固定正交相机，换自由相机会暴露结构本身。
- 没有阴影、材质系统或多 pass，适合学习构型，不适合作为完整场景模板。
- 源码中未看到明确授权，复用前需要回查页面和作者信息；页面描述提到受 Matt Taylor 作品启发。

## 后续复查重点

- 记录左右 `flip` 反转对错觉的贡献。
- 对比不同分段数量和截面尺寸，整理成“环形重复构型”参数笔记。
- 本地动态预览确认运动方向和缩略图一致。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WslyzX-Impossible_Ring.md`
- Local folder: `assets/love-top-1000/000143-WslyzX-Impossible_Ring`
- Thumbnail: `assets/love-top-1000/000143-WslyzX-Impossible_Ring/thumbnail.jpg`
