# Miracle Snowflakes

```yaml
id: Xsd3zf
name: Miracle Snowflakes
author: foxes
source_url: https://www.shadertoy.com/view/Xsd3zf
local_folder: assets/love-top-1000/000222-Xsd3zf-Miracle_Snowflakes
render_sample: artifacts/render-samples/Xsd3zf-Miracle_Snowflakes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色夜空里的大量雪花和发光雪点。雪花有不同尺寸、透明度和旋转角度，有的像真实冰晶六角结构，有的像模糊的远处亮点。整体是节日/冬夜氛围。

## 代码理解

Image pass 用噪声和 raymarch/raycast 混合生成多层雪花。`map(vec2 rad)` 负责生成单个雪花的二维径向/六角纹理，`distObj` 根据位置、射线和随机 seed 找到雪花距离/交点，`filterFlake` 对当前雪花做法线、光照和透明叠加。主函数在多个空间层中旋转、平移、缩放雪花，让近大远小的冰晶填满画面。

Sound pass 非常长，注释开头写了 `Katy Perry - Firework`，后面有音符常量、FM/operator 合成器、filter、pattern 和多个 instrument 函数。它不是简单音效，而是程序化重建/改编一段音乐结构。

## 重写简介

一个带程序化音乐的雪花场景 shader。它用径向噪声和多层 raycast 生成大量六角冰晶雪花，按深度和旋转叠加在蓝色夜空中，同时用长 sound pass 合成节日感音乐。

## 可复用技巧

- 单个雪花可由径向坐标、噪声和六角对称组合生成。
- 多层随机 seed、旋转和深度排序能把少量雪花函数扩展成丰富雪景。
- 透明叠加时保留远近 blur/亮度差异，能增强空间感。
- sound pass 的乐器/pattern 结构可以作为程序化音乐架构样例。

## 局限

- 源码中未看到明确许可声明。
- Sound pass 明确引用 `Katy Perry - Firework`，存在歌曲/旋律版权语境，不能当作无约束音乐素材。
- 后续分类应分开标记 procedural snowflakes 与 referenced-song shader sound。
