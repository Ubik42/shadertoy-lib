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

### 整体流程伪代码

```text
引用 公共逻辑::随机偏移纹理去平铺与原导数采样

函数 f主图像(输出颜色 O, 当前像素坐标 F):
    [1] 归一化坐标 = F / iResolution.x
    去重复强度 = f平滑阶跃(0.4, 0.6, f正弦(iTime))
    尺度动画 = f平滑阶跃(0.4, 0.6, f正弦(0.5 * iTime))
    纹理坐标 = (4 + 4 * 尺度动画) * 归一化坐标 + 0.1 * iTime
    [2] 颜色 = f无重复采样(iChannel0, 纹理坐标, 去重复强度)
    O = (颜色.xxx, 1)

函数 f无重复采样(纹理, 纹理坐标, 强度):
    整数格 = f向下取整(纹理坐标)
    格内坐标 = f小数部分(纹理坐标)
    [3] 横向梯度 = f屏幕横向导数(纹理坐标)
    纵向梯度 = f屏幕纵向导数(纹理坐标)
    加权颜色 = 0; 权重和 = 0; 权重平方和 = 0
    对 邻格纵坐标 = -1 到 1:
        对 邻格横坐标 = -1 到 1:
            邻格 = (邻格横坐标, 邻格纵坐标)
            随机量 = f四元哈希(整数格 + 邻格)
            点向量 = 邻格 - 格内坐标 + 随机量.xy
            [4] 权重 = f指数(-5 * f点积(点向量, 点向量))
            邻格颜色 = f带梯度采样(纹理, 纹理坐标 + 强度 * 随机量.zw, 横向梯度, 纵向梯度)
            加权颜色 += 权重 * 邻格颜色
            权重和 += 权重
            权重平方和 += 权重 * 权重
    普通平均 = 加权颜色 / 权重和
    [5] 保对比平均 = 0.3 + (加权颜色 - 0.3 * 权重和) / f平方根(权重平方和)
    返回 f线性混合(普通平均, 保对比平均, 强度)
```

### 逻辑梳理

1. `mainImage` 用屏幕宽度归一化坐标，因此 x、y 使用同一尺度；两个正弦动画分别控制纹理缩放和去重复强度，并给纹理坐标加入随时间平移。
2. `textureNoTile` 把连续纹理坐标拆为整数格 `p` 与格内位置 `f`，每个整数格通过 `hash4` 获得稳定的随机特征点 `o.xy` 和纹理偏移 `o.zw`。
3. 进入随机偏移前先保存原纹理坐标的 `dFdx/dFdy`，后续九次 `textureGrad` 都复用这组连续梯度，避免格间离散偏移污染 mip 选择。
4. 固定 `3 x 3` 邻域没有提前停止：每个邻格按随机点到当前格内位置的平方距离计算高斯型权重，并采样同一张 `iChannel0` 的不同偏移位置。
5. 九个样本同时累加 `w*c`、`w` 与 `w^2`；普通归一化负责平滑拼接，`sqrt(sum(w^2))` 分母则构造固定均值 0.3 附近的保对比结果。
6. 强度 `v` 同时放大纹理偏移并在普通平均与保对比平均间混合；单 Image Pass 每像素固定调用一次 `textureNoTile`、九次 `hash4` 和九次 `textureGrad`，没有反馈或上一帧依赖。

### 关键算法

**1. 屏幕坐标与时间控制。** `[1]` 对应 `uv=fragCoord/iResolution.x`，它保持纹理在两轴上的单位尺度一致，但画布非正方形时 y 范围会随宽高比变化。`f` 与 `s` 都由 `smoothstep(0.4,0.6,sin(...))` 产生 0 到 1 的平台式动画，分别驱动偏移强度与 `4..8` 的纹理尺度。

**2. 一次顶层去重复调用。** `[2]` 对应 `textureNoTile(iChannel0, (4+4*s)*uv+iTime*0.1, f)`。输入通道 0 是 repeat、mipmap 过滤的小纹理，函数输出 RGB 后又取 `.xxx`，所以最终画面只显示其红通道灰度。调用只发生一次，但函数内部始终执行九次纹理查询，即使 `v=0` 也不减少成本。

**3. 在离散偏移前保存导数。** `[3]` 的 `ddx=dFdx(uv)`、`ddy=dFdy(uv)` 来自连续输入坐标。每个邻格的 `o.zw` 是离散 hash；若让这些跳变参与自动导数，格边会产生错误的 mip 层级。显式传入原梯度使九个偏移样本具有相同的原始像素足迹。共同数据流见[随机偏移纹理去平铺与原导数采样](../公共逻辑/随机偏移纹理去平铺与原导数采样.md)；本例的独有之处是对九个候选做全量距离加权。

**4. Voronoise 式邻格加权。** `[4]` 在固定九个候选上计算 `r=g-f+o.xy` 和 `w=exp(-5*dot(r,r))`。它不搜索唯一最近点，也不输出 F1/F2，而是让所有邻格特征点按距离连续贡献纹理颜色；系数 5 越大，主导区域越接近硬 cell，越小则更多样本共同平均。本例每个候选都调用一次 `hash4` 与 `textureGrad`。

**5. 权重平方和保持局部对比。** `[5]` 先以 `va/w1` 得到标准加权平均，再计算 `mean+(va-w1*mean)/sqrt(w2)`，其中 `mean=0.3`、`w2=sum(w^2)`。相比用 `w1` 归一化，平方和分母减弱多样本平均造成的振幅收缩；固定均值是假设而非从纹理统计得到，换资源时需要重估。

### 难点效果怎样形成

**重复结构怎样被打散。** 每个格拥有稳定但不同的 `o.zw`，所以同一张 repeat 纹理在相邻 Voronoise 区域从不同相位读取；九格距离权重又把这些相位连续融合，原贴图的矩形 tile 边界不再直接对应画面边界。

**为什么结果不会只剩模糊平均。** 普通 `va/w1` 会在多个相位差异较大时降低方差，画面趋灰；`sqrt(w2)` 归一化把相对固定均值的变化幅度拉回，使细节对比仍然可见。与此同时，显式梯度只稳定 mip 选择，不会抵消九样本混合本身的软化。

**强度参数为何同时改变两层。** `v` 既把随机偏移从 0 放大到完整值，又把输出从普通平均切到保对比平均。`v=0` 时九次采样坐标相同，`va/w1` 精确退化为普通纹理采样；`v=1` 时才得到完整的随机重组与对比保持。

**删层验证。** 把最终保对比公式替换为 `va/w1`，cell 过渡和去重复仍存在，但多相位平均区域会明显发灰、细节振幅下降；把 `3 x 3` 邻域只保留中心格，则跨格时随机偏移会直接换组，原本平滑的区域交界变成可见接缝。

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

### 原有代码阅读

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

### 原有教学拆解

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

### 既有可复用技巧记录

- 用 Voronoi cell 驱动随机纹理偏移，可以隐藏小贴图重复。
- 采样坐标被随机扰动时，优先使用 `textureGrad` 传入原始导数。
- 多采样平均会降低对比度，需要额外的 contrast preserving 处理。
- 去重复强度可以作为参数混合，便于美术调节。
- 这种方法适合地表、石头、墙面、噪声遮罩等大面积重复材质。

### 既有局限记录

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
