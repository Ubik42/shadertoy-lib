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

## 二次复查记录

这条应归入“坐标变换制造视觉错觉”的节点。它的几何本身并不复杂，`scene` 先读取 `gl_FragCoord.x` 判断左右半屏，生成 `flip`，然后把时间和 yz 旋转方向都乘上这个符号。也就是说，左右两边看到的是同一构型的反向时间/反向朝向版本，错觉来自 split-screen 中连续结构的运动方向冲突。

局部几何通过柱坐标建立：`a.x=length(p.xz)` 代表环半径，`a.y=p.y` 代表截面高度，`a.z=atan(p.x,p.z)` 代表角度；角度再用 `fract(angle/tau*8 + time)-.5` 切成 8 个重复段。最后用圆角盒和二维圆角矩形的最小值拼出分段环体。因为相机固定且构图受控，观众会把这些段读成一个不可能闭合的环。

教学价值在于它用很少代码说明“视觉悖论可以由坐标域和视角控制产生”，不需要复杂拓扑模型。它适合和 Moebius、Poincare、Escher 类条目放在一起，但层级更入门：先学柱坐标重复和屏幕 split，再学真正拓扑坐标。局限是自由相机或不同投影会削弱错觉，它不是可任意观察的真实结构。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WslyzX-Impossible_Ring.md`
- Local folder: `assets/love-top-1000/000143-WslyzX-Impossible_Ring`
- Thumbnail: `assets/love-top-1000/000143-WslyzX-Impossible_Ring/thumbnail.jpg`

## 质量审计记录

审计结论：这是用柱坐标重复和左右半屏反向时间制造视觉悖论的极简 raymarch 案例，源码没有明确统一许可证。它应放在“坐标变换与视觉错觉”小节，而不是复杂拓扑几何。

教学拆解应从 `scene` 的 `flip` 开始：左右半屏根据 `gl_FragCoord.x` 得到相反符号，时间和旋转方向随之反转；随后空间被转成柱坐标，角度按 8 段重复，圆角盒/圆角矩形构成分段环体。固定相机与 split-screen 运动共同让观众读出“不可能闭合”的环。

质量边界：自由相机或不同投影会削弱错觉；无阴影、材质系统和完整场景。手册中应把它作为柱坐标重复与屏幕分区控制的短案例。
