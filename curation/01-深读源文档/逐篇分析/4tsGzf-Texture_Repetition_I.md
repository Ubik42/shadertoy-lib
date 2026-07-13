# Texture Repetition I

```yaml
id: 4tsGzf
name: Texture Repetition I
author: iq
source_url: https://www.shadertoy.com/view/4tsGzf
local_folder: assets/love-top-1000/000114-4tsGzf-Texture_Repetition_I
thumbnail: assets/love-top-1000/000114-4tsGzf-Texture_Repetition_I/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voronoi_texture_notile_deep
```

## 简介

一个用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数。它对当前 UV 附近 3x3 cell 生成随机点和随机纹理偏移，按距离权重混合多次 `textureGrad` 采样，并通过对比度保持归一化减少平均采样带来的发灰问题。它不生成新纹理，而是把一张小纹理重组为更难看出周期的无限表面。

在学习地图里，它是“纹理采样本身也可以程序化”的案例。很多自然材质不需要马上改成全 procedural，先解决 tiling repetition 就能显著提升质量。

## 视觉理解

缩略图是一张灰度鹅卵石/细胞状纹理，横向和纵向都能隐约看到重复块。这个 shader 的动态演示会在普通 tiled texture 和去重复版本之间变化，用来展示小纹理铺大面积时最常见的问题：周期性重复会立刻暴露贴图尺寸。

这个案例的主题是 texture bombing / no-tile sampling：仍然使用一张小纹理，但不直接 `texture(samp, uv)` 平铺，而是在 Voronoi cell 附近选多个随机偏移采样，再按距离权重混合。结果不是生成全程序纹理，而是用程序随机化打散现有纹理的重复感。

它适合放在“纹理采样与去重复”章节。实际项目里地表、岩石、墙面、噪声遮罩经常都面临同一个问题：贴图太小，平铺太明显；这个 shader 展示了一种不换大贴图也能扩展视觉变化的办法。

源码为 MIT License，依赖 `iChannel0` 小纹理。

## 代码理解与教学拆解

### 当前代码阅读

`hash4(vec2 p)` 给每个网格 cell 生成 4 个随机数。前两个随机数 `o.xy` 用来把 Voronoi cell 中心抖动到不同位置，后两个 `o.zw` 用来偏移纹理采样坐标。

`textureNoTile` 先把输入 UV 拆成 cell 坐标和 cell 内坐标：

```glsl
vec2 p = floor(uv);
vec2 f = fract(uv);
```

然后取 `dFdx(uv)` 和 `dFdy(uv)` 保存导数。后面使用 `textureGrad` 而不是普通 `texture`，因为采样坐标会随机偏移，如果让 GPU 自动估算导数，mipmap 选择可能被 cell 间跳变污染。保留原始 UV 导数可以让过滤更稳定。

主循环遍历周围 3x3 cell：

```glsl
for(int j=-1; j<=1; j++)
for(int i=-1; i<=1; i++)
{
    vec2 g = vec2(float(i),float(j));
    vec4 o = hash4(p + g);
    vec2 r = g - f + o.xy;
    float d = dot(r,r);
    float w = exp(-5.0*d);
    vec3 c = textureGrad(samp, uv + v*o.zw, ddx, ddy).xyz;
    va += w*c;
    w1 += w;
    w2 += w*w;
}
```

`r` 是当前像素到随机 cell 点的向量，`w = exp(-5d)` 让离得近的 cell 权重更高。每个 cell 用不同的 `o.zw` 偏移同一张纹理，因此相邻区域不会显示完全相同的 tile 起点。9 个采样加权后，纹理被局部重组，重复边界被柔化。

直接返回 `va/w1` 会有一个副作用：多个随机采样平均后，对比度会降低。源码里专门做了 contrast preserving average：

```glsl
float mean = 0.3;
vec3 res = mean + (va-w1*mean)/sqrt(w2);
return mix(va/w1, res, v);
```

它用固定均值和 `sqrt(w2)` 重新归一化，让多样化采样不至于把纹理洗成灰雾。参数 `v` 控制去重复强度；`v=0` 时接近普通采样，`v=1` 时使用完整 no-tile 效果。

主函数用两个随时间变化的 smoothstep 控制 scale 和 no-tile 强度：

```glsl
float f = smoothstep(0.4,0.6,sin(iTime));
float s = smoothstep(0.4,0.6,sin(iTime*0.5));
vec3 col = textureNoTile(iChannel0, (4.0+4.0*s)*uv+iTime*0.1, f).xxx;
```

因此画面会展示不同重复尺度和去重复程度。

### 教学拆解

建议按五步读：

1. 先读 `hash4`。每个 cell 的随机偏移都来自 cell id。
2. 再读 `p=floor(uv)` 和 `f=fract(uv)`。这是把连续 UV 放进离散 cell 网络。
3. 再读 3x3 循环。理解每个邻居 cell 如何贡献一个随机偏移采样。
4. 再读 `textureGrad`。随机采样时保留正确导数是纹理过滤关键。
5. 最后读 contrast preserving average。去重复不能以损失全部对比度为代价。

练习时可以先把 `v` 固定为 0 和 1 对比普通平铺与 no-tile；再把 3x3 改成只采中心 cell，观察接缝；最后调整 `exp(-5.0*d)` 的 5.0，体会 cell 过渡软硬。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。

学习说明：

一个用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数。它对当前 UV 附近 3x3 cell 生成随机点和随机纹理偏移，按距离权重混合多次 `textureGrad` 采样，并通过对比度保持归一化减少平均采样带来的发灰问题。它不生成新纹理，而是把一张小纹理重组为更难看出周期的无限表面。

在学习地图里，它是“纹理采样本身也可以程序化”的案例。很多自然材质不需要马上改成全 procedural，先解决 tiling repetition 就能显著提升质量。

学习要点：
- 用 Voronoi cell 驱动随机纹理偏移，可以隐藏小贴图重复。
- 采样坐标被随机扰动时，优先使用 textureGrad 传入原始导数。
- 多采样平均会降低对比度，需要额外的 contrast preserving 处理。
- 去重复强度可以作为参数混合，便于美术调节。

练习方向：
- 第一阶段建立普通平铺基线。固定 `v=0/1` 对比原始 tiling 和 Voronoi no-tile 采样，在远景、斜视角、近景三种镜头下保留截图。
- 第二阶段实现 3x3 cell 权重。用 cell hash 生成随机纹理偏移，并按到 cell center 的距离权重混合多个采样，调试显示 cell 权重、随机 offset 和参与样本数。
- 第三阶段检查导数。用 `textureGrad` 传入原始 UV 导数，和普通 `texture` 在扰动坐标下比较 mip 闪烁、远景模糊和相机移动稳定性。
- 第四阶段加入 contrast preserving。关闭对比度保持再打开，观察多采样平均导致画面发灰的问题，并把纹理平均亮度 mean 作为可配置参数。
- 第五阶段调 no-tile 强度。给去重复强度做线性混合，测试 0、0.25、0.5、1.0 四档，观察重复消失、局部破碎和材质身份丢失之间的平衡。
- 第六阶段换不同纹理类型。测试地表、石头、墙面、噪声遮罩、强标志性图案五类输入，记录强特征纹理即使 no-tile 后仍可能露馅。
- 第七阶段做成本评估。比较 1 次、4 次、9 次采样的成本和质量，明确该技巧适合大面积自然表面，不适合所有实时材质无脑套用。
- 第八阶段写工程定位。它是采样函数层面的材质工程，隐藏小贴图重复，但不会创造新的结构语义；和全程序纹理、triplanar、texture bombing 应分开讲。

### 学习拆解与前端展示补充

- 增加 no-tile sampling inspector。显示普通 tiled UV、`floor/fract` cell、3x3 邻域、每个 cell 的 `hash4` 随机点、纹理 offset 和距离权重。
- 做 `textureGrad` stability panel。对比普通 `texture` 自动导数与保留原始 `dFdx/dFdy` 的 `textureGrad`，观察 mip 闪烁、远景模糊和 cell 跳变污染。
- 建 contrast-preserving debugger。显示 `va/w1` 平均结果、`w2`、固定 mean、`sqrt(w2)` 归一化和关闭/开启对比度保持后的发灰差异。
- 做 material-repetition lab。用石头、地表、墙面、噪声遮罩、强标志性图案五类输入测试去重复强度、采样成本和材质身份保留。
- 前端展示建议：提供 tiled/no-tile split、3x3 Voronoi sample overlay、textureGrad vs texture comparison、contrast-preserve toggle、no-tile strength slider、sample-count cost chart、MIT badge 和“小纹理去重复采样函数非全程序纹理生成”提示。

## 其他信息

### 可复用技巧

- 用 Voronoi cell 驱动随机纹理偏移，可以隐藏小贴图重复。
- 采样坐标被随机扰动时，优先使用 `textureGrad` 传入原始导数。
- 多采样平均会降低对比度，需要额外的 contrast preserving 处理。
- 去重复强度可以作为参数混合，便于美术调节。
- 这种方法适合地表、石头、墙面、噪声遮罩等大面积重复材质。

### 局限

- 每个像素最多 9 次纹理采样，比普通平铺昂贵。
- 它隐藏重复，但不会创造真正新的结构语义；源纹理特征太强时仍可能露馅。
- contrast preserving 使用固定 mean，换纹理后可能需要重调。
- 依赖外部纹理 `iChannel0`，本地渲染必须正确绑定资源。

### 二次复查记录

这条应放在“纹理采样策略也是 shader 技术”的章节。`textureNoTile()` 没有生成新材质，而是在原有小纹理上叠一层 Voronoi 式随机重组：`floor(uv)` 得 cell id，`fract(uv)` 得 cell 内坐标，周围 3x3 cell 各自用 `hash4` 生成随机点和纹理偏移，再按距离权重混合采样结果。

`textureGrad` 是关键工程点。因为采样坐标 `uv + v*o.zw` 在 cell 间随机跳变，如果让 GPU 自动推导 mip 导数，过滤会受到随机偏移污染；源码先保存原始 `dFdx/dFdy(uv)`，再传给 `textureGrad`，让 mip 选择跟原始连续 uv 一致。这是去重复采样在真实材质里能稳定工作的前提。

多采样平均会把纹理洗灰，所以源码做了 contrast preserving average：用固定 `mean` 和 `sqrt(w2)` 归一化，让 9 个随机样本混合后仍保留对比度。教学练习可以固定 `v=0/1` 对比普通平铺和 no-tile，再关闭 contrast preserving 看画面如何发灰。源码为 MIT，可作为工程化 texture bombing 的好模板。

### 质量审计记录

- 分类确认：保持在 `systems.texture-media` 下合理，教学书里应细分为“纹理去重复 / texture bombing / no-tile sampling”。它不是全程序纹理生成。
- 技术可信度：现有分析准确抓住 Voronoi cell 随机偏移、3x3 加权采样、`textureGrad` 保留导数和 contrast preserving average。需要强调它隐藏 tiling，但不能凭空创造新的结构语义。
- 学习价值：非常适合工程材质章节。读者能学到小贴图铺大面积时的实际痛点，以及如何用采样策略、mipmap 导数和对比度保持改善重复感。
- 对照关系：可和 procedural noise 纹理、triplanar displacement、普通 tiling 材质对照。它补充的是“采样函数本身就是材质系统的一部分”。
