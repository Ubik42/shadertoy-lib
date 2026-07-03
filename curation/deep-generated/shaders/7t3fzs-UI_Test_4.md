# UI Test 4

```yaml
id: 7t3fzs
name: UI Test 4
author: yasuo
source_url: https://www.shadertoy.com/view/7t3fzs
local_folder: assets/love-top-1000/000135-7t3fzs-UI_Test_4
thumbnail: assets/love-top-1000/000135-7t3fzs-UI_Test_4/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sci_fi_ui_sound
draft_source: curation/generated/shaders/7t3fzs-UI_Test_4.md
```

## 视觉判断

画面是黑底白线的科幻 HUD/UI 版式：中心有圆环、刻度、旋转指示和数字读数，左右分布条形码、折线图、滑杆、随机点线和边框装饰。整体更像影视 HUD 动效实验，而不是可交互应用界面。

原始标签包括：ui, cineshader。缩略图里所有元素都由线条、矩形、圆环和数字段组成，没有外部图片。

## 代码理解

Image pass 是一个 836 行的程序化 2D UI 绘制器。开头用 `B()`、`Tri()`、`DF()`、`S()` 等宏定义基础 SDF/抗锯齿工具；随后实现七段数码管字符 `seg0..seg9()` 和 `drawFont()`。中后段再组合出 `barCode()`、`circleUI()`、`mainWave()`、`graph()`、`scifiUI()`、`triAnimatin()`、`randomDotLine()`、`slider()`、`bg()` 等 UI 模块。

`mainImage()` 的逻辑是标准的 SDF 合成：先画背景网格，再分别计算 wave、中心圆环、小圆、图表、条码、滑杆和右侧面板的距离场，用 `min()` 合并形状，用 `mix()` 和 `smoothstep()` 把距离转换成白色线条。

Sound pass 只有 9 行：`mainSound()` 根据 `time` 和 `samp` 生成极低音量正弦信号，`volume = 0.01`。它更像 sound pass 管线测试，不参与 HUD 画面驱动。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

一个纯 GLSL 的科幻 HUD 组件库式 shader。它通过解析几何和 SDF 组合出多块 UI 面板，同时附带一个很轻的 sound pass 测试音频输出。

## 可复用技巧

- 用 SDF 宏统一矩形、三角形、圆环和扇形，方便保持线宽一致。
- 七段数码管可以拆成可复用字符函数，适合 HUD、仪表盘和假数据界面。
- UI 组件先各自返回距离，再在主函数中用 `min()` 合并，是维护大 HUD 的常见写法。
- 独立 sound pass 可以作为本地 sound 支持的轻量 smoke 样本。

## 局限

- 画面没有真实数据模型，所有图表和读数都是时间/hash 驱动的装饰。
- Sound pass 音量极低且不驱动画面，不能当作音乐可视化样本。
- 代码行数大，组件没有模块文件拆分；学习时应按函数块拆开看。

## 后续复查重点

- 在前端详情页给该类 UI shader 增加源码函数快速跳转。
- 对 sound pass 做一次听感抽检，确认本地 WebAudio 输出不是静音。
- 可把 `drawFont()` 和 `circleUI()` 抽成 UI SDF 学习条目。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7t3fzs-UI_Test_4.md`
- Local folder: `assets/love-top-1000/000135-7t3fzs-UI_Test_4`
- Thumbnail: `assets/love-top-1000/000135-7t3fzs-UI_Test_4/thumbnail.jpg`
