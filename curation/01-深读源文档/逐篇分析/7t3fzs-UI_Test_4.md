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
```

## 简介

一个纯 GLSL 的科幻 HUD 组件库式 shader。它通过解析几何和 SDF 组合出多块 UI 面板，同时附带一个很轻的 sound pass 测试音频输出。

## 视觉理解

画面是黑底白线的科幻 HUD/UI 版式：中心有圆环、刻度、旋转指示和数字读数，左右分布条形码、折线图、滑杆、随机点线和边框装饰。整体更像影视 HUD 动效实验，而不是可交互应用界面。

原始标签包括：ui, cineshader。缩略图里所有元素都由线条、矩形、圆环和数字段组成，没有外部图片。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率

函数 f绘制HUD(像素坐标, 时间, 分辨率):
    uv = (像素坐标 - 0.5*分辨率.xy) / 分辨率.y
    [1] 背景距离 = f周期十字网格(uv)
    颜色 = f按像素宽度覆盖(背景距离, 灰色)
    波形距离 = f五条时间驱动正弦线并集(uv)
    颜色 = f覆盖(波形距离, 白色)
    [2] HUD距离 = f边框角标(uv)
    HUD距离 = f并集(HUD距离, f多层旋转圆盘与双数字(uv))
    HUD距离 = f并集(HUD距离, f四角小圆盘(uv))
    HUD距离 = f并集(HUD距离, f20行条形图(uv))
    HUD距离 = f并集(HUD距离, f滚动条码(uv))
    HUD距离 = f并集(HUD距离, f双滑杆(uv))
    [3] 颜色 = f按分辨率抗锯齿覆盖(HUD距离, 白色)
    颜色 = f叠加右侧双圆底座与旋转弧段(颜色)
    输出 不透明颜色

函数 f生成声音(采样编号, 时间):
    抖动时间 = fract(sin(时间*100)) * 0.1
    [4] 双声道 = sin(采样编号 * 2.5 * 抖动时间)
    返回 双声道 * 0.01
```

### 逻辑梳理

1. 工程只有互不读写的 Image 与 Sound 两个 Pass；没有纹理、Buffer、反馈或鼠标通道。
2. Image 先把屏幕变成以中心为原点、以屏幕高度为单位的等比坐标，所有组件都在该坐标中平移、镜像、旋转和周期折叠。
3. `B`、`Tri`、圆距离和 `DF` 极坐标折叠构成底层距离基元；`min` 做并集，`max` 做裁切或交集，`abs(d)-w` 把实体距离改成描边。
4. 中央 `circleUI` 组合多组不同角速度的刻度、弧段、三角指针、圆环和两个时间数字；每帧无状态地由 `iTime` 重算。
5. `graph` 固定循环 20 次画水平条，`mainWave` 固定计算 5 条曲线；`circleUI` 固定调用两次 `drawFont`，每次只分派一个 `seg0..seg9`。
6. `mainImage` 依次覆盖背景、波形、主 HUD、右侧底座与弧段；Sound 仅按 `samp/time` 产生低音量信号，不驱动画面。

### 关键算法

**1. 周期折叠把一个十字复制成背景网格。** `bg` 用 `mod(p,0.3)-0.15` 折回单元格，再取横竖细盒距离的 `min`。它每片元调用一次，没有循环；删除该层只会得到纯黑背景，前景 HUD 结构不变。

**2. 大型 HUD 仍遵守距离组件接口。** 本例对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)：各组件返回一个标量距离，主函数以 `min` 合并。`circleUI` 内部多次保存/恢复局部坐标，`DF` 将极坐标按段数折叠，再用盒距离生成重复刻度；这些场只保证零等值线和组合效果，不应直接当三维安全步长。

**3. 覆盖率宽度随分辨率缩放。** 宏 `antialiasing(1.0)` 返回 `1/min(width,height)`，`S(d,b)` 再用 `smoothstep(像素宽度,b,d)`。多数调用的两条边顺序是反向的，用来让负距离区域趋近 1；`mainWave` 传 `b=-0.005`，会比零阈值线获得不同宽度。

**4. Sound 是独立的非平稳采样函数。** `mainSound` 每个音频样本调用一次 `sin` 生成相同左右声道；频率因 `fract(sin(time*100))*0.1` 快速变化，最后乘 `0.01`。它没有停止条件、反馈或与 Image 的共享状态，唯一时间推进由宿主依次请求样本。

### 难点效果怎样形成

- 科幻密度来自多种角速度和段数叠加：8/10/12/16/24/32 段刻度与若干裁切圆弧同时旋转，中心却共享同一局部原点。
- “仪表数据”由 `mod(iTime*k,10)`、hash 与正弦生成；七段字、条图、条码和滑杆只是视觉组件，不代表真实输入。
- 线宽一致性主要依靠统一距离到覆盖率转换，但部分基元经过缩放后没有补偿距离，严格线宽会随组件局部缩放变化。
- 删除 `circleUI` 会失去画面中心的主视觉和双数字，但四角小圆、图表、条码、滑杆与背景仍保留；删除 Sound 对任何画面像素都没有影响。

## 其他信息

### 可复用技巧

- 让每个 HUD 组件返回距离，再由主函数统一并集和着色。
- 极坐标折叠适合重复刻度、弧段和旋转仪表结构。
- 七段数字可作为无纹理的动态读数模块。

### 局限

- 所有图表和读数均为时间/hash 装饰，没有真实数据或交互状态。
- 局部缩放后未统一补偿距离，组件间线宽并非严格物理一致。

### 当前代码阅读

Image pass 是一个 836 行的程序化 2D UI 绘制器。开头用 `B()`、`Tri()`、`DF()`、`S()` 等宏定义基础 SDF/抗锯齿工具；随后实现七段数码管字符 `seg0..seg9()` 和 `drawFont()`。中后段再组合出 `barCode()`、`circleUI()`、`mainWave()`、`graph()`、`scifiUI()`、`triAnimatin()`、`randomDotLine()`、`slider()`、`bg()` 等 UI 模块。

`mainImage()` 的逻辑是标准的 SDF 合成：先画背景网格，再分别计算 wave、中心圆环、小圆、图表、条码、滑杆和右侧面板的距离场，用 `min()` 合并形状，用 `mix()` 和 `smoothstep()` 把距离转换成白色线条。

Sound pass 只有 9 行：`mainSound()` 根据 `time` 和 `samp` 生成极低音量正弦信号，`volume = 0.01`。它更像 sound pass 管线测试，不参与 HUD 画面驱动。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |

### 教学拆解建议

- 在前端详情页给该类 UI shader 增加源码函数快速跳转。
- 对 sound pass 做一次听感抽检，确认本地 WebAudio 输出不是静音。
- 可把 `drawFont()` 和 `circleUI()` 抽成 UI SDF 学习条目。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。

学习说明：

一个纯 GLSL 的科幻 HUD 组件库式 shader。它通过解析几何和 SDF 组合出多块 UI 面板，同时附带一个很轻的 sound pass 测试音频输出。

学习要点：
- 用 SDF 宏统一矩形、三角形、圆环和扇形，方便保持线宽一致。
- 七段数码管可以拆成可复用字符函数，适合 HUD、仪表盘和假数据界面。
- UI 组件先各自返回距离，再在主函数中用 min() 合并，是维护大 HUD 的常见写法。
- 独立 sound pass 可以作为本地 sound 支持的轻量 smoke 样本。

练习方向：
- 第一阶段抽底层 SDF primitive。把矩形、三角形、圆环、扇形、极坐标刻度和虚线函数拆出来，统一线宽、圆角、抗锯齿尺度、像素对齐和坐标单位；每个 primitive 单独预览。
- 第二阶段做七段数字模块。用 `seg0..seg9/drawFont` 画仪表读数，接入时间/hash 生成假数据，并明确标注这是装饰数据，不是真实业务或传感器模型。
- 第三阶段拆 HUD 组件。把 `circleUI`、`slider`、`graph`、`barCode`、`randomDotLine`、`mainWave` 分成独立函数，每个组件返回 distance、alpha、颜色和优先级；用同一预览网格测试尺寸和可读性。
- 第四阶段建立布局和层级。主函数用 `min()`、alpha 覆盖、颜色优先级和局部坐标合成完整 HUD，检查组件遮挡、线宽一致性、文字可读性和小屏缩放。
- 第五阶段加入状态/假数据控制。给仪表、图表、滑条和圆环分别接入时间曲线、hash 随机和手动参数，学习图形组件与数据源应解耦。
- 第六阶段单独检查 Sound pass。听/看轻量正弦输出，把它标为 sound 支持 smoke test，而不是音乐可视化或画面驱动音频；前端应显示独立 sound pass。
- 第七阶段做工程化迁移练习。把 SDF primitive、数据源、布局系统和主题色拆开，保留函数跳转索引和组件命名；避免一个巨型 shader 函数难以维护。
- 最后把它作为 procedural HUD component library：可复用的是 SDF UI 基元、七段数字、组件合成和数据解耦，不是具体科幻装饰数字。

### 学习拆解与前端展示补充

- 增加 HUD primitive atlas。单独预览矩形、三角形、圆环、扇形、极坐标刻度、虚线、像素对齐和抗锯齿宽度。
- 做 seven-segment-font inspector。显示 `seg0..seg9`、`drawFont()`、数字组合、时间/hash 假数据和七段字在不同缩放下的可读性。
- 建 component-return-distance panel。拆出 `barCode`、`circleUI`、`mainWave`、`graph`、`slider`、`randomDotLine` 的 distance、alpha、颜色和合成优先级。
- 做 sound-smoke-test panel。显示 sound pass 低音量正弦波形、音量、是否播放、与画面无驱动关系，并标注它不是音乐可视化。
- 前端展示建议：提供 function-jump index、HUD component toggles、distance/alpha debug tabs、fake-data source controls、layout overlap checker、sound pass monitor、license-unknown badge 和“程序 HUD 组件库非真实数据交互应用”提示。

### 既有其他信息

### 可复用技巧

- 用 SDF 宏统一矩形、三角形、圆环和扇形，方便保持线宽一致。
- 七段数码管可以拆成可复用字符函数，适合 HUD、仪表盘和假数据界面。
- UI 组件先各自返回距离，再在主函数中用 `min()` 合并，是维护大 HUD 的常见写法。
- 独立 sound pass 可以作为本地 sound 支持的轻量 smoke 样本。

### 局限

- 画面没有真实数据模型，所有图表和读数都是时间/hash 驱动的装饰。
- Sound pass 音量极低且不驱动画面，不能当作音乐可视化样本。
- 代码行数大，组件没有模块文件拆分；学习时应按函数块拆开看。

### 二次复查记录

这条适合放在“程序 HUD 组件库”的章节。Image pass 不是单个图形，而是一组 SDF UI 组件：`B` 画矩形距离，`Tri` 画三角形/箭头，`DF` 做极坐标重复刻度，`seg0..seg9` 和 `drawFont()` 画七段数字。后面的 `barCode`、`circleUI`、`mainWave`、`graph`、`slider` 等都围绕这些 primitive 组合。

主函数展示了典型 HUD 合成方式：每个组件返回距离场，主函数把组件放到不同位置，用 `min`/覆盖逻辑合并，然后用 `smoothstep` 转成白色细线。这里没有真实数据模型，所有读数和图表都由时间、hash 和三角函数驱动，因此教学重点应是 UI 造型语言，而不是应用交互。

Sound pass 很轻，只输出低音量正弦，功能上更像本地 sound 管线 smoke test。手册里应把它标成“带 sound pass 的 UI 样本”，但不要误导成音乐可视化。改写时可先抽 `drawFont()`、`circleUI()` 和 `slider()` 三个模块，做成可复用 HUD primitive。

### 质量审计记录

审计结论：这是大型程序化科幻 HUD 组件库式 shader，附带极轻 sound pass 管线测试。源码没有明确统一许可证。它应放在 systems.shader-app-game-ui / procedural HUD components 节点，而不是音乐可视化。

教学拆解应按组件库读：底层 SDF 宏统一矩形、三角形、圆环和扇形；`seg0..seg9/drawFont` 提供七段数字；`barCode/circleUI/mainWave/graph/slider/randomDotLine` 等模块各自返回距离场；`mainImage` 用 `min`、覆盖和 `smoothstep` 合成白线 HUD。Sound pass 只是低音量正弦 smoke test，用于确认本地音频链路。

质量边界：没有真实数据模型或交互状态，图表和读数都是时间/hash 装饰；代码组件未模块化，学习时应拆函数块。手册中应把 `drawFont`、`circleUI`、`slider` 抽成可复用 HUD primitive。
