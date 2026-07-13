# Malmousque

```yaml
id: fldSRB
name: Malmousque
author: XT95
source_url: https://www.shadertoy.com/view/fldSRB
local_folder: assets/love-top-1000/000154-fldSRB-Malmousque
render_sample: artifacts/render-samples/fldSRB-Malmousque.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。

## 视觉理解

截图是近景岩岸与海浪。左侧有被阳光打亮的岩壁和火焰感泡沫，右侧是低角度海面与暖色天空，画面整体有景深、暗角和轻微色差。

## 代码理解与教学拆解

### 当前代码阅读

这是四 pass 结构。Common 放 hash、fbm、三平面纹理、bump mapping、等距贴图和基础 SDF 工具。Buffer A 只计算天空：对大气球做 Rayleigh/Mie 光学深度积分，然后把天空以 equirect/cube 映射关系缓存成可采样贴图。

Buffer B 是主 raytracing pass。`terrain` 用球体、capsule 和平面 smooth union 建出岩岸，再叠加多层 triangle/noise 细节；`water` 是 y=0 附近的噪声波面。`calcPixel` 先 march 命中地形或水面，地形走三平面纹理、bump、AO、软阴影和湿润区域调色；水面走反射、折射、Beer 吸收和 Fresnel 混合，并额外用双 fbm 生成泡沫。

Buffer B 还做随机 aperture 的景深采样和 temporal accumulation。它把上一帧 `iChannel0` 与当前帧按 `taaFactor` 混合，且失焦区域累积更多，减少景深噪点。最终 Image pass 从 Buffer B 读取颜色，做轻微 chromatic aberration、vignette、色彩分级和 gamma。

### 教学拆解建议

- 把 Buffer A/B/Image 的数据流画成图，标出每个 channel 存什么。
- 从水面流程拆出反射、折射、Beer、Fresnel、泡沫五个最小实验。
- 复查材质纹理依赖和 TAA 读写关系，给前端查看器增加“按 pass 学习”的说明入口。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体。难度 5，定位：参考样本。

学习说明：

一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。

学习要点：
- 先按 pass 读工程：Common 放工具函数，Buffer A 缓存低频天空，Buffer B 做主渲染/TAA/景深，Image 只做摄影机后期。
- 天空积分昂贵但变化慢，放进 Buffer A 后主 pass 可以按方向查表，这是一种典型的 Shadertoy 预算分配策略。
- 水面可信度来自多层近似：反射、折射、Beer 吸收、Fresnel、岸边泡沫和水面法线需要分开调试。
- 岩石、湿润边缘、triplanar、bump、AO 和 soft shadow 都只在命中附近细化，避免把全部细节塞进距离场。
- 景深和 TAA 不是单独的后期装饰，Buffer B 用历史帧收敛随机光圈采样，决定了最终画面能否稳定。

练习方向：
- 第一阶段画 pass 数据流。把 Common、Buffer A、Buffer B、Image 的读写关系和每个 `iChannel` 标清，先理解天空缓存、主渲染、历史累积和最终后期分工。
- 第二阶段单独实现天空缓存。写低频天空积分/查表 pass，再让主 pass 只按 ray direction 采样天空颜色，对比实时计算与缓存查表的预算差异。
- 第三阶段拆水体五层。把反射、折射、Beer 吸收、Fresnel、岸边泡沫做成独立开关，逐项截图并标注共享的命中点、法线和水深。
- 第四阶段拆岩石与岸边。单独调 triplanar、bump、湿润边缘、AO、soft shadow 和泡沫接触区，确认岩石可信度不是距离场本身单独贡献。
- 第五阶段加入接触关系。观察浪、水面高度、岩石边缘和泡沫如何互相影响，避免水体和岩石像两个独立图层。
- 第六阶段做随机光圈和历史累积。比较无景深、单帧随机光圈、Buffer B 历史累积和最终 TAA 收敛，观察噪点、拖影与焦外稳定性。
- 第七阶段输出工程截图。导出天空缓存、主渲染未后期、TAA 收敛后、最终调色四类截图，作为教学书配图入口。
- 第八阶段整理边界。迁移前要重写通道约定；水面和岩石距离都不是严格 SDF，源码许可未明时只做方法拆解。
- 第九阶段做水岸接触剖面。沿一条穿过岩石和水面的屏幕线输出水深、泡沫、Beer 吸收、Fresnel 和岩石湿润 mask，解释海岸可信度来自接触区组织。
- 第十阶段做时间收敛测试。保存第 1、4、16、64 帧历史累积结果，比较景深噪点和拖影，说明多 pass 海岸场景为什么不能只用单帧评价。
- 第十一阶段做轻量化改写计划。列出可以保留的天空缓存、水体五层、岩石材质和 TAA 框架，以及需要替换的通道约定、素材和授权敏感实现。

### 学习拆解与前端展示补充

- 增加 coastal-pass dataflow。画出 Common、Buffer A 天空缓存、Buffer B 主渲染/TAA/DOF、Image 色差/暗角/调色的数据流和每个 channel 语义。
- 做 water-five-layer inspector。分别输出反射、折射、Beer 吸收、Fresnel、泡沫、水深、岸边接触 mask 和最终水面合成。
- 建 rock-shore material lab。拆 triplanar、bump、湿润边缘、AO、soft shadow、foam contact、岩石基础色和近表面细节开关。
- 做 convergence-and-post panel。对比第 1/4/16/64 帧、无景深、随机光圈单帧、Buffer B 累积、Image chromatic aberration/vignette/grade/gamma。
- 前端展示建议：提供 pass flow diagram、sky-cache preview、water layer toggles、shore contact profile chart、TAA frame slider、postprocess stack、resource/channel dependency badges 和“完整海岸场景工程非单一海面公式”提示。

## 其他信息

### 可复用技巧

- 天空可单独放入低频 Buffer，主 pass 只按方向采样，节省重复积分。
- 近表面才增加岩石和水波细节，可以避免远处 SDF 过慢。
- 水面可用同一命中点拆成反射、折射、Beer 吸收、Fresnel 和泡沫层。
- 景深噪声可以按失焦程度提高 temporal accumulation 权重。

### 局限

- 水面和岩石距离函数都不是严格 SDF，步进参数与场景尺度绑定。
- Buffer B 依赖前帧累积，单帧截图不会完全体现收敛质量。
- 材质纹理、天空缓存和后处理 pass 绑定较紧，拆成通用模块需要重新梳理通道约定。

### 二次复查记录

这是本批里最适合作为“完整 Shadertoy 场景工程”的案例。它不是单一技巧演示，而是把天空预计算、地形 SDF、海水反射折射、泡沫、三平面材质、景深、TAA 和后处理组合在一起。学习顺序不应从最终画面倒推所有细节，而应按 pass 拆开：Common 是工具箱，Buffer A 是低频天空缓存，Buffer B 是主渲染和时域累积，Image 是最终摄影机后期。

水体部分值得单独列为一章。代码先在同一套 raymarch 中判断命中地形还是水面，水面命中后再分成反射方向和折射方向：反射采样天空/环境，折射继续向水下 marcher 查地形，再用 Beer law 做吸收，用 Fresnel 决定反射和折射的混合。泡沫并不是物理模拟，而是在水面接近地形或岸边时用 fbm 噪声调出白色/暗色边界。这个结构很好地展示了“可信水面”通常来自多层近似，而不是单个公式。

另一个教学重点是它对噪声和采样成本的分配。天空积分很贵但变化慢，所以放进 Buffer A；景深采样会产生噪点，所以 Buffer B 读取上一帧做 temporal accumulation；岩石细节只在近表面通过 bump/triplanar 才显现，避免把所有细节塞进距离场本身。对学习者来说，这比单纯看公式更重要：复杂画面靠的是预算管理和 pass 边界。

### 质量审计记录

审计结论：这是一个完整 Shadertoy 海岸场景工程，源码没有明确统一许可证。它的学习价值不在单个海水公式，而在天空缓存、主渲染、时域累积和后处理之间的预算分配。

教学拆解应按 pass 数据流讲：Common 是工具箱，Buffer A 预计算低频天空，Buffer B 渲染岩石/水面/泡沫/DOF 并做 temporal accumulation，Image 做色差、暗角和调色。水面应拆成反射、折射、Beer 吸收、Fresnel 和泡沫五个独立最小实验。

质量边界：距离场和水面都不是严格 SDF，Buffer B 依赖历史帧收敛，通道约定复杂。手册中应把它作为完整工程案例，而不是基础海面入门。
