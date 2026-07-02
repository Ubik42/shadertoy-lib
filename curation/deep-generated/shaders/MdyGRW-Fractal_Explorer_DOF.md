# Fractal Explorer DOF

```yaml
id: MdyGRW
name: Fractal Explorer DOF
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdyGRW
local_folder: assets/love-top-1000/000179-MdyGRW-Fractal_Explorer_DOF
render_sample: artifacts/render-samples/MdyGRW-Fractal_Explorer_DOF.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个复杂的有机分形洞穴/外星地形，画面中心清晰、远近有明显景深模糊。材质有紫、棕、蓝绿混合的纹理，边缘有 barrel distortion、fog 和高对比后期，整体像可飞行浏览的 Mandelbox/box-folding fractal explorer。

## 代码理解

四部分：Common 定义分形距离函数 `Map`；Buffer A 保存相机状态；Buffer B 渲染带深度的主画面；Image 根据深度做 DOF。

`Map` 对点做 8 次 box-fold/clamp 迭代，累计 scale 后返回一个管状/有机结构距离。Buffer A 用第 0 行几个 texel 存相机位置、旋转、鼠标基准、速度和上一帧时间；WASD/方向键移动，鼠标拖拽旋转，Shift/Space 加速，并用 `Map(camPos)` 防止穿进分形。Buffer B 读取相机状态，做 barrel distortion 后 sphere trace；`Scene` 最多 180 步，命中后用 `GetNormal`、`Shadow`、`Colour`/`TexCube`、`DoLighting`、fog 和 `PostEffects` 渲染，并把命中距离写进 alpha。Image pass 读取 alpha 作为 `zed`，用 golden-angle 旋转采样 40 次，根据深度差决定取邻域颜色还是 central color，形成景深。

## 重写简介

一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 Buffer B，最后用深度 alpha 做 40 sample DOF 后处理，得到可飞行探索的有机分形场景。

## 可复用技巧

- 相机状态 texel 化后，Shadertoy 也能做连续 WASD 飞行和碰撞。
- 主渲染 pass 把线性/伪线性深度写 alpha，后续 DOF 就不需要重新 march。
- DOF 采样用 golden-angle spiral，可在固定样本数下减少方向性条纹。
- 复杂分形 explorer 文档应拆成 Map、camera buffer、main render、post pass 四层。

## 局限

- Buffer A 依赖 keyboard 输入，本地静态截图只能覆盖默认相机状态。
- 分形距离估计不是严格几何，碰撞和法线都只是视觉近似。
- 40 次 DOF 采样加 180 步 raymarch 成本较高，低端环境容易掉帧。
