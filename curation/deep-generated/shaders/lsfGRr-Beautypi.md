# Beautypi

```yaml
id: lsfGRr
name: Beautypi
author: iq
source_url: https://www.shadertoy.com/view/lsfGRr
local_folder: assets/love-top-1000/000119-lsfGRr-Beautypi
thumbnail: assets/love-top-1000/000119-lsfGRr-Beautypi/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_procedural_iris_layered_masks_deep
draft_source: curation/generated/shaders/lsfGRr-Beautypi.md
```

## 视觉判断

画面是一个居中的程序化虹膜/眼睛 logo：青绿色虹膜从中心向外放射出纤维纹理，瞳孔为纯黑圆形，中心附近有金黄色环带，右上区域有明显高光，外侧被白色背景裁切。它不是角色眼球完整建模，而是 2D 程序纹理层层叠加出的虹膜图案。

这个案例非常适合学习“用极少几何、纯片元层次生成可识别自然纹理”。它的价值不在复杂框架，而在每一层 mask 的顺序：底色、fbm 纤维、中心色、暗纹、角度扰动、角膜白纹、高光、阴影、瞳孔、裁切、暗角。

原始标签包括：procedural, 2d, eye。

原始描述线索：The logo of Beautypi :) You can see the steps on the creation process here: https://www.youtube.com/watch?v=emjuqqyq_qc

## 代码理解

这是 single image pass，无纹理输入。作者先实现一个经典 value noise，再做五层 fbm；真正的图像由多个 radial/polar mask 叠加出来。

- GLSL 行数：98
- GLSL 字节数：2262
- 主要函数名：`fbm`, `hash`, `length2`, `mainImage`, `noise`
- 关键技术：2D value noise、fbm、polar coordinates、radial mask、angular noise、superellipse highlight、procedural iris layering

### 噪声基础

`hash` 用 `fract(sin(n)*43758.5453)` 生成伪随机值，`noise(x)` 做二维网格插值，并用 `f*f*(3-2*f)` 平滑。`fbm(p)` 叠加 5 层 noise，每层乘以旋转缩放矩阵 `m`，避免纹理沿 x/y 轴太明显。

这套 noise 不复杂，但对虹膜足够，因为虹膜需要的是有方向的纤维变化，而不是真实三维结构。

### 极坐标组织虹膜

`mainImage` 先得到屏幕中心坐标 `p`，再计算：

- `r = length(p)`
- `a = atan(p.y, p.x)`

虹膜几乎所有结构都围绕 r 和 a 展开。沿半径控制瞳孔、中心黄环、外圈裁切；沿角度控制放射状纹路。代码还让 `r` 随时间轻微脉动，使眼睛有呼吸感。

### 层次叠加顺序

生成顺序很重要：

1. 蓝绿色底色。
2. `fbm(5.0*p)` 混合出第一层虹膜色差。
3. `1.0 - smoothstep(0.2,0.6,r)` 把中心混成黄色。
4. `fbm(vec2(15.0*a,10.0*r))` 生成放射暗纹。
5. `a += 0.05*fbm(20.0*p)` 轻微扭曲角度，避免纹理太规则。
6. `fbm(vec2(20.0*a,6.0*r))` 混入白色角膜/纤维高亮。
7. 外圈暗边、右上 superellipse 高光、径向阴影。
8. 黑色瞳孔和白色圆形裁切。
9. 基于屏幕四角的 vignetting。

这套流程展示了 procedural texture 的核心思路：不是一次噪声解决所有问题，而是用多个语义清晰的 mask 逐层绘制。

### 高光形状

`length2` 不是普通圆距离，而是四次方范数：

- `pow(p.x^4 + p.y^4, 1/4)`

它会生成偏方圆/柔和矩形的高光形状。再经过旋转矩阵、平移和纵向缩放，形成右上角椭圆高光，比简单圆形更像镜面反光。

## 重写简介

Beautypi 是一个 2D procedural iris shader。它用极坐标组织虹膜半径和角度，用 fbm 生成蓝绿纤维、中心黄环、暗纹和角膜白纹，再用 superellipse 高光、瞳孔 mask、外圈裁切和暗角完成 logo。它的学习价值在于展示“可识别自然纹理”往往来自清晰的层次顺序，而不是复杂几何。

## 教学拆解

1. 用 `r` 和 `a` 建立虹膜的半径/角度坐标。
2. 先铺底色，再逐层混合噪声纹理。
3. 用 `fbm(vec2(angleScale*a, radialScale*r))` 制造放射纤维。
4. 轻微扰动角度，让放射纹不显得机械。
5. 用独立 mask 做瞳孔、外圈、中心黄环和高光。
6. 最后加屏幕 vignetting，把平面纹理收束成照片感。

## 可复用技巧

- 程序虹膜优先用极坐标，而不是在 xy 里硬画条纹。
- 自然纹理的真实感来自多层 mask 顺序：颜色、暗纹、高光、裁切各司其职。
- 角度扰动是消除放射纹机械感的低成本方法。
- 四次方范数适合做更柔和、设计感更强的高光形状。
- 即使没有 3D 光照，合理的高光和暗角也能显著提升体积感。

## 局限

- 它是 2D logo 纹理，不包含眼球几何、眼睑、湿润泪膜或真实折射。
- 噪声和颜色参数为固定艺术设定，直接生成不同眼睛类型需要重新调色。
- 中心瞳孔和外圈裁切都是圆形 mask，近距离看会偏图标化。
- 动画只影响半径轻微脉动，不是完整的瞳孔收缩/眼球运动系统。

## 二次复查记录

### 学习定位

这个 shader 应该放在“2D 程序虹膜 / 极坐标自然纹理分层”这一类。它是学习程序纹理层次顺序的好样本：没有几何和贴图，只靠半径、角度、fbm、mask、高光和暗角做出可识别虹膜。

### 源码确认

源码先实现 value noise 和 5 层 `fbm`，每层用矩阵 `m` 旋转缩放，避免轴向重复。主函数计算 `r = length(p)` 与 `a = atan(p.y,p.x)`。蓝绿色底色先由 `fbm(5*p)` 混色，中心黄环由 `1 - smoothstep(.2,.6,r)` 加入。

放射纹来自 `fbm(vec2(15*a,10*r))`，之后 `a += .05*fbm(20*p)` 轻微扰动角度，再用 `fbm(vec2(20*a,6*r))` 混入白色角膜/纤维。`length2` 是四次方范数，用来做右上方偏方圆的高光。最后瞳孔、外圈裁切和屏幕 vignetting 收束画面。

### 和相邻案例的区别

它和真实眼球 shader 不同，没有角膜折射、湿润反光和眼睑；和普通抽象渐变不同，它的每层 mask 都对应虹膜语义。它适合放在“如何从自然物体拆纹理层”章节。

### 学习建议

读它时按叠加顺序逐层开关：底色、中心黄环、暗纹、角度扰动、白纹、高光、瞳孔。这个顺序比单个 noise 公式更重要，也是它最值得学习的地方。

## 质量审计记录

- 分类确认：应放在基础程序纹理/2D 自然纹理分层章节。它不是眼球渲染，而是极坐标虹膜 logo 的层级 mask 教程。
- 技术可信度：已有分析准确说明 value noise/fbm、极坐标、放射纹、角度扰动、中心黄环、superellipse 高光、瞳孔和裁切。需要避免将它归入 3D 透明眼球材质。
- 学习价值：适合讲自然纹理的语义分层。读者能学习先拆半径/角度结构，再逐层添加颜色、暗纹、高光和遮罩。
- 对照关系：可与 The Eye、程序皮肤/叶片纹理、Voronoi 细胞纹理和 logo shader 对照；本例代表 2D 极坐标自然图案。
