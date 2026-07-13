# Hexagone

```yaml
id: wsl3WB
name: Hexagone
author: BigWIngs
source_url: https://www.shadertoy.com/view/wsl3WB
local_folder: assets/love-top-1000/000192-wsl3WB-Hexagone
render_sample: artifacts/render-samples/wsl3WB-Hexagone.png
deep_status: reviewed_visual_and_code
```

## 简介

一个音乐语境的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过叠亮组合多组邻近六角，再把时间、鼠标和 cell id 映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。metadata 带 musicstream，但源码主路径没有采样音频。

## 视觉理解

截图是黑底上的六角/三角线网，白色线条叠加紫色和绿色辉光，透视上像一张向远处延伸的发光网格。左下角标记显示依赖 `musicstream`，但本地预览仍然渲染出了稳定图案。

视觉属于 psychedelic hex grid：大量重复六角坐标、XOR 形状组合和音频/时间调制共同产生闪烁的舞台灯感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入 SoundCloud musicstream。`HexCoords` 把平面坐标转换到六角网格局部坐标和 cell id，`GetSize` 为每个 cell 生成随 seed 变化的尺寸，`Hexagon` 画六角距离，`Xor` 用形状组合得到线条交叠，`Layer` 生成一层六角结构。

`mainImage` 中对 `uv` 和鼠标矩阵做旋转、缩放和多层累加，用 `iTime`、鼠标和 cell id hash 改变节奏、尺寸与颜色。`shader.json` 声明了 SoundCloud musicstream，源码也在注释里标了 Music 链接，但实际 GLSL 没有采样 `iChannel0`，因此本地预览里的重复线网就是完整的程序结构，而不是音频缺失后的降级画面。

### 教学拆解建议

- 与 Favela 对照：同样 hex cell，前者做城市插画，后者做发光图案。
- 前端能力提示应识别未采样的 musicstream，避免误判为缺媒体不可看。
- 前端源码重点跳转 `HexCoords()`、`Layer()`、平面投影段。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、音频、鼠标、键盘与交互控制。难度 3，定位：核心样本。

学习说明：

一个音乐语境的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过叠亮组合多组邻近六角，再把时间、鼠标和 cell id 映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。metadata 带 musicstream，但源码主路径没有采样音频。

学习要点：
- 这条是六角坐标发光图案案例，metadata 有 musicstream，但当前源码未实际采样音频。
- `HexCoords` 用两套错位格子选择最近六角中心，返回 cell-local 坐标和 cell id，是蜂窝图案核心。
- `Layer` 叠当前 cell 与六个邻居的六角线框，当前 `Xor` 名称更像叠亮而非真正布尔异或。
- 主函数把 ray 投到水平面，用 `p.xz` 作为二维图案坐标，再叠多层缩放和 fade 形成透视纵深。
- 颜色、尺寸和呼吸由时间与 cell id 控制，因此即使没有音频也能保留舞台式节奏视觉。

练习方向：
- 实现 `HexCoords` 并输出 cell id 随机色、cell-local 坐标和六角边界线三张图。先把六角坐标函数当成基础设施读懂，再去看颜色和舞台节奏。
- 画一个单层六角线框，再加入六个邻居叠亮，比较单 cell 与邻域结构的差别。注意当前 `Xor` 函数实际返回 `a+b`，所以视觉是线条叠亮，不是真正布尔异或。
- 把二维图案贴到水平面投影上，调相机高度和视角生成向远处延伸的网格。这个练习能把“2D honeycomb 图案”和“3D 舞台地面透视”区分开。
- 做三层不同缩放/fade 的 hex grid，观察纵深、闪烁和摩尔纹风险。线条越密，移动和缩放时越容易产生 aliasing，实际复用到 UI 背景时要控制亮度、线宽和频率。
- 用 `iTime`、鼠标 x 和 cell id hash 分别控制旋转、尺寸呼吸和颜色，做一版完全无音频依赖的节奏视觉。这样可以证明作品的主要节奏来自时间和空间组织。
- 做音频改造实验。先保持原版无音频，只用 `iTime` 驱动；再把 synthetic FFT 或音量接到层级缩放、fade 或颜色强度上，对比真正 audio-reactive 与“音乐语境动画”的差别。
- 做投影与 UI 对照。把 hex grid 分别作为水平舞台地面、全屏 2D 背景和 UI 边框纹理，记录相机投影、线宽和 fade 需要怎样调整。六角坐标核心可复用，但空间语义不同。
- 在源码能力标注里区分“声明 musicstream”和“实际没有 texture 音频采样”，避免误判为音频依赖。分类应是 hex-grid stage pattern，而不是 FFT 音频反应案例。

## 其他信息

### 可复用技巧

- `HexCoords` 是六角图案的核心，可复用于蜂窝 UI、地板网格和节奏视觉。
- XOR/差集式距离组合能让简单 primitive 产生复杂线框。
- 音频输入不要直接绑定全部结构，保留时间 fallback 可提升离线预览可用性。
- 多层缩放叠加比单层 tile 更容易形成纵深。

### 局限

- 真实效果依赖 musicstream，本地截图不能代表完整音频节奏。
- 高频线条密集，压缩或缩放后容易摩尔纹。
- 部分标签风格偏迷幻，复用到产品 UI 时需要大幅降低亮度和闪烁。

### 二次复查记录

这篇适合放在“六角坐标 / 音乐反应图案”的短案例。它的源码只有约 160 行，结构很干净：先把平面投到 hex grid，再生成邻近六角线框，最后通过相机投影、多层缩放和颜色循环做舞台感。

`HexCoords()` 是核心基础函数。它用两套错位矩形格子 `a/b` 比较距离，选最近的六角中心，返回 cell 局部坐标和 id。这个实现和 Favela 的 hex 思路相近，但用途不同：Favela 用 cell id 画城市对象，Hexagone 用 cell local distance 画发光线网。

线框由 `Layer()` 组织。它先画当前 cell 的 `Hexagon()`，再把六个邻居偏移后一起累加。函数名叫 `Xor()`，但当前实现实际是 `a+b`，所以效果更像多层线框叠亮，而不是真正布尔 XOR。`GetSize(id, seed)` 根据 cell 到中心距离和时间生成尺寸波动，制造向外扩散/呼吸感。

`mainImage()` 虽然设置了 3D 相机，但最终只是把射线打到水平面 `p=ro+rd*(ro.y/rd.y)`，再用 `p.xz` 作为图案坐标。三层循环 `i=0,1/3,2/3` 用不同 z 缩放和 `fade` 叠出纵深，颜色由 `Col(id,duv)` 随时间和屏幕半径变化。

音乐输入来自 metadata 和注释，但当前源码没有直接采样 `iChannel0`。这意味着它是“音乐语境/舞台风格”的 shader，不是必须依赖 FFT 的音频响应 shader。手册中应把它作为 hex grid 与节奏视觉设计案例，而不是作为音频采样案例。

### 质量审计记录

审计结论：这篇应归入 hex-grid stage pattern / CC BY-NC-SA planar projection / metadata-musicstream-not-sampled。它在前端应显示为“带 musicstream 元数据但源码未采样音频”的节奏视觉，而不是 FFT 音频反应案例。

教学手册中建议按图案管线讲：`HexCoords` 用两套错位格子选最近六角中心，返回 cell-local 坐标和 id；`GetSize` 根据 cell id 到中心距离、seed 和时间让每个六角呼吸；`Hexagon` 把局部坐标转成六角线框强度；`Layer` 叠当前 cell 和六个邻居。`Xor` 名字虽然叫异或，实际实现是 `a+b`，所以视觉上是线条叠亮。主函数用简单相机把 ray 打到水平面，再用 `p.xz` 作为二维图案坐标，三层缩放和 fade 形成向远处延伸的发光网格。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。metadata 有 SoundCloud `musicstream`，但当前源码没有 `texture(iChannel0,...)` 音频采样；知识库和前端能力标注应区分“媒体通道存在”和“shader 实际使用该通道”。
