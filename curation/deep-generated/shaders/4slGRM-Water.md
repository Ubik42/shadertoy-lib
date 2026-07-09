# Water

```yaml
id: 4slGRM
name: Water
author: bitek
source_url: https://www.shadertoy.com/view/4slGRM
local_folder: assets/love-top-1000/000121-4slGRM-Water
thumbnail: assets/love-top-1000/000121-4slGRM-Water/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cosine_refraction_texture_water_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面看起来像一层透明水膜覆盖在石板或纹理地面上：底部纹理被周期波纹扭曲，局部出现强烈白色高光，像浅水在阳光下形成的流动折射。它不是海面，也不是三维水体；它更接近“屏幕空间水波折射 filter”。

这个 shader 的独特亮点是结构非常短，但把水面几个关键观感都做出来了：波面高度来自多方向 cosine 波叠加，局部法线来自对高度函数做有限差分，纹理坐标按这个法线偏移形成折射，最后用梯度强度制造高光闪烁。它适合作为初学者理解“水波不是一定要 raymarch，2D 位移贴图也能成立”的案例。

它依赖 `iChannel0` 外部纹理，缩略图里的石板/地面材质就是被折射采样的底图。

## 代码理解

核心函数是 `col(vec2 coord, float time)`。它不是颜色函数，而是一个程序高度场或波形场。函数在 `steps=8` 个方向上叠加 cosine：

```glsl
float delta_theta = 2.0 * PI / float(angle);
for (int i = 0; i < steps; i++)
{
  theta = delta_theta * float(i);
  adjc.x += cos(theta) * time * speed + time * speed_x;
  adjc.y -= sin(theta) * time * speed - time * speed_y;
  col = col + cos((adjc.x * cos(theta) - adjc.y * sin(theta)) * frequency) * intensity;
}
return cos(col);
```

`angle=7` 是质数，`steps=8`，两者不完全整除，所以波向不会显得过于规整。`speed/speed_x/speed_y` 给每个方向加入时间位移，形成水波流动。

主函数先在当前点取一次高度：

```glsl
float cc1 = col(c1, time);
```

然后在 x 和 y 方向取相邻点，对高度差做有限差分：

```glsl
c2.x += iResolution.x / delta;
float dx = emboss * (cc1 - col(c2, time)) / delta;

c2.x = p.x;
c2.y += iResolution.y / delta;
float dy = emboss * (cc1 - col(c2, time)) / delta;
```

这里 `dx/dy` 可以理解为水面高度场的屏幕空间梯度。它不是真正的三维 normal，但足够指导底图折射。随后纹理坐标被偏移并翻转 y：

```glsl
c1.x += dx * 2.;
c1.y = -(c1.y + dy * 2.);
```

最后采样底图：

```glsl
vec4 col = texture(iChannel0, c1) * alpha;
```

`alpha` 负责高光。它先用 `1. + dot(dx, dy) * gain` 放大梯度关联，再在 `dx/dy` 同时超过阈值时做指数增强：

```glsl
if (ddx > 0. && ddy > 0.)
    alpha = pow(alpha, ddx * ddy * reflectionIntensity);
```

这个公式不物理，但非常直接：当波面局部变化足够强，就把底图乘亮，得到水面闪烁亮斑。

## 重写简介

一个 2D 水波折射 shader。它用多方向 cosine 波叠加得到动态高度场，对高度场做 x/y 有限差分得到近似法线，再用这个法线偏移底图纹理坐标形成折射；局部梯度超过阈值时指数放大亮度，形成水面高光。整体没有真实水面几何，却能快速覆盖任意底图生成“水膜流动”效果。

在学习地图里，它是“纹理折射与程序高度场”的入门案例。重点不是画水的形状，而是理解高度场梯度如何变成采样偏移。

## 教学拆解

建议按六步读：

1. 先把 `col` 当成高度场函数，不要被变量名误导。
2. 再看 `steps/angle/frequency` 如何控制波方向、密度和重复感。
3. 再看 x/y 两次偏移采样，理解有限差分如何近似梯度。
4. 再看 `c1.x += dx*2` 和 `c1.y = -(...)`，理解折射本质就是重采样底图。
5. 再看 `reflectionCutOff`，理解高光只在局部梯度足够大时出现。
6. 最后换一张 `iChannel0` 底图，观察同一水波算法如何改变材质观感。

练习时可以把 `texture(iChannel0, c1)` 改为 `vec4(vec3(cc1),1)`，直接观察高度场；再把 `dx/dy` 输出为颜色，观察高光为什么集中在某些方向。

## 可复用技巧

- 多方向 cosine 叠加是低成本水波高度场，参数少、速度快。
- 对程序高度函数做有限差分，可以不存 normal map 也获得折射方向。
- 折射效果的本质是“根据梯度偏移纹理坐标后重新采样”。
- 高光可以先用阈值和指数近似，后续再替换成更物理的 Fresnel 或 specular。
- 这类 filter 可以套在石板、玻璃、UI 背景、热浪等不同底图上。

## 局限

- 没有真实反射、Fresnel、吸收、深度或水体厚度。
- 高光公式是经验增强，容易因参数过大而爆白。
- `c2.x += iResolution.x / delta` 这种偏移以归一化坐标使用屏幕尺寸，移植时应重新检查差分尺度。
- 它依赖外部底图；没有底图时只能看到波形本身，视觉完整度会下降。

## 二次复查记录

这条应放在“2D 高度场折射滤镜”的入门章节。`col(coord,time)` 名字像颜色函数，实际是水波高度函数：8 个方向叠加 cosine，`angle=7` 用质数方向减少明显重复，最后再 `cos(col)` 把多方向波压回一个连续标量。它没有水面几何，只生成可求梯度的波面。

主函数的关键是有限差分。当前点取 `cc1`，x/y 相邻点再各调用一次 `col()`，`dx/dy` 就近似为屏幕空间高度梯度。随后 `c1.x += dx*2`、`c1.y = -(c1.y+dy*2)` 直接偏移底图采样坐标，形成水膜折射。学习者要先把“折射”理解成重采样底图，而不是反射或真实 Snell 定律。

高光是经验式梯度增强：`reflectionCutOff` 筛掉弱梯度，只在 `dx/dy` 同时超过阈值时用指数放大 `alpha`。教学练习可以把输出切到高度场、梯度场、折射底图三种视图，清楚看到同一套波形如何分别驱动形状、采样偏移和亮斑。它适合水膜、热浪、玻璃扰动和 UI 背景，不适合当作完整海面模型。

## 质量审计记录

- 分类确认：应归入自然水体/纹理折射滤镜案例，而不是海洋或体积水。它的核心是 2D 高度场梯度驱动底图重采样。
- 技术可信度：已有分析准确说明多方向 cosine 高度、有限差分、纹理坐标偏移、经验式高光和底图依赖。需要在手册中明确这不是 Snell 折射或真实水体。
- 学习价值：适合作为水波入门练习。学习者能用最少结构理解高度场、梯度、采样偏移和亮斑之间的关系。
- 对照关系：可与快速海面、Wind Waker 平面水、热浪/玻璃扰动案例对照；本例代表屏幕空间/纹理空间水膜效果。
