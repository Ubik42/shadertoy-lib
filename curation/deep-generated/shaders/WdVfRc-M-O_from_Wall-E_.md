# M-O (from Wall-E)

```yaml
id: WdVfRc
name: M-O (from Wall-E)
author: dean_the_coder
source_url: https://www.shadertoy.com/view/WdVfRc
local_folder: assets/love-top-1000/000161-WdVfRc-M-O_from_Wall-E_
render_sample: artifacts/render-samples/WdVfRc-M-O_from_Wall-E_.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是 Wall-E 中 M-O 机器人的致敬建模。机器人在灰白走廊地面上清洁，白色机身、红色顶灯、刷头和地面反射都能辨认，画面带强透视和柔和阴影。

## 代码理解

单 Image pass，无外部纹理，注释说明经过 GLSL Shader Shrinker 处理，并启用默认 AA。

`map(p)` 用 SDF 组合场景。地面是 `length(p.y)`，墙面用两个平面约束，墙灯是随 z 方向 `mod(p.z-time*8.,40.)` 重复的长盒，并把距离累积到全局 glow `g`。机器人主体由球、圆角盒、taper arm、圆柱刷头、伸缩臂、头部盒体和顶部灯构成。

动画主要由 `time` 和 `arms` 驱动。地面清洁轨迹 `trk(z)=sin(z*.2-time)` 会影响机器人位置、头部轻微转动和地板脏迹。手臂用 `sdArm` 和旋转矩阵摆动，刷头圆柱半径叠加高频 sin 变化。

材质函数 `mat` 按 hit id 返回地面、黑色部件、白色机身、墙灯、红灯和面部颜色。地面会用 `flrN` 添加程序化法线，并在局部绘制一条清洁/污渍轨迹；面部用 uv 和 step 画黄色眼光。

光照包含主光、反向 bounce light、软阴影、快速 AO 和高光。若命中地面，代码还会做一次反射 raymarch，把机器人弱混到地面反射里。主函数 2x2 AA 后做 gamma 和 vignette。

## 重写简介

一个无贴图 SDF 角色场景。它用圆角盒、球、圆柱和 taper 形状拼出 M-O 机器人，再通过地面程序纹理、墙灯 glow、阴影、AO 和一次反射完成 Pixar 风格的小场景。

## 可复用技巧

- 角色类 SDF 可以用材质 id 和局部 uv 同时服务建模与细节绘制。
- 简单地面反射可在命中地面后再 march 一次反射 ray，低成本增强空间感。
- 重复墙灯的距离可以累积到全局 glow，为走廊提供不参与真实光照的氛围光。

## 局限

- 代码经过 shrink，变量紧凑，可读性比原始工程式写法低。
- 授权为 CC BY-NC-SA，复用时需要注意非商业和相同方式共享限制。

## 二次复查记录

这条应放进“SDF 角色小场景：形体分件、材质 id 与反射地面”章节。`map` 把场景分成走廊、墙灯和 M-O 机器人三层：环境由平面/墙面和沿 z 重复的灯条构成，机器人由圆角盒、球、圆柱刷头、taper arm、头部盒体和顶灯组合，命中信息携带材质 id 与局部 uv。

动画不是骨骼系统，而是围绕 `trk(z)=sin(z*.2-time)` 的程序化同步。清洁轨迹影响机器人位置、头部摆动、地板污渍和手臂/刷头节奏；`sdArm` 与局部旋转完成机械臂摆动。这样角色、地面痕迹和运动路径来自同一个信号，画面会比单独平移动画更一致。

渲染层的亮点是“小场景闭环”：`mat` 给白色机身、黑色部件、红灯、面部和地面分配材质，`flrN` 给地面脏迹/清洁线添加法线，墙灯距离累积到全局 glow，命中地面后再走一次反射 raymarch，把机器人弱反射到地板上。手册中应强调它是无贴图角色场景的完整拼装案例。

## 后续复查重点

- 标签建议：SDF character、robot model、material id、floor reflection、procedural track、CC BY-NC-SA。
- 手册中建议拆出 `map -> material id -> mat/shading -> reflection march` 的角色场景管线。
- 可提示代码经过 shrink，学习时优先看结构和函数职责，不要模仿变量命名。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 Wall-E/M-O 致敬 SDF 小场景，源码经 GLSL Shader Shrinker 处理。它适合讲角色式 SDF 场景拼装和材质 id 管线，不适合当作可复用 IP 资产。

教学拆解应按 `map -> Hit(id, uv) -> mat -> lights -> reflection` 讲：`map` 用基础 primitive 拼出走廊、灯条和机器人；`trk(z)` 同步角色位置、清洁轨迹、头部与手臂运动；`mat` 用 id 与局部 uv 画白色机身、黑色刷头、红灯、面部和地板痕迹；地面命中后再做一次反射 march。

质量边界：这是 Pixar/Wall-E 角色致敬，复用时需要保留授权与 IP 语境；变量命名被 shrink 压缩。手册中应强调结构学习价值，而不是鼓励直接二次商业使用角色外观。
