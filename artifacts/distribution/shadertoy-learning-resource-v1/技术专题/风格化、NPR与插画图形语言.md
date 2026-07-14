# 风格化、NPR 与插画图形语言：先有稳定内容，再决定怎样画它

风格化不是最后把画面套一层滤镜。真正可控的 NPR 或程序插画，会先建立内容信号，再把内容翻译成轮廓、色块、排线、纸张、像素格或有限色板。内容信号可以是二维图层的 mask，也可以是三维场景的 normal、depth、diffuse、material ID 和距离变化。

这就是为什么同样叫卡通风格的 Shader 可能完全不同：有的从二维 SDF 逐层画海报，有的先输出 G-buffer 再检测轮廓，有的在 raymarch 内部记录擦边信号，有的只是给已有画面做调色。先找内容信号，才能找到正确的改写位置。

## 0. 新手先区分内容层和画法层

| 层 | 它保存什么 | 例子 | 改它的结果 |
|---|---|---|---|
| 内容层 | 物体、距离、normal、depth、mask、图层顺序 | 山、角色轮廓、SDF 静物、纸雕剪影 | 改变画的是什么、谁遮谁。 |
| 光照层 | diffuse、shadow、AO、受光分区 | 亮面、暗面、朝向光的程度 | 改变明暗结构。 |
| 风格层 | edge、palette、hatching、paper noise、pixel grid | 黑轮廓、点描、水彩扩散、CRT | 改变怎样画，而不是物体本身。 |
| 显示层 | tone map、gamma、缩放、扫描线 | 最终对比度和显示媒介 | 改变输出媒介的读感。 |

一个可靠的工作方式是：先单独查看内容层，再单独查看 edge 或色块，最后才叠纸纹、噪声和抖动。若一开始就把所有噪声混到 final，很难判断风格问题来自内容不清、边缘不稳，还是媒介参数过强。

## 1. 本地案例家族

| 角色 | 案例 | 核心骨架 | 适合先学什么 |
|---|---|---|---|
| 锚点：SDF 素描 | [Hand-drawn Sketch](../../curation/01-深读源文档/逐篇分析/MsSGD1-Hand-drawn_Sketch.md) | raymarch edge + diffuse 驱动的屏幕排线 | 同一份几何/光照怎样变成线稿和排线。 |
| 标准锚点：G-buffer NPR | [Noise Contour](../../curation/01-深读源文档/逐篇分析/MscSzf-Noise_Contour.md) | normal/depth/diffuse -> edge pass -> 抖动线条与色块 | 为什么稳定轮廓要先有几何缓冲。 |
| 二维图层锚点 | [Painting with Code Demo](../../curation/01-深读源文档/逐篇分析/dtSfzR-Painting_with_Code_Demo.md) | 2D shape/mask 按顺序覆盖 | 海报和插画靠 layer stack，而非 3D 光照。 |
| 矢量插画变体 | [Power (Chainsaw Man)](../../curation/01-深读源文档/逐篇分析/cljGR3-Power_Chainsaw_Man_.md) | 2D SDF、Bezier、fill/stroke、局部重复 | 把 Shader 当矢量绘图工具。 |
| 媒介变体 | [Ohanami Stipple](../../curation/01-深读源文档/逐篇分析/4tVcWR-Ohanami_Stipple.md) | 清晰源图 -> 点描重绘 -> 纸面合成 | 风格化需要依赖可读的底图。 |
| 边界 | 只做 posterize / color LUT 的案例 | final color -> quantize | 可以改色调，但没有建立轮廓或内容分层。 |

## 2. 先选风格化路线

| 目标画面 | 应先准备的数据 | 合适路线 | 不要误用 |
|---|---|---|---|
| 平面海报、图标、角色头像 | 2D mask、SDF、Bezier、绘制顺序 | 二维图层插画 | 把每层硬做成 3D raymarch。 |
| 纸雕、灯箱、前景/远景视差 | 多层 alpha mask 与层深度 | 2.5D alpha planes | 单张后处理剪影。 |
| 三维卡通、黑色轮廓、色块阴影 | normal、depth、diffuse、material ID | G-buffer edge + toon shading | 只对最终颜色做 Sobel。 |
| 素描、版画、排线 | 稳定 edge、受光值、纸面坐标 | edge + hatching + media | 只给物体加随机 noise。 |
| 水彩、点描、视频绘画 | 清晰输入色与结构边缘 | source-to-paint 重采样 | 从已经糊掉的 final 继续模糊。 |
| 复古屏幕、像素风 | 主场景、低分辨率格、有限色板 | display/postprocess layer | 把 scanline 写进每个几何函数。 |

## 3. 二维插画：图层顺序就是空间关系

二维程序插画的最小单位不是材质球，而是一个带 alpha 的形状层。背景、太阳、山、云、角色轮廓、前发、眼睛、描边、前景雾按顺序写入；后画的层覆盖前画的层。

```glsl
// 教学骨架：distance 先生成 mask，再按绘制顺序 alpha 合成。
float d = sdCircle(p - center, radius);
float mask = 1.0 - smoothstep(-aa, aa, d);

vec3 layerColor = vec3(0.95, 0.35, 0.15);
color = mix(color, layerColor, mask);
```

这里的空间关系来自代码顺序，而不是 z-buffer。要做角色或海报，先把语义图层写成清单，再给每层选择 circle、box、capsule、Bezier、noise mask 或重复图案。若先追求噪声和发光，通常会失去主体层级。

### 二维路线的练习

1. 只用四种颜色完成背景、主体、前景、装饰四层。
2. 对每层输出单独 mask，检查是否有错误的覆盖关系。
3. 为主体加 fill 和 stroke 两个距离阈值，确认描边不是后期膨胀。
4. 最后再加有限色板、轻微抖动或纸纹，并保留干净版本开关。

## 4. 三维 NPR：先写 G-buffer，再找轮廓

Noise Contour 的三 pass 结构是本地语料中最适合初学者复用的 NPR 管线：

```text
Buffer A：SDF raymarch
  RG = 相机空间法线
  B  = 线性化深度
  A  = diffuse 与阴影

Buffer B：读取 Buffer A 的邻域
  normal/depth 差异 -> edge mask

Image：读取 edge + diffuse
  edge 抖动与断裂 -> 线条
  diffuse 阈值 -> 大色块明暗
  palette/paper -> 最终风格
```

### Buffer A 为什么不直接输出最终颜色

最终颜色会同时混入贴图、阴影、反射和调色。用颜色差找边时，材质花纹可能被误判成轮廓，同色的两个物体又可能漏掉边界。normal 和 depth 更接近几何事实，适合先做稳定 edge。

该案例把它们打包如下：

```glsl
vec3 nor = normal(ro + t * rd);

// B 存深度，RG 存相机空间法线，A 存受光信息。
col.z  = 1.0 - abs((t * rd) * camMat).z / DMAX;
col.xy = (nor * camMat * 0.5 + 0.5).xy;
col.w  = dot(lightDir, nor) * 0.5 + 0.5;
col.w *= shadow(ro + t * rd, lightDir);
```

这不是通用 G-buffer 的唯一布局，但每个通道都必须写成契约。后续 pass 若把 B 当 normal 长度、把 A 当 alpha，画面可能仍有图，却无法正确解释。

### Buffer B 怎样判断相邻像素是不是同一块表面

```glsl
float checkSame(vec4 center, vec4 samplef)
{
    vec2 diffNormal = abs(center.xy - samplef.xy) * Sensitivity.x;
    bool sameNormal = (diffNormal.x + diffNormal.y) < 0.1;

    float diffDepth = abs(center.z - samplef.z) * Sensitivity.y;
    bool sameDepth = diffDepth < 0.1;

    return (sameNormal && sameDepth) ? 1.0 : 0.0;
}

float edge = checkSame(sample1, sample2)
           * checkSame(sample3, sample4);
```

输出约定是 1 表示相同、0 表示存在边缘。使用两组对角样本相乘，使任意一组跨过边缘时最终 edge 都会变暗。Sensitivity 随分辨率缩放，原因是同一条世界边缘在 720p 和 4K 中跨越的像素范围不同。

### 最终 pass 只负责把稳定边缘变成手绘线

Image pass 先把时间量化到 16 fps，再加小幅 triangle 和 noise UV 偏移。它以三种相位读取 edge mask，并把三次结果相乘：

```glsl
float edge = texture(iChannel0, uvs[0]).r
           * texture(iChannel0, uvs[1]).r
           * texture(iChannel0, uvs[2]).r;

float diffuse = texture(iChannel0, uv).g;
float w = fwidth(diffuse) * 2.0;

vec4 tone = mix(darkPaper, lightPaper,
    smoothstep(-w, w, diffuse - 0.3));
fragColor = mix(edgeInk, tone, edge);
```

稳定 edge 是内容信号，UV 抖动、断裂和纸色才是画法信号。先把稳定版本做对，再逐个开启抖动层，否则会把“线条不稳定”误诊为边缘检测不对。

## 5. 不用 G-buffer 也能做 NPR，但边界更窄

Hand-drawn Sketch 没有 Buffer。它在 raymarch 时记录一个便宜的 edge 信号：射线曾经足够接近表面，随后距离又变大，说明可能擦过轮廓或局部凹边。

```glsl
float lastDist = 1e10;
float edge = 0.0;

for (int i = 0; i < maxIter; i++) {
    float d = distf(from + rayDir * dist);

    if (lastDist < EDGE_WIDTH && d > lastDist + 0.001) {
        edge = 1.0; // 近距离后又远离，记录擦边信号
    }
    if (d < minDist) break;

    dist += d;
    if (d < lastDist) lastDist = d;
}
```

同一个案例再用 diffuse 控制两组屏幕空间 sin 线的出现密度：亮面几乎没有排线，暗面排线更多。它便宜、直观，适合纯 SDF 小场景；但它不是通用 silhouette 算法，换到网格或延迟渲染管线时应改用 normal/depth edge。

## 6. 排线、纸张和时间抖动各自负责什么

### 排线不是随机噪声

排线至少需要两个量：纸面坐标和明暗权重。Hand-drawn Sketch 让两组斜向正弦条纹的阈值随 diffuse 改变：

```glsl
float lineA = sin(p.x * 170.0 + p.y * 110.0) * 0.5 + 0.5;
float lineB = sin(p.x * -110.0 + p.y * 170.0) * 0.5 + 0.5;

float hatchA = clamp(lineA - (1.0 - diffuse), 0.0, 1.0);
float hatchB = clamp(lineB - (1.0 - diffuse) - 0.4, 0.0, 1.0);
float hatching = max(hatchA, hatchB);
```

这份简化骨架说明了关键关系：diffuse 越低，减掉的阈值越小，线条保留得越多。两组方向不同的线会比单向条纹更像交叉排线。频率过高会出现 Moire，必须结合屏幕分辨率、fwidth 或时间稳定性处理。

### 纸张是媒介层，不应承担轮廓职责

纸张噪声、暗角、暖白底色和颗粒负责让干净的线和色块有媒介感。它们不能修复不正确的深度边缘、错误图层顺序或没有层次的光照。调试时应能分别开关：

1. 纯内容图：不含 edge、不含纸张。
2. 稳定轮廓和块面：不含抖动。
3. 线条抖动和笔触：不含纸张。
4. 最终纸张、暗角、色调映射。

### 时间量化为什么像手绘动画

将 time 写成 floor(iTime * 16.0) / 16.0，再在每一帧时间块内使用稳定 hash，会使抖动以有限帧率更新。它把连续的数字噪声变成可感知的逐帧纸笔变化。量化太低会显得卡顿，太高又回到平滑抖动；应先确定作品希望的动画语法，而不是把它当随机性能优化。

## 7. 风格化方法之间的边界

| 看起来相似的效果 | 实际差别 | 应如何选择 |
|---|---|---|
| 黑轮廓 | 2D 描边来自距离阈值；3D 轮廓来自 normal/depth 或 raymarch edge | 先看是否有三维几何信号。 |
| 水彩和模糊 | 水彩要保留结构边缘、沿梯度采样并合成纸纹 | 不要只做 Gaussian blur。 |
| 像素风和低分辨率 | 像素风还需要网格、色板、采样规则和图形语言 | 不要只把最终图缩小再放大。 |
| 卡通色块和低光照 | toon 是受控阈值/色阶，通常保留几何边界 | 不要直接把 HDR 全部 clamp 成两色。 |
| 手绘抖动和噪点 | 手绘抖动应有时间结构与线条语义 | 不要给整张 final 随机偏移。 |

## 8. 从最小练习到可迁移管线

1. 用 circle、box、Bezier 做一张四层二维海报，每层只用一个干净 mask。
2. 给同一个二维主体加 fill、stroke、shadow mask 三个输出，确认绘制顺序。
3. 对一个简单 SDF 场景输出 normal、depth、diffuse 三张图，先不做风格化。
4. 复制 Noise Contour 的 normal/depth 边缘逻辑，比较 normal only、depth only、两者结合和 color only。
5. 对稳定 edge 加一层抖动，再加两层；每一步保存对比图，避免噪声掩盖边缘错误。
6. 用 diffuse 做两档、三档 toon 色块，再将排线密度绑定到同一个 diffuse。
7. 最后把纸纹、色板、暗角或 CRT 作为独立显示层；能关掉它们时，内容图仍应成立。

## 9. 常见失败与修正

| 失败 | 根因 | 先做的修正 |
|---|---|---|
| 轮廓在材质花纹上到处出现 | 用 final color 找边 | 改用 normal/depth 或 material ID。 |
| 线宽随分辨率忽粗忽细 | 采样半径和阈值没随像素尺度调整 | 用 resolution 与 fwidth 校准。 |
| 纸纹越加越脏 | 纸纹参与了内容判断或强度过高 | 让纸纹只在最后合成。 |
| 排线在远处闪烁 | 频率超过像素采样能力 | 降频、按导数过滤或随距离衰减。 |
| 卡通阴影像断层错误 | 直接量化未抗锯齿的 diffuse | 用 fwidth 在阈值附近平滑。 |
| 角色/海报层级不清 | 没有先定义 layer order | 先输出每层 mask，再写颜色和装饰。 |

## 10. 结论

风格化的可迁移核心是把内容与画法分离。二维插画先维护图层和 mask；三维 NPR 先维护 normal、depth、diffuse 等稳定几何信号；排线、轮廓抖动、纸张和有限色板再把这些信号翻译成风格。这样换掉场景内容时，风格管线还能保留；换掉风格时，内容也不会丢失。
