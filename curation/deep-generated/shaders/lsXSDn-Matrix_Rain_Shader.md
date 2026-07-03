# Matrix Rain Shader

```yaml
id: lsXSDn
name: Matrix Rain Shader
author: raja
source_url: https://www.shadertoy.com/view/lsXSDn
local_folder: assets/love-top-1000/000127-lsXSDn-Matrix_Rain_Shader
thumbnail: assets/love-top-1000/000127-lsXSDn-Matrix_Rain_Shader/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_matrix_video_overlay
draft_source: curation/generated/shaders/lsXSDn-Matrix_Rain_Shader.md
```

## 视觉判断

这是经典 Matrix digital rain 风格的视频叠加 shader。缩略图里绿色字符雨覆盖在视频人物剪影上，亮字符形成前景雨幕，暗部保留背景视频轮廓。它不是用字体纹理渲染真实字形，而是用随机小方块组成类似字符的图案，再按列向下滚动。

适合归入“Matrix rain”“视频叠加”“程序字符雨”“复古数字雨”。它对前端展示很直观，用户问“黑客帝国数字雨/绿色代码雨”时可以直接索引到这条。

原始标签：matrix。

## 代码理解

代码只有 Image pass，输入是视频 `iChannel0`。`RAIN_SPEED` 控制下落速度，`DROP_SIZE` 控制字符块尺度。`rand(co)` 是基于 dot-sin 的哈希，`rchar(outer, inner, globalTime)` 根据列、字符内部坐标和时间决定某个小格是否发亮。

主函数把屏幕分成纵向列。第一层雨通过 `rx`、`mx` 和 `ry` 计算列号、字符内部 x/y 与滚动位置，`mod(ry,15.0)` 决定是否落在字符单元内。`col = max(mod(-y,24.0)-4.0,0.0)/20.0` 让每列头部更亮，颜色从绿色过渡到白色。随后把 `position.x += 0.05` 再做第二层雨，形成错位叠加。

最后，数字雨强度乘以 `length(texture(iChannel0,uv).rgb)`，并额外叠加视频的绿色通道 `0.22 * vec4(0., texture(...).g, 0., 1.)`。因此背景视频越亮，数字雨越明显，人物剪影能影响雨幕密度。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: video `e81e...303.webm` | - |

## 重写简介

Matrix Rain Shader 是一个视频驱动的绿色数字雨叠加效果。它用哈希生成伪字符块，按列滚动两层雨幕，再用输入视频亮度调制数字雨强度，让人物剪影隐藏在代码雨后。适合作为“Matrix 数字雨”“视频亮度遮罩”“程序字符方块”的基础参考。

## 可复用技巧

- 不使用字体纹理时，也可以用小格随机点阵模拟字符。
- 每列单独随机速度和相位，数字雨会更自然。
- 用视频亮度调制雨幕强度，可以把人物/物体轮廓嵌进效果里。
- 叠两层略微错位的雨幕，比单层更有密度。

## 局限

- 伪字符不是实际字形，近看会暴露为随机小块。
- 没有 feedback 或 trailing buffer，拖尾依靠列亮度渐变近似。
- metadata 里没有显式 output id，但作为 Image pass 最终画面可正常显示。
- 视觉高度依赖绿色配色，改色需要重设亮头和背景混合。

## 后续复查重点

- 可作为 video runtime 和 Matrix rain 查询的代表样本。
- 如果要做人类学习页，建议补一张列/字符单元划分示意。
- 本地预览重点确认视频输入播放后人物轮廓能调制雨幕。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsXSDn-Matrix_Rain_Shader.md`
- Local folder: `assets/love-top-1000/000127-lsXSDn-Matrix_Rain_Shader`
- Thumbnail: `assets/love-top-1000/000127-lsXSDn-Matrix_Rain_Shader/thumbnail.jpg`
