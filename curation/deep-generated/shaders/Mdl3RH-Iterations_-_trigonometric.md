# Iterations - trigonometric

```yaml
id: Mdl3RH
name: Iterations - trigonometric
author: iq
source_url: https://www.shadertoy.com/view/Mdl3RH
local_folder: assets/love-top-1000/000129-Mdl3RH-Iterations_-_trigonometric
thumbnail: assets/love-top-1000/000129-Mdl3RH-Iterations_-_trigonometric/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_trigonometric_iterations_restricted_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是柔和的抽象流场：棕色、蓝灰和白色区域像被拉伸的液体薄膜，多个角落有旋涡状卷曲，局部出现层层等值线和发亮边缘。它不像噪声贴图，也不像 SDF 场景，而是点经过重复三角函数变换后留下的密度/能量痕迹。

原始描述提到 Pickover's popcorn formulas。这个 shader 正是 popcorn / iterative map 一类思路：对每个像素从初始点出发，重复执行一个非线性三角扰动，观察轨迹与原点的距离、方向和聚集程度，再把这些统计量转成颜色。

它适合放在“迭代映射与抽象流场”章节。它不是 fractal folding 的硬几何，而是连续迭代产生的软形变。

## 代码理解

源码带严格教育用途限制。核心函数很短：

```glsl
vec2 iterate(vec2 p, vec4 t)
{
    return p - 0.05*cos(t.xz + p.x*p.y + cos(t.yw + 1.5*pi*p.yx) + p.yx*p.yx);
}
```

输入点 `p` 被自身的乘积项、交换坐标 `p.yx`、时间相位 `t` 和嵌套 `cos` 扰动。它不像 Mandelbrot 那样有明确逃逸判定，而是每个像素固定迭代 100 次。

主函数中 `t` 是四维相位：

```glsl
vec4 t = time*vec4(1,-1,1,-1) + vec4(0,2,3,1);
```

正负速度和不同 offset 让 x/y 两个方向的扰动不同步。对每个像素，初始 `p` 缩放 1.5 后作为 `z`，随后循环：

```glsl
z = iterate(z,t);
d = dot(z-p,z-p);
s.x += 1.0/(0.1+d);
s.y += sin(atan(p.x-z.x,p.y-z.y));
s.z += exp(-0.2*d);
```

这三个累积量很关键：

- `s.x`：当迭代轨迹靠近初始点时贡献大，形成高亮密度。
- `s.y`：根据从初始点到当前迭代点的角度累积方向性。
- `s.z`：指数衰减的距离能量，用于调色相位。

循环结束后 `s /= 100`，再通过 cosine palette 生成基础颜色。`col *= 0.5 + 0.5*s.y` 给方向统计量调制亮度，`col *= s.x` 强调轨迹聚集区域，`0.94+0.06*sin(10.0*length(z))` 添加细微等值纹。

`dFdx(s.x)` 和 `dFdy(s.x)` 被当作高度场梯度，构造一个假法线：

```glsl
vec3 nor = normalize(vec3(dFdx(s.x), 0.02, dFdy(s.x)));
```

再用固定光方向轻微压暗/提亮，让 2D 统计场有柔软浮雕感。最后用 vignette 收住边缘。

## 重写简介

一个 Pickover popcorn 风格的三角迭代场 shader。它对每个像素从初始坐标出发，重复 100 次 `cos` 嵌套扰动，累积轨迹距离、方向和指数能量，再把这些统计量映射成颜色、亮度和伪法线浮雕。画面中的旋涡、软带和等值线不是噪声，而是非线性迭代路径的可视化。

在学习地图里，它适合作为“迭代不一定要逃逸，也可以累积轨迹统计”的案例。它连接了分形、流场、orbit trap 和抽象纹理。

## 教学拆解

建议按五步读：

1. 先读 `iterate`。理解点如何被自身坐标和三角函数扰动。
2. 再读 100 次循环。这里没有提前退出，每个像素都累积完整轨迹。
3. 再读 `s.x/s.y/s.z`。三种统计量分别表示靠近程度、方向和距离能量。
4. 再读颜色映射。cosine palette 和统计量乘法决定了软色带。
5. 最后读导数假法线。2D 密度场也能通过 `dFdx/dFdy` 获得浮雕光感。

练习时可以把迭代次数从 20 到 200 扫一遍，观察结构如何收敛；也可以只显示 `s.x`、`s.y`、`s.z` 单通道，理解每个统计量的作用。

## 可复用技巧

- 非线性迭代不一定要做 escape time，也可以累积轨迹统计。
- `p.yx`、`p.x*p.y` 和嵌套三角函数能产生丰富的二维流形变。
- 对统计场求屏幕导数可得到便宜的浮雕光照。
- 方向统计量可以作为颜色/亮度调制，避免只有距离密度的单调结果。

## 局限

- 作者源码声明严格教育用途限制，并明确禁止训练 AI 模型；复用必须遵守原说明。
- 100 次迭代每像素成本固定，移动端或大分辨率要谨慎。
- 参数较艺术化，缺乏直观物理意义，适合作为抽象迭代教材。

## 二次复查记录

这个条目应从“逃逸分形”旁边单独分出来讲，因为它不是 Mandelbrot 那种判断逃逸时间，也不是 KIFS 那种折叠空间求表面，而是把迭代轨迹当作统计对象。每个像素都从自己的初始点出发跑 100 步，然后统计轨迹是否回到附近、方向如何摆动、距离能量如何衰减。

它的学习价值在 `s.x/s.y/s.z` 三个量的分工。`s.x` 像 orbit trap 密度，负责亮区和聚集；`s.y` 给方向性，让软色带不只是单调距离云；`s.z` 提供色相相位，让不同轨迹状态有颜色层次。手册里应该鼓励读者单独输出三通道，这比直接看最终彩色图更容易理解“抽象流场”的构成。

独特亮点是用 `dFdx/dFdy(s.x)` 给二维统计场做假法线。它提醒读者：浮雕光感并不一定需要真实几何，只要有一个连续标量场，就能从屏幕导数得到局部坡度。这一点可以和后面的 height-field bump、后处理法线、距离场边缘增强放在一起讲。

## 质量审计记录

审计结论：这是 Pickover popcorn 风格的三角迭代统计场案例，应放在 geometry.space-repetition-folding / iterative maps and orbit statistics 节点。它不是 escape-time fractal，也不是 SDF 表面，而是每个像素固定迭代非线性三角映射并累积轨迹统计。

教学拆解应把 `iterate()` 和 `s.x/s.y/s.z` 分开讲：`iterate()` 用 `p.x*p.y`、坐标交换、嵌套 `cos` 和时间相位扰动点；循环 100 次后，`s.x` 累积轨迹回到初始点附近的密度，`s.y` 累积方向性，`s.z` 累积指数距离能量。最终用 cosine palette、方向亮度、密度乘法和 `dFdx/dFdy(s.x)` 假法线形成柔软流场与浮雕光感。它适合教“迭代可以统计轨迹，而不只是求逃逸”。

质量边界：源码教育用途限制明确，并包含禁止训练 AI 模型的说明；100 次固定迭代成本也不低。手册中应鼓励单独输出三通道统计量，避免只把它当迷幻纹理。
