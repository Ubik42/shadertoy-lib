# Power (Chainsaw Man)

```yaml
id: cljGR3
name: Power (Chainsaw Man)
author: panna_pudi
source_url: https://www.shadertoy.com/view/cljGR3
local_folder: assets/love-top-1000/000257-cljGR3-Power_Chainsaw_Man_
render_sample: artifacts/render-samples/cljGR3-Power_Chainsaw_Man_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。

## 视觉理解

截图是一个高完成度的 2D 动漫角色肖像：红色皮肤、浅紫头发、尖牙、绿色背景和滴落的绿色液体都由硬边色块与黑色描边构成。整体不像贴图照片，而是程序化矢量插画，边缘有轻微噪声和帧间抖动。

## 代码理解与教学拆解

### 当前代码阅读

Common pass 提供了一套 2D SDF 插画工具箱，包括圆、盒、线段、二次 Bezier、描边、遮罩和 alpha 合成。Image pass 再按“身体、后发、头部、嘴、牙齿、前发、血液/液滴、背景”的顺序分层绘制，每层先生成局部距离场，再用填充色、描边色和 mask 合成。

角色五官和头发不是模型数据。嘴部由 Bezier 曲线和三角形牙齿距离场组合，头发由大量圆形、胶囊和遮罩切出卷曲形状，血滴则由细线段与圆端点生成。背景使用 fbm 噪声扰动，让绿色底色和角色轮廓有一点手绘式不稳定。

### 教学拆解建议

- 可补一页“Common 工具箱 -> 角色图层”的流程图。
- 前端源码重点跳转 `sd_bezier_rep()`、`make_mouth()`、`make_hair_front()`、`LayerStrokedMask`。
- 标注 fan art 与 CC BY-NC-SA，知识学习和公开复用要分开处理。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。

学习说明：

一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。

学习要点：
- 用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。
- 复杂角色不一定需要纹理或模型，可由局部坐标、圆/胶囊/Bezier/mask 分层拼出。
- 黑色描边可通过同一距离场的 fill 区和 stroke 区分别着色实现。
- fbm 用在背景和坐标微扰上，能让硬边插画少一点机械感。

练习方向：
- 先只复用 Common 里的 circle、box、line、Bezier、capsule 和 alpha blend，画一个带描边的简单原创头像；先学工具箱，不从角色复刻开始。
- 按身体、后发、脸、嘴、牙齿、前发、液滴、背景的顺序逐层合成，记录每层 mask 如何遮挡下一层；复杂插画首先是图层顺序问题。
- 单独研究 `sd_bezier_rep()`：沿嘴唇曲线取得局部坐标和参数 `t`，再重复三角牙齿；输出曲线距离、局部坐标和重复单元 id。
- 用 egg、hook、Bezier、圆形裁剪和 `LayerStrokedMask` 组合头发块面，比较 smooth union 与硬 mask 的角色插画效果。
- 给 uv、stroke 宽度和背景加入少量 fbm/fwidth 抖动，观察硬边 SDF 插画如何获得手绘不稳定感；抖动要服务边缘，不要破坏角色轮廓。
- 将 fill、stroke、mask、alpha blend 四层分别显示，建立一套 2D SDF 矢量插画调试视图。
- 做一个原创角色头像改写，保留图层方法、Bezier 重复和描边系统，替换 fan-art 形象。
- 保留 CC BY-NC-SA 与 IP 风险说明；metadata 中 musicstream 不是教学主体，当前分类应按 2D SDF 插画处理。
- 做 Common 工具箱索引页：circle、box、capsule、Bezier、hook、stroke、mask、blend 每个函数配一个最小图形。复杂角色插画应先学工具，再看最终肖像。
- 建立图层顺序时间轴：背景、身体、后发、脸、嘴、牙齿、前发、血液、噪声抖动按绘制顺序列出，并显示每层 alpha。2D 插画的遮挡关系来自图层，不来自深度缓冲。
- 专项拆嘴部：显示上下唇 Bezier、曲线局部坐标、牙齿重复单元、尖牙 mask 和最终描边。`sd_bezier_rep()` 是这篇最值得单独成卡的技巧。
- 做描边稳定性测试：不同分辨率、不同 stroke 宽度、开启/关闭 `fwidth` 和噪声抖动，对比黑描边是否断裂或发毛。硬边角色插画需要稳定描边。
- 前端学习视图建议增加“原创化练习”入口：保留工具箱和图层流程，替换发型、五官和配色，帮助把 fan-art 案例转成可学习的方法。

### 学习拆解与前端展示补充

- 增加 Common-toolbox atlas。单独展示 circle、box、capsule、Bezier、hook、stroke、mask、alpha blend 等 2D SDF 插画基元。
- 做 layer-order timeline。按背景、身体、后发、脸、嘴、牙齿、前发、液滴、噪声抖动列出绘制顺序、alpha、遮挡和描边贡献。
- 建 `sd_bezier_rep` mouth debugger。显示上下唇 Bezier、曲线参数 `t`、局部坐标、牙齿重复单元、尖牙 mask、fill/stroke 和最终嘴部合成。
- 做 outline-stability panel。比较不同分辨率、`fwidth`、stroke 宽度、噪声抖动和关闭/开启手绘边缘后的黑描边稳定性。
- 前端展示建议：提供 SDF toolbox index、layer compositing toggles、Bezier local-coordinate viewer、fill/stroke/mask split、outline stability tests、originalization exercise note、CC BY-NC-SA/IP-risk badge 和“2D SDF 矢量角色插画非通用角色骨骼/贴图素材”提示。

## 其他信息

### 可复用技巧

- 用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。
- 复杂角色不一定需要纹理或模型，可由局部坐标、圆/胶囊/Bezier/mask 分层拼出。
- 黑色描边可通过同一距离场的 fill 区和 stroke 区分别着色实现。
- fbm 用在背景和坐标微扰上，能让硬边插画少一点机械感。

### 局限

- 这是对既有动漫角色的 fan art，本地理解可以，公开复用需注意角色 IP。
- 源码标注 CC BY-NC-SA 3.0，不能当作可商用训练素材处理。
- 技法偏 2D 插画构图，不是通用角色动画或骨骼系统。

### 二次复查记录

这篇适合放在“2D SDF 矢量插画 / 角色肖像”的高级案例。它的重点不是还原某个 IP，而是展示 shader 如何像矢量绘图软件一样组织复杂角色：Common pass 先提供圆、盒、线段、Bezier、胶囊、hook、alpha blend、描边渲染等工具，Image pass 再按图层顺序组合。

最值得讲的是 `sd_bezier_rep()`。它不只返回曲线距离，还返回曲线局部坐标和参数 `t`，所以 `make_mouth()` 能沿上下两条 Bezier 唇线重复三角牙齿。牙齿不是贴图，而是沿曲线切线/法线空间重复 `sd_trig_isosceles()`，这很适合教学“曲线上的局部坐标”。

头部和头发体现了 2D SDF 插画的工作方式。`make_head()` 用 egg、uneven capsule 和 smooth union 做脸和耳朵；`make_hair_back()`、`make_hair_front()` 大量使用 `sd_hook()`、Bezier 曲线、圆形裁剪和 mask，把头发切成卷曲的大块面。每层都用 `LayerStroked` 或 `LayerStrokedMask` 叠加，黑色描边来自同一个距离场的 stroke 区。

动态感处理也很克制。`mainImage()` 先用 fbm 给 uv 加轻微抖动，`Params.shift` 控制头部位移、嘴唇偏移和头发高光，`p.stroke` 里混入 `fwidth` 与噪声，让边缘既有抗锯齿又有手绘不稳定感。

手册里应把它和普通 2D 图案分开讲：这不是 pattern shader，而是“程序化插画资产”。学习收益在图层顺序、距离场描边、曲线局部重复和 alpha 合成。

### 质量审计记录

审计结论：这篇应归入 2D SDF 矢量插画/角色肖像高级案例。它的重点不是音乐可视化，也不是贴图复刻，而是用 Common 工具箱把嘴、牙齿、头发、皮肤、血滴、背景按图层组织成程序化动漫插画。

教学手册中应重点讲三件事：`sd_bezier_rep()` 返回曲线距离、曲线局部坐标和参数 `t`，让牙齿能沿唇线重复；`LayerStroked`、`LayerStrokedMask` 把同一个距离场拆成填充和黑色描边；`Params.shift`、`fwidth` 和 fbm 噪声给硬边插画加入轻微抖动和手绘边缘。这个案例适合放在基础 2D SDF 图形之后，作为“shader 可以像矢量插画软件一样画角色”的样本。

质量边界：源码 CC BY-NC-SA 3.0，角色属于 fan art，公开复用还涉及 IP 风险。metadata 声明了 SoundCloud `musicstream`，但当前源码搜索没有看到对 `iChannel0` 的实际采样；前端应把它标成声明资源/运行能力信息，教学主体仍按 2D SDF 插画处理。
