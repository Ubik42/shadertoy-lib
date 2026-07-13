# filtered checker (box, 2D)

```yaml
id: XlcSz2
name: filtered checker (box, 2D)
author: iq
source_url: https://www.shadertoy.com/view/XlcSz2
local_folder: assets/love-top-1000/000119-XlcSz2-filtered_checker_box_2D_
thumbnail: assets/love-top-1000/000119-XlcSz2-filtered_checker_box_2D_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_analytic_checker_filtering_deep
```

## 简介

一个程序棋盘格解析滤波教学 shader。它在 ray traced 3D 场景中计算当前像素的 UV footprint，再用 checker 函数的 box-filter 积分近似返回平均黑白值，从而减少远处和斜视角棋盘格的摩尔纹。画面用竖直分割线对比未滤波点采样和解析滤波结果。

在学习地图里，它是“程序纹理也需要 mipmap 思维”的案例。没有贴图不等于没有采样问题，pattern 函数必须知道当前像素覆盖范围。

## 视觉理解

缩略图是一个带棋盘格纹理的 3D 场景：地面和球体上都有高频黑白格。画面中间有一条竖直分割线，左侧和右侧对比不同 checker 采样方式。未经滤波的一侧在远处和斜视角上产生明显摩尔纹、闪烁和密集噪点；滤波一侧更平滑。

这个 shader 的主题是 procedural texture filtering。程序棋盘格不是贴图，所以不能直接靠硬件 mipmap 解决 aliasing。它必须根据当前像素覆盖的 UV footprint，解析地计算这个像素里黑白格子的平均值。

它适合放在“程序纹理抗锯齿与 ray differentials”章节。学习价值非常高：很多 procedural pattern 初看很锐利，但一旦缩小、远离、斜视，就会严重闪烁；正确做法是让程序图案自己支持过滤。

源码为 MIT License，无外部纹理输入。

## 代码理解与教学拆解

### 当前代码阅读

未滤波版本非常简单：

```glsl
float checkersTexture(vec2 p)
{
    vec2 q = floor(p);
    return mod(q.x+q.y, 2.0);
}
```

它直接按整数格子做 xor，结果只有 0 或 1。问题是当一个像素覆盖多个棋盘格时，这个函数仍然只采一个点，必然 alias。

滤波版本 `checkersTextureGradBox` 接受 UV 和两个导数：

```glsl
float checkersTextureGradBox(vec2 p, vec2 ddx, vec2 ddy)
{
    vec2 w = max(abs(ddx), abs(ddy)) + 0.01;
    vec2 i = 2.0*(abs(fract((p-0.5*w)/2.0)-0.5)
                - abs(fract((p+0.5*w)/2.0)-0.5))/w;
    return 0.5 - 0.5*i.x*i.y;
}
```

`w` 是当前像素在 UV 空间里的 footprint 近似宽度。后面的公式可以理解为对周期 checker 函数做 box filter 积分，得到当前像素覆盖区域内黑白格的平均值。`w` 越大，结果越接近 0.5；`w` 越小，结果越接近锐利 checker。

这个 shader 没有只依赖 `dFdx(uv)`，而是演示了 ray tracing 场景里的 ray differentials。主函数先计算当前像素、右侧像素、上方像素对应的相机射线：

```glsl
calcRayForPixel(fragCoord, ro, rd);
calcRayForPixel(fragCoord+vec2(1,0), ddx_ro, ddx_rd);
calcRayForPixel(fragCoord+vec2(0,1), ddy_ro, ddy_rd);
```

命中表面后，把相邻像素的射线与当前命中点切平面相交，得到 `ddx_pos` 和 `ddy_pos`。再通过同一个 `texCoords` 函数把这些位置转成 UV 差分：

```glsl
vec2 uv = texCoords(pos, mid);
vec2 ddx_uv = texCoords(ddx_pos, mid) - uv;
vec2 ddy_uv = texCoords(ddy_pos, mid) - uv;
```

这一步很重要：在 ray traced / raymarched 表面上，纹理 footprint 不是简单屏幕坐标导数，尤其是球面、斜面和远距离地面。显式 ray differentials 能更准确地估算当前像素覆盖多少 UV。

场景本身由解析球和地面组成。`intersect` 做 ray-sphere/ray-plane 求交，`texCoords` 对地面使用 xz，对球使用经纬坐标，`doLighting` 加上软阴影、环境遮蔽和基础光照。鼠标控制分割线位置，分割线左侧用未滤波 checker，右侧用解析滤波 checker。

### 教学拆解

建议按六步读：

1. 先读 `checkersTexture`。它是会 alias 的点采样版本。
2. 再读 `checkersTextureGradBox`。重点理解 `w` 是像素 footprint。
3. 再读 `calcRayForPixel` 的三次调用。它为 ray differentials 做准备。
4. 再读切平面相交。相邻像素射线被投到当前表面上，得到位置差分。
5. 再读 `texCoords`。不同物体的 UV 映射会改变 footprint。
6. 最后读分割线逻辑。左边未滤波，右边滤波，差异一目了然。

练习时可以把 `w` 乘以 0.5 或 2.0，观察过锐和过糊；也可以直接改用 `dFdx(uv)` 分支，对比 GPU 导数和显式 ray differentials 的差异。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：相机射线与解析几何求交、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个程序棋盘格解析滤波教学 shader。它在 ray traced 3D 场景中计算当前像素的 UV footprint，再用 checker 函数的 box-filter 积分近似返回平均黑白值，从而减少远处和斜视角棋盘格的摩尔纹。画面用竖直分割线对比未滤波点采样和解析滤波结果。

在学习地图里，它是“程序纹理也需要 mipmap 思维”的案例。没有贴图不等于没有采样问题，pattern 函数必须知道当前像素覆盖范围。

学习要点：
- 程序 checker、stripes、grid 等高频 pattern 都需要解析过滤。
- Ray traced 表面可以通过相邻像素射线和切平面估算 UV footprint。
- 当 footprint 很大时，checker 平均值应趋向 0.5，而不是继续黑白跳变。
- 用屏幕分割线对比滤波前后，是展示抗锯齿算法的有效方式。

练习方向：
- 先实现点采样 `checkersTexture`，把球面和地面的远处摩尔纹作为失败基线保留下来；没有这个基线，解析过滤的价值不明显。
- 为当前像素、右侧像素、上方像素分别构造相机射线，并把相邻射线投到当前命中点的切平面上；这一步是在 ray traced 场景里手动估算 ray differentials。
- 通过同一个 `texCoords` 把三处表面位置转成 UV，得到 `ddx_uv` 和 `ddy_uv` 的 footprint；调试时把 footprint 长度显示成热力图，斜视角和远处应该明显变大。
- 实现 `checkersTextureGradBox`，调试 `w=max(abs(ddx),abs(ddy))`，确认 footprint 很小时保持黑白格，footprint 很大时结果趋近 0.5 灰。
- 用竖直分割线比较未滤波、解析 box filter、直接 `dFdx/dFdy` 三种版本，记录斜视角、球面 seam 和屏幕边缘的差异。
- 扩展到 stripes、grid、brick pattern，验证“程序纹理也需要 footprint”不是 checker 特例；每个高频 pattern 都应该考虑解析过滤。
- 写一张和贴图 mipmap 的类比表：贴图用 mip/filter 解决采样，程序图案需要导数、footprint 或解析积分解决采样。
- 保留 MIT 信息，并把它放在程序纹理工程质量章节；它不是棋盘造型案例，而是高频 pattern 采样理论案例。

## 其他信息

### 可复用技巧

- 程序 checker、stripes、grid 等高频 pattern 都需要解析过滤。
- Ray traced 表面可以通过相邻像素射线和切平面估算 UV footprint。
- 当 footprint 很大时，checker 平均值应趋向 0.5，而不是继续黑白跳变。
- 用屏幕分割线对比滤波前后，是展示抗锯齿算法的有效方式。
- 程序纹理函数最好设计成接收导数或 footprint 参数。

### 局限

- 这是 box filter 近似，不是任意形状 footprint 的精确积分。
- 经纬球面 UV 在极区和 seam 仍有映射问题，滤波不能解决所有畸变。
- 只演示 checker，一般 procedural noise/图案需要各自推导滤波方式。
- 源码为 MIT License，但描述提到参考 GPU Gems，复用文档时应保留来源说明。

### 二次复查记录

这个条目应放在“程序纹理过滤”章节的关键位置。它不是在讲 checker 怎么画，而是在讲 shader 里最容易被忽视的采样问题：程序图案没有硬件 mipmap，远处和斜视角如果仍然点采样，就一定会 alias。教学书里应把它作为程序纹理进入工程质量的第一课。

最重要的是 ray differentials 的构造。代码并不只依赖当前像素的 `dFdx/dFdy`，而是为当前像素、右侧像素和上方像素分别构造相机射线，再把相邻射线投到当前命中点的切平面上，得到表面位置差分和 UV footprint。这个步骤直接展示 ray traced 表面如何估算“一个像素覆盖多少纹理空间”。

`checkersTextureGradBox` 的教学价值在于它把 footprint 变成解析 box filter。`w` 越大，结果越接近 0.5，说明一个像素里黑白格平均掉了；`w` 越小，才保留锐利棋盘格。后续讲 grid、stripes、procedural brick、toon hatch 时都可以引用它：程序纹理函数最好从一开始就设计导数/footprint 入口。

### 质量审计记录

- 分类确认：应放在基础程序纹理/抗锯齿过滤章节。它不是 checker 造型案例，而是程序图案解析过滤与 ray differentials 教程。
- 技术可信度：已有分析准确说明 point sampled checker 的 aliasing、box filter footprint、相邻像素 ray、切平面投影和 UV 差分。源码 MIT 信息应保留。
- 学习价值：适合作为程序纹理工程质量第一课。读者能理解没有贴图 mipmap 时，pattern 函数本身必须接收导数或 footprint。
- 对照关系：可与线条抗锯齿、filterable stripe、ray differential 条纹球、pixel art 低分辨率渲染对照；本例负责高频程序纹理采样理论。
