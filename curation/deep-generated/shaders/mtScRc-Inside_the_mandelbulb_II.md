# Inside the mandelbulb II

```yaml
id: mtScRc
name: Inside the mandelbulb II
author: mrange
source_url: https://www.shadertoy.com/view/mtScRc
local_folder: assets/love-top-1000/000330-mtScRc-Inside_the_mandelbulb_II
render_sample: artifacts/render-samples/mtScRc-Inside_the_mandelbulb_II.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个半透明的玻璃/胶质分形体，蓝色外壳和橙色高光互相穿透，内部有像 Mandelbulb 切面一样的孔洞和扭曲反射。它比普通“外部看分形雕塑”更像在分形壳层附近观察折射、反射和焦散感。

## 代码理解

Buffer A 负责真正渲染，Image pass 只做 FXAA。`mandelBulb` 是 power=8 的 Mandelbulb distance estimator，循环中把 3D 点转成球坐标，做幂变换后加回原点，同时累计导数 `dr`，最后返回 `0.5 * log(r) * r / dr`。`df` 把世界点乘上随时间旋转的矩阵，给分形整体做动画。

`rayMarch` 根据当前是在内侧还是外侧选择 `dfactor`，允许在分形内外边界间追踪。`render` 最多做 5 次 bounce：命中后计算法线、Fresnel、漫反射、反射方向、背景色和材质吸收，把玻璃状的内部反射/透射层层累积。Image pass 的 `fxaa` 读取 Buffer A，用 XorDev 风格 FXAA 平滑 Mandelbulb 边缘，正好对应作者说明里“修 aliasing”的目的。

## 重写简介

一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pass 再对结果做 FXAA，减少分形边缘锯齿。

## 可复用技巧

- Mandelbulb 的距离估计需要同步维护导数 `dr`，否则 raymarch 不稳定。
- 用 `dfactor` 切换内/外表面追踪，可以做出“在壳体内部穿行”的玻璃效果。
- 多 bounce 不必路径追踪完整物理，也能通过 Fresnel 和环境反射制造透明分形质感。
- 后处理 FXAA 对高频分形边缘很实用，可作为多 pass 抗锯齿模板。

## 局限

- 作者描述为 CC0，适合复用；但代码本身也引用了外部 FXAA 和 Mandelbulb 实现，应保留来源说明。
- 视觉成立依赖“幸运 bug”式材质和参数组合，不是严格物理玻璃。
- 默认 `LOOPS` 很低，细节和稳定性之间做了明显取舍。

