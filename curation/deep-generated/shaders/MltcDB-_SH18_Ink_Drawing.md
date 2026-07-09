# [SH18] Ink Drawing

```yaml
id: MltcDB
name: [SH18] Ink Drawing
author: lnae
source_url: https://www.shadertoy.com/view/MltcDB
local_folder: assets/love-top-1000/000119-MltcDB-_SH18_Ink_Drawing
thumbnail: assets/love-top-1000/000119-MltcDB-_SH18_Ink_Drawing/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_portrait_ink_npr_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一尊女性半身像，整体像蓝黑墨水画在浅色纸面上。面部、头发、眉眼、鼻梁和肩部都有清晰的雕塑结构，但最终不是写实 PBR，而是通过墨色块、轮廓线、纸张噪声和白色高光表现成 NPR ink drawing。背景也不是纯白，而是带轻微纤维/水渍感的纸面。

这个 shader 的亮点是“先认真做 3D SDF 肖像，再把渲染风格压成墨线”。它用大量 ellipsoid/sphere/smoothmin 组合出头部、发髻、五官、脖子、肩部和胸像；`colorVariation` 在几何距离计算时顺便标记哪些区域应该更黑，例如头发、眉毛、眼睛、睫毛；渲染阶段再用 outline、shadow、specular 和 fbm 纸纹把形体转成插画。

它适合放在“SDF 角色肖像与 NPR 风格化”章节。学习重点是如何让几何细节、材质分类和最终风格互相配合。

它没有外部媒体依赖。

## 代码理解

`distScene(vec3 pos, out float colorVariation)` 是整幅画的核心。它返回场景距离，同时通过 `colorVariation` 累积墨色区域。开头整体绕 y/xz 缓慢旋转，让头像有轻微动态：

```glsl
pos.xz = rot(1.5 * sin(0.25 * iTime)) * pos.xz;
pos.y += 0.35;
colorVariation = 0.;
```

脸部主形体从球开始，后脑和头发用另一个球 smoothmin 进去。头发先用球面角度生成噪声：

```glsl
float f = acos(p.z / 0.16);
float angle = atan(p.y, p.x);
float hair = -100. * (length(p) - 0.16)
           - noise2(50. * vec2(angle + 0.01 * sin(50. * f), 0.25 * f));
colorVariation += smoothstep(0.25, 0.75, hair);
dist -= 0.002 * smoothstep(0., 1., 0.5 * hair);
```

这一步不仅让头发变黑，还把距离轻微向内外扰动，产生毛发边缘。

发髻/卷发部分使用极角分段。`div = 2*PI/18` 把角度分成 18 份，`c=floor(angle/div)` 得到段号，再把坐标折回一个扇区并旋转，最后用小球/管状距离生成一束束卷发：

```glsl
angle = mod(angle, div) - 0.5 * div;
p.x = r * cos(angle);
p.y = r * sin(angle);
p.xy = abs(p.xy);
float distHair = length(p.xy - vec2(...)) - 0.01 + att;
```

五官和身体是大量局部 SDF：鼻子用 `distEllipsoid`，眼眶用 smoothmax 从头部挖凹，眉骨和眉毛是旋转 ellipsoid，眼睛是小球和减法，嘴唇由几段 ellipsoid 和挖空组成，耳朵是 ellipsoid 加内部空洞，肩部和胸像是球/平滑体组合。

`smoothmin/smoothmax/smoothabs` 是造型关键：`smoothmin` 让不同部件融合成雕塑；`smoothmax` 用来挖洞或切割，例如眼窝、耳洞、胸像截面；`smoothabs` 做左右对称但保留平滑中线。

渲染阶段先生成纸色：

```glsl
vec3 col = 0.95 - 0.025 * vec3(smoothstep(0.6, 0.3, fbm2(75. * uv)));
vec3 ink = vec3(0.15, 0.2, 0.3);
```

raymarch 命中后，如果 `colorVariation` 高，就把纸色混向墨色。轮廓线不是几何边缘检测后处理，而是在 march 过程中记录“距离开始变大但仍靠近表面”的最小值：

```glsl
if(dist > prevDist && dist < EPSOUT) {
    outline = min(outline, dist);
}
```

随后 `outline` 经过 fbm 扰动和平滑，混入墨色，形成手绘边缘。白色高光是一个简化 specular，经 fbm 打碎后混向白色；阴影由 `getShadow` sphere trace 到 light，结果同样经过噪声平滑后压成墨色。

## 重写简介

一个 SDF 肖像转墨水画的 NPR shader。它用平滑球体、椭球、切割和重复扇区构建女性半身像，把头发、眉眼、睫毛等墨色区域通过 `colorVariation` 从距离函数内部带出来；渲染阶段用纸张 fbm、march 轮廓记录、噪声扰动、简化高光和阴影，把 3D 雕塑压成蓝黑墨线插画。

在学习地图里，它是“角色 SDF 与非真实感渲染结合”的案例。它说明 NPR 不是只在最后加滤镜，几何阶段就可以为墨色、线条和风格做准备。

## 教学拆解

建议按七步读：

1. 先读 `distScene` 的大形体顺序：头、头发、鼻子、脖子、肩、五官。
2. 再读 `colorVariation`，理解哪些几何局部会被标记成墨色。
3. 再读头发的角度分段，学习如何用极角重复做卷发。
4. 再读 `smoothmin/smoothmax`，区分融合和挖空。
5. 再读 raymarch 中的 `outline` 记录，理解轮廓线不是简单 Sobel。
6. 再读纸张 `fbm2`、高光和 shadow，理解 NPR 明暗如何被噪声打散。
7. 最后把 `col = 0.75 * vec3(s/STEPS)` 之类调试思路打开，观察几何和风格的关系。

练习时可以先把 `colorVariation` 固定为 0，只看白色雕塑；再只保留眼眉部分的 variation，观察局部墨色如何改变角色神态。

## 可复用技巧

- 角色 SDF 可以用大量小 ellipsoid 平滑组合，而不是只靠一个复杂公式。
- 几何函数可以额外输出材质/墨色权重，服务后续 NPR。
- 头发、睫毛等细节适合用角度重复和噪声扰动生成。
- march 过程中的局部距离趋势可以用来做轮廓线。
- 纸张纹理、阴影和高光都应带一点噪声，才像手绘而不是硬 CG。

## 局限

- 肖像由手工 SDF 参数堆叠，换脸或重用需要大量调参。
- 轮廓线依赖 raymarch 距离行为，不如几何边/曲率线稳定可控。
- 没有真实笔触方向场，墨线主要来自轮廓和材质块。
- 单 pass 完成所有内容，高分辨率下复杂 SDF 和 shadow 会有成本。

## 二次复查记录

这个条目是教学手册里非常重要的 NPR 案例，因为它证明风格化不只是后处理。`distScene` 在构建头像时同步输出 `colorVariation`，头发、眉眼、睫毛等部位从几何阶段就被标记成墨色权重；最终渲染只是把这些权重转成纸面上的蓝黑墨块。

它也适合讲“手工 SDF 角色”的现实成本。脸、鼻、耳、嘴、肩、发髻都由大量 ellipsoid、sphere、smoothmin、smoothmax 和局部坐标变换堆出来，视觉很生动，但可迁移性低。手册里要把它定位成高级造型案例，而不是通用角色生成模板。

独特亮点是 march 过程中的轮廓记录：当距离开始变大但仍处在 `EPSOUT` 附近时，把这个局部趋势作为 outline 候选。它不是屏幕空间 Sobel，也不是 mesh 边线，而是利用 sphere tracing 过程中已经得到的距离变化，形成一种和 SDF 表面更贴合的墨线。纸纹、高光和阴影再被 fbm 打散，整体才从“蓝色雕塑”变成“墨水画”。

## 质量审计记录

- 分类确认：应归入风格化/插画/NPR 与 SDF 角色肖像章节。它不是后处理滤镜，而是几何造型阶段就输出墨色权重。
- 技术可信度：已有分析准确覆盖手工 SDF 肖像、`colorVariation`、头发角度重复、smoothmin/smoothmax、march outline、纸纹、高光和阴影噪声化。需要提示可迁移性低但教学价值高。
- 学习价值：适合讲“风格信息前置”。读者能学到 NPR 可以从距离函数、材质权重、轮廓记录和纸面纹理共同完成。
- 对照关系：可与 Eve 角色、SDF 静态雕塑、像素艺术 pipeline 和普通 Sobel 描边对照；本例代表角色 SDF 与墨线风格深度耦合。
