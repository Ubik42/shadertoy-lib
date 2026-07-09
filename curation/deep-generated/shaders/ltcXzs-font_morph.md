# font morph

```yaml
id: ltcXzs
name: font morph
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/ltcXzs
local_folder: assets/love-top-1000/000117-ltcXzs-font_morph
thumbnail: assets/love-top-1000/000117-ltcXzs-font_morph/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_font_morph_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是黑底上的字体 morph 演示：画面中央有正在变形的彩色字形残影，左下角显示当前 ASCII 编号，右下角拼出 `Morphing`。它不是普通文本排版，而是展示 SDF 字体图集在字符之间插值时产生的形状过渡。

这个 shader 的重点是“字体也可以当作距离场图像来变形”。如果只是把两个 bitmap 字母做线性混合，中间会像交叉淡入淡出；但如果字体纹理里存的是 signed distance field，混合距离值后再阈值化，就会得到更像形状变形的过渡。这个案例用非常短的代码演示了这种思想。

它适合放在“SDF 字体与距离场 morph”章节。它和 `Sprite Sheet Text Rendering` 使用同一类 16x16 字体纹理，但目标不同：后者是大量静态文本，重在编码和采样效率；这个案例重在字形之间的连续变形和距离场抗锯齿。

它依赖 `iChannel0` 字体纹理，采样器使用 clamp。源码未看到明确许可声明。

## 代码理解

`char(vec2 p, int C)` 是核心函数。它先判断 `p` 是否在 0..1 的字符局部坐标内，越界就返回一个带大距离值的空结果。有效区域内使用：

```glsl
return textureGrad(
    iChannel0,
    p/16. + fract(vec2(C, 15-C/16) / 16.),
    dFdx(p/16.), dFdy(p/16.)
);
```

和常见字体图集一样，`C` 是 ASCII 编号，图集被看作 16x16 网格。这里特意使用 `textureGrad` 并传入 `dFdx/dFdy`，目的是在手动拼接图集 UV 时仍然保留合理的导数信息，减少缩放和 morph 时的采样模糊或错误 mip 选择。

主函数先把屏幕坐标按高度归一化：

```glsl
U /= iResolution.y;
float t = 3.*iTime;
```

随后采样当前字符和下一个字符：

```glsl
O = char(U,int(t));
vec4 O2 = char(U,int(++t));
O = mix(O,O2,fract(t));
```

这里的 `++t` 会让第二次采样使用下一个 ASCII 编号，同时 `fract(t)` 作为两个字符之间的插值权重。注意插值发生在字体纹理返回的多通道值上，其中 `.w` 被当作距离场使用。后面：

```glsl
O = smoothstep(.5,.49,O.wwww) * O.yzww;
```

通过反向 `smoothstep` 把距离场转成字形 mask。因为边界阈值是 `.5` 附近，`.w` 小于阈值的区域会显示出来；乘上 `O.yzww` 则把字体纹理的其他通道也带进颜色，形成缩略图里带一点彩边的 morph 字形。

`pInt` 是一个小型整数显示函数。它循环 4 位数字，把当前 ASCII 编号显示在左下角。逻辑很直接：如果负数先画负号，然后从高位到低位用 `char` 采样数字字符。主函数后半段把 `U *= 8.`，显示编号；再不断 `U.x -= .5`，手动采样字符 `M o r p h i n g`，把标题显示在右下角。

这个 shader 的美感来自距离场插值本身。两个字母的 SDF 混合后再阈值化，中间形态会产生断裂、收缩、彩色残影和有机碎片感，看起来不像普通文本，而像形状正在被重拓扑。

## 重写简介

一个 SDF 字体 morph 小品。它从 16x16 ASCII 字体图集中采样当前字符和下一个字符，对字体纹理返回值做线性插值，再用距离场阈值生成字形 mask，从而让字符随时间在 ASCII 表中连续变形。附加的 `pInt` 和手写字符采样用于显示当前编号和标题。

在学习地图里，它是“距离场不只用于清晰文字，也能用于形状过渡”的案例。它用很少代码说明 SDF 的一个重要特性：插值距离，再做阈值，往往比插值颜色更像几何 morph。

## 教学拆解

建议按五步读：

1. 先读 `char`。确认字符编号如何映射到 16x16 字体图集。
2. 再读 `textureGrad`。理解为什么手动图集采样时导数仍然重要。
3. 再读 `mix(O,O2,fract(t))`。这是字符之间连续 morph 的核心。
4. 再读 `smoothstep(.5,.49,O.wwww)`。它把混合后的距离场重新变成可见字形。
5. 最后读 `pInt` 和底部 `Morphing`。它们展示了同一个 `char` 函数也能承担普通文字显示。

练习时可以把 `mix` 改成 `sqrt(mix(O*O,O2*O2,...))`，对比注释里提到的 quadratic morph；也可以只显示 `.wwww`，观察距离场本身如何在字形间过渡。

## 可复用技巧

- SDF 字体可以在字形之间插值，得到比 bitmap crossfade 更有形变感的过渡。
- `textureGrad` 适合图集采样和自定义坐标变换，能保留更可靠的纹理导数。
- 先混合距离场、再阈值化，是许多 SDF morph 和 boolean 动画的通用思路。
- 同一个字符采样函数可以同时服务主视觉、数字显示和标题文字。
- 反向 `smoothstep` 可以直接把距离场中心值转成清晰 mask。

## 局限

- 字形 morph 只是距离场插值，不保证拓扑合理；中间形态会出现断裂和残影。
- 依赖特定字体图集及其通道约定，换字体纹理后阈值和颜色可能都要重调。
- 当前示例只演示单字符区域和少量手写标题，不是完整文本排版系统。
- 源码未看到明确许可声明，复用前需要单独审查授权。

## 二次复查记录

### 学习定位

这个条目应放在 SDF 字体章节里，作为“距离场图像可以参与形状动画”的小而精案例。它的价值在于把字体渲染从静态排版推进到形变：先混合距离值，再做阈值，比混合两张位图更像字形过渡。

### 源码确认

源码只有一个 image pass。`char` 将 ASCII 编号映射到 16x16 字体图集，并使用 `textureGrad` 显式传入导数。主函数先采样当前字符，再用 `++t` 采样下一个字符，通过 `mix(O, O2, fract(t))` 混合，然后用 `smoothstep(.5, .49, O.wwww)` 把混合后的 SDF 转回 mask。`pInt` 与右下角标题都复用同一个 `char` 函数。

### 和相邻案例的区别

它和 `SDF Texture Font` 同属字体图集采样，但本条目重点是单字符 morph 和距离场插值，不是排版系统。它和 2D SDF 图形案例的共同点是阈值化距离，差异在于距离来自纹理图集而不是解析函数。

### 学习建议

读源码时先只显示 `O.wwww`，观察距离场在两个字符之间如何变形；再恢复 `smoothstep` 看边界生成。练习可以比较线性 morph 和注释中的 quadratic morph，并故意改阈值宽度，理解距离场抗锯齿和形变残影之间的关系。

## 质量审计记录

- 分类确认：应归入 shader 应用/UI/SDF 字体动画章节。它不是完整排版系统，而是距离场字形之间的 morph 演示。
- 技术可信度：已有分析准确覆盖 16x16 图集采样、`textureGrad`、字符编号、距离值混合、反向 smoothstep、编号和标题复用。需保留字体图集通道约定与许可待查提醒。
- 学习价值：适合讲“混合距离场再阈值化”的形变思想。读者能把它迁移到图标、mask、SDF boolean 动画和字体特效。
- 对照关系：可与 Pangram、Shadertext proportional spacing、Digital Rain、2D SDF Toy 对照；本例代表纹理 SDF 字形 morph。
