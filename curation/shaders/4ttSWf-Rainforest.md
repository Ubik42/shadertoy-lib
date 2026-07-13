# Rainforest（历史整理卡）

```yaml
id: 4ttSWf
name: Rainforest
author: iq
source_url: https://www.shadertoy.com/view/4ttSWf
local_folder: assets/love-top-1000/001336-4ttSWf-Rainforest
render_sample: artifacts/render-samples/4ttSWf-Rainforest.png
deep_dive: curation/deep-dives/4ttSWf-Rainforest.md
current_deep_note: curation/deep-generated/shaders/4ttSWf-Rainforest.md
rights_notes: 源码注释包含严格的复用和 AI 训练限制；本地阅读笔记可以保留，训练、公开数据集、再分发或商业派生需要单独过滤或授权。
needs_deep_dive: true
```

这是一张早期手写知识卡，保留用于追溯最初的整理方式。当前权威版本请看 `curation/deep-generated/shaders/4ttSWf-Rainforest.md`。

## 重写简介

这是一个程序化山地雨林场景：多层绿色山坡、远处崖壁、柔和云层和暖色阳光共同组成电影感自然画面。Image pass 主要从 Buffer A 取图并加轻微暗角；真正的场景渲染集中在 Buffer A 中完成，包括地形、树冠近似、云、光照、调色和重投影平滑。

## 视觉分类

- 程序化自然景观
- 雨林/山谷
- 近似体积云
- 电影感地形光照
- 远景植被近似

## 技术分类

- Buffer A + Image 的多 pass 结构
- 高度场地形追踪
- 噪声解析导数
- 椭球体近似树冠
- 时间平滑/重投影
- 末端暗角后处理

## 代码在做什么

Image pass 很小，只负责采样 `iChannel0` 并加 vignette。这说明主要渲染都在 Buffer A。

Buffer A 内部包含相机、hash/noise、解析噪声导数、地形高度、树冠距离近似、云密度、天空和主渲染逻辑。树并不是模型，也不是独立的植物资源，而是用椭球 SDF 加噪声扰动，在远距离读成森林冠层。

这个 shader 的质量很大程度依赖反馈。Buffer A 会读取上一帧结果和相机信息，把当前帧与历史帧做重投影混合，降低噪声和走样。因此只看第一帧容易低估最终稳定画面。

## 可复用做法

- 把昂贵场景渲染放进 buffer，Image pass 只做合成和后处理。
- 对程序地形使用解析导数，避免粗糙的差分法线。
- 用大体块和噪声近似远景植被，而不是构造真实树模型。
- 用重投影或时间累积平滑复杂 raymarch 场景。

## 适合学习什么

适合学习大型程序自然场景如何组织：地形、植被、云、大气、光照和时间平滑如何放在一个场景渲染器里协同工作。由于源码带明确限制，它只适合本地阅读理解和分类学习，不适合作为训练样本或公开复用素材。

## 本地渲染复查

本地预览可以得到绿色山地雨林、云层天空和强烈日照的画面。由于存在时间平滑，稳定截图需要等待短暂收敛。
