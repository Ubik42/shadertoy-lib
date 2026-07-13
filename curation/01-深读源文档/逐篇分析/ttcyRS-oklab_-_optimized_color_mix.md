# oklab - optimized color mix

```yaml
id: ttcyRS
name: oklab - optimized color mix
author: iq
source_url: https://www.shadertoy.com/view/ttcyRS
local_folder: assets/love-top-1000/000118-ttcyRS-oklab_-_optimized_color_mix
thumbnail: assets/love-top-1000/000118-ttcyRS-oklab_-_optimized_color_mix/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_optimized_oklab_color_mix_deep
```

## 简介

一个 OKLab 感知混色优化演示。它把线性 RGB 转到 cube-rooted LMS 空间后直接插值，再立方并转回 RGB，省掉 OKLab 标准流程中对插值无贡献的线性 Lab 矩阵变换。画面用三组颜色对并排比较优化 OKLab 插值和普通 RGB 插值的中间色差异。

在学习地图里，它是“颜色 mix 不是只有 RGB mix”的案例。它特别适合作为调色、渐变、palette blending、天空/火焰/能量色带的基础参考。

## 视觉理解

缩略图是六个竖向颜色渐变块。每两个相邻块使用同一组端点颜色：左块用优化后的 OKLab 插值，右块用普通 RGB 插值。黑色竖线分隔不同颜色对。画面不是太空/星云效果，原始草稿分类错误；它是一个颜色空间比较工具。

这个 shader 的主题是 perceptual color interpolation。直接在 RGB 中 `mix` 两个颜色，常常会经过脏灰、亮度不均或色相不直觉的中间色。OKLab 试图让插值更符合人眼感知。这个案例进一步说明：如果只做线性插值，OKLab 里的某些线性矩阵变换可以省掉，从而减少 shader 里的矩阵乘法。

它适合放在“颜色空间与调色基础”章节。很多 shader 的最终观感取决于调色和渐变，不理解线性空间、gamma、感知空间，就很容易得到不干净的颜色过渡。

源码为 MIT License，没有外部资源输入。

## 代码理解与教学拆解

### 当前代码阅读

`oklab_mix` 接受线性 RGB 颜色 `colA`、`colB` 和插值参数 `h`。第一步把 RGB 转到 cone/LMS 近似空间：

```glsl
vec3 lmsA = pow(kCONEtoLMS*colA, vec3(1.0/3.0));
vec3 lmsB = pow(kCONEtoLMS*colB, vec3(1.0/3.0));
```

OKLab 标准流程通常是 linear RGB -> LMS -> cube root -> Lab。这里的关键优化是：Lab 变换和反变换是线性的，如果只是对两个颜色做线性插值，那么线性矩阵可以和 `mix` 交换并抵消。也就是说，不必真的把 cube-rooted LMS 乘到 Lab，再从 Lab 乘回来；直接在 cube-rooted LMS 中插值可以得到等价的线性插值结果。

源码注释里说 skipping 3 unnecessary 3x3 matrix transformations，指的就是省掉 cone-to-Lab、Lab-to-cone 等中间线性矩阵。最终：

```glsl
vec3 lms = mix(lmsA, lmsB, h);
return kLMStoCONE*(lms*lms*lms);
```

把插值后的 cube-rooted LMS 立方回去，再转回线性 RGB。

主函数里 `kCols` 定义三组颜色对，每组用两个竖条对比。`id = floor(p.x*6.0)` 把屏幕分成 6 列，`ba = id & 6` 是一个小技巧：0/1 列使用 `kCols[0..1]`，2/3 列使用 `kCols[2..3]`，4/5 列使用 `kCols[4..5]`。偶数列用 OKLab 插值，奇数列用 RGB 插值：

```glsl
vec3 col = ((id&1)==0) ? oklab_mix(colA,colB,p.y)
                       : mix(colA,colB,p.y);
```

插值前后还做了近似 gamma 转换：

```glsl
colA = pow(colA, vec3(2.2));
...
col = pow(col, vec3(1.0/2.2));
```

这提醒学习者：颜色插值应先在线性空间进行，显示前再转回近似 sRGB/gamma 空间。最后用 `smoothstep` 画黑色分隔线。

### 教学拆解

建议按五步读：

1. 先确认输入颜色先做 `pow(2.2)`，插值发生在线性空间。
2. 再读 `kCONEtoLMS` 和 cube root。它把线性 RGB 转到更接近感知的空间。
3. 再理解为什么 Lab 线性矩阵可以省略。线性变换与线性插值可交换。
4. 再比较 `oklab_mix` 与 `mix`。同一组端点颜色会产生不同中间色。
5. 最后读 `id & 6` 和 `id & 1`。这是把屏幕组织成三组对比列的小技巧。

练习时可以替换 `kCols`，专门测试蓝到黄、红到青、暗色到亮色等难混色组合；也可以把 gamma 转换去掉，观察在线性/非线性空间混色的差异。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：教程样本。

学习说明：

一个 OKLab 感知混色优化演示。它把线性 RGB 转到 cube-rooted LMS 空间后直接插值，再立方并转回 RGB，省掉 OKLab 标准流程中对插值无贡献的线性 Lab 矩阵变换。画面用三组颜色对并排比较优化 OKLab 插值和普通 RGB 插值的中间色差异。

在学习地图里，它是“颜色 mix 不是只有 RGB mix”的案例。它特别适合作为调色、渐变、palette blending、天空/火焰/能量色带的基础参考。

学习要点：
- 做颜色渐变时，先转线性空间，再做混色。
- OKLab/感知空间插值能减少 RGB 插值常见的脏灰中间色。
- 对线性插值来说，OKLab 中某些线性矩阵可省略，直接在 cube-rooted LMS 中插值。
- 并排显示 OKLab 与 RGB，是调试 palette 的直观方法。

练习方向：
- 第一阶段做 RGB 与 OKLab 对照。先做 RGB 线性插值渐变，再做 OKLab/近似 OKLab 插值渐变，并排观察中间色发灰、偏脏、亮度不均和饱和度变化。
- 第二阶段画清线性化流程。把 sRGB 近似转线性、RGB 到 LMS、cube root、插值、立方、回 RGB、回显示空间逐步输出，并标出 `pow(2.2)` 的近似性。
- 第三阶段实现优化路径。写跳过线性 Lab 矩阵的 cube-rooted LMS 插值，并与完整 OKLab 路径比较误差，确认它只适用于线性插值场景。
- 第四阶段测试色对与 gamut。准备红绿、蓝黄、紫橙、黑白、高饱和霓虹五组色对，检查 gamut 越界、clamp、亮度漂移、色相路径和显示端 clipping。
- 第五阶段接入真实 shader 场景。把混色函数放进天空渐变、火焰 palette、UI 背景、能量光带和材质 tint，训练颜色空间工具如何服务具体设计，而不是只看测试条。
- 第六阶段比较其他 palette 方法。和 cosine palette、HSV 插值、HSL 插值、线性 RGB 和手调渐变对照，记录各自适合的设计场景和常见失败模式。
- 第七阶段做工程封装。整理一个 `mixOklabFast(a,b,t)` 和可选 gamut clamp 版本，写清输入输出应在线性空间还是显示空间，避免被误用于错误色彩空间。
- 第八阶段写概念边界。它解决颜色插值，不解决曝光、显示映射、ACES/tone mapping、非线性 Lab 操作或最终调色风格；源码 MIT，可作为基础工具参考。

## 其他信息

### 可复用技巧

- 做颜色渐变时，先转线性空间，再做混色。
- OKLab/感知空间插值能减少 RGB 插值常见的脏灰中间色。
- 对线性插值来说，OKLab 中某些线性矩阵可省略，直接在 cube-rooted LMS 中插值。
- 并排显示 OKLab 与 RGB，是调试 palette 的直观方法。
- 黑色分隔线和固定色对能让颜色空间差异更容易观察。

### 局限

- 该优化只针对线性插值；如果在 Lab 空间做非线性操作，不能简单省略矩阵。
- `pow(2.2)` 只是近似 sRGB 转换，不是严格色彩管理。
- 插值结果可能超出 RGB 可显示范围，实际工程需要 clamp 或 gamut mapping。
- 这是颜色工具条目，不应归为太空、光照或材质效果。

### 二次复查记录

### 学习定位

这个条目适合放在“颜色空间与调色工具”。它不是视觉场景 shader，而是一个可迁移的颜色混合函数，用来解释为什么 RGB 线性插值经常产生脏灰中间色，以及 OKLab 类感知空间能改善渐变质量。

### 源码确认

源码带 MIT License。`oklab_mix` 先用 `kCONEtoLMS` 把线性 RGB 转到 LMS，再做三次方根，直接在 cube-rooted LMS 中 `mix`，最后用 `kLMStoCONE` 回到线性 RGB。注释说明对线性插值来说，中间 Lab 线性矩阵可省略。`mainImage` 用 `kCols` 做多组颜色对比，左/右列分别显示 OKLab mix 与普通 `mix`。

### 和相邻案例的区别

它与调色板 shader、渐变背景和材质 shader 的区别在于没有空间建模或光照逻辑，核心产物是一个颜色混合工具函数。和严格色彩管理代码相比，它使用 `pow(2.2)` 近似 sRGB，足够教学但不是完整工程色彩管线。

### 学习建议

学习时把 `kCols` 换成自己常用的品牌色或材质色，比较 RGB 与 OKLab 的中间色。迁移到前端或工具链时保留“线性化 -> 感知空间插值 -> 回到显示空间”的顺序，并补上 clamp/gamut mapping，避免超出可显示范围。

### 质量审计记录

- 分类确认：应放在基础坐标/颜色/调色工具章节。它不是场景 shader，而是优化 OKLab 线性插值的颜色混合函数演示。
- 技术可信度：已有分析准确覆盖线性化、RGB->LMS、cube root、跳过线性 Lab 矩阵、RGB 对照列和 MIT 许可。需要保留 gamut/clamp 工程提醒。
- 学习价值：适合作为所有渐变、palette、天空、火焰、UI 背景的基础知识点。读者能理解 RGB mix 与感知空间 mix 的差异。
- 对照关系：可与 cosine palette、Glossy Gradients、ACES/tone mapping 和材质调色案例对照；本例负责颜色空间混合。
