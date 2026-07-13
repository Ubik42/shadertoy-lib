# Expansive Reaction-Diffusion

```yaml
id: 4dcGW2
name: expansive reaction-diffusion
author: Flexi
source_url: https://www.shadertoy.com/view/4dcGW2
local_folder: assets/love-top-1000/000954-4dcGW2-_expansive_reaction-diffusion
thumbnail: assets/love-top-1000/000954-4dcGW2-_expansive_reaction-diffusion/thumbnail.jpg
render_sample: artifacts/render-samples/4dcGW2-_expansive_reaction-diffusion.png
deep_status: reviewed_visual_and_code_expansive_reaction_diffusion
```

## 简介

这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜组织和湿润裂纹的图案。

## 视觉理解

缩略图像紫蓝色的细胞泡沫或显微组织切片：大块圆润细胞彼此挤压，边界处有细小裂纹和脉络，中间偏暖的金色光斑像从表面凹凸处被照亮。它不是普通 Voronoi 静态图案，边界有生长、扩张、破裂和多尺度细胞嵌套的感觉。视觉重点是反应扩散图案经过梯度位移和假光照后，形成类似湿润膜、细胞组织、油膜泡沫的表面。

本地自动截图曾输出近似纯蓝，说明 settle 帧数或反馈顺序没有跑出图案。这个 shader 的图案需要 Buffer A 反馈多帧生长，再经过 B/C blur 和 Image 着色。首帧或短时间预览不能代表最终形态。

## 代码理解与教学拆解

### 当前代码阅读

结构是一个非常清晰的多 buffer 反馈模拟：

- Buffer A：主 reaction-diffusion loop，保存红通道状态并更新。
- Buffer B：水平 9-tap Gaussian blur。
- Buffer C：垂直 9-tap Gaussian blur。
- Buffer D：当前只保存鼠标历史的小区域，注释为 not used yet / 8 channel feedback。
- Image：根据状态场和模糊梯度做位移、重着色和假光照。

Buffer B/C 是扩散层。B 对 Buffer A 做水平 9-tap blur，权重为 `0.05, 0.09, 0.12, 0.15, 0.16, ...`；C 再对 B 做同样权重的垂直 blur。两次一维卷积合起来近似 9x9 Gaussian diffusion，但采样数从 81 次降到 18 次。这是反应扩散、模糊扩散和形态模拟里非常实用的 separable blur。

Buffer A 读取模糊后的 `iChannel1`，并计算红通道梯度：`dx = blur(uv+d) - blur(uv-d)`，`dy` 同理。然后它用 `uv_red = uv + vec2(dx.x, dy.x) * pixelSize * 8` 改变采样位置。这个步骤叫 morphological expansion 更准确：红通道不是只在原地反应，而是沿模糊场梯度被推开，让图案边界膨胀、挤压，形成细胞状边缘。

真正的反应更新很短：`new_red` 从上一帧红通道采样开始，加一点噪声扰动和随机衰减，再减去“模糊红通道与原红通道差值”的一部分。模糊场代表扩散后的浓度，原场代表局部浓度，两者差值就类似一个低成本 Laplacian / diffusion reaction 项。它没有完整 Gray-Scott 的两种化学物质方程，但视觉上产生 Turing pattern 类似的斑块、泡状边界和细密纹理。

鼠标部分通过 `vortex_pair_warp` 扰动 uv：它根据当前鼠标和上一帧鼠标差，构造两个相反方向的旋涡 warp。这样用户拖动时不是直接画颜色，而是把已有反应扩散图案扭转、撕开。Buffer D 保存鼠标位置，是为了让 Buffer A 的 `mouseDelta()` 能读到上一帧鼠标状态。

Image pass 把红通道状态变成有体积感的表面。它同时读取模糊梯度和原图梯度，把红通道梯度当作 displacement vector；局部光照根据鼠标位置和 displacement 计算一个高次方 light；最终把红通道映射到蓝紫色调，并在低红值区域混入暖色高光。缩略图中的“显微镜细胞膜凹凸感”主要来自这个梯度位移和假光照，而不是 simulation 状态本身直接显示。

### 教学拆解

### 1. 反应扩散和普通噪声纹理的区别

普通噪声纹理是一次性生成；反应扩散是状态随时间演化。这里的红通道会被上一帧、模糊场、噪声扰动和衰减共同更新，所以图案会生长、扩张、竞争。学习时不要只看 Image pass 的颜色，应该看 Buffer A 红通道如何逐帧改变。

### 2. 为什么要拆成水平/垂直 blur

扩散需要邻域平均。如果直接做 9x9 卷积，每像素要 81 次采样；拆成水平 9 tap 和垂直 9 tap，只要 18 次采样就得到近似效果。对实时 feedback simulation 来说，这是稳定成本的关键。B/C 两个 pass 也让你能单独观察扩散前后的状态。

### 3. 梯度驱动的 morphological expansion

`uv_red = uv + gradient * pixelSize * 8` 是这个 shader 最独特的地方。普通反应扩散只在固定格点上更新浓度；这里先用模糊场梯度移动采样坐标，等于让图案边界沿自身形态推开。于是大细胞会变圆润，小裂纹会在边界处拉长，图案更像“被组织力挤压的膜”，而不是纯数学斑点。

### 4. Turing pattern 近似来自哪里

代码里没有显式 A/B 两种化学物质的 Gray-Scott 方程，但 `blurred - original` 扮演了扩散差分项。加上噪声衰减和 clamp，系统会在局部增长、扩散平滑、边界竞争之间达到动态平衡。视觉上形成 Turing pattern 常见的斑块、细胞和迷宫纹。

### 5. Image pass 为什么看起来像有凹凸

最终颜色不是直接 `vec4(red)`。Image pass 对红通道和 blur 都求梯度，梯度越强的边界位移越大；光照用 displacement 后的位置到鼠标光源的距离做高次方 falloff；颜色把红通道映射成蓝紫，再把局部高光混入暖金色。这样图案边界会有凹凸和湿润高光。

### 6. 鼠标不是画笔，而是扰动流场

`vortex_pair_warp` 用鼠标移动方向构造一对相反旋涡，对 uv 做局部旋转混合。拖动鼠标时，图案会被卷动而不是被涂抹。这个交互设计比直接添加颜料更适合展示反馈系统的活性。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。

学习说明：

这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜组织和湿润裂纹的图案。

学习要点：
- 大核扩散优先拆成 separable blur，水平/垂直分 pass 方便调试。
- 反应扩散状态用 feedback buffer 保存，Image pass 专注材质化。
- 模糊场梯度可以驱动采样坐标，制造形态扩张和边界挤压。
- 简化 Turing pattern 不一定要完整 Gray-Scott，blur-original 差值也能形成有用的视觉反应项。

练习方向：
- 第一阶段先拆 blur 管线。Buffer A 保存红通道状态，Buffer B 做水平 9-tap Gaussian blur，Buffer C 做垂直 blur，分别显示原始场、水平模糊和完整模糊结果。
- 第二阶段实现低成本反应项。用 `blurred - original` 作为扩散/反应驱动，再加入噪声衰减、reaction 系数、clamp 和边界处理；记录图案从噪点到细胞泡沫的增长过程。
- 第三阶段加入鼠标历史。Buffer D 只保存鼠标历史小区域或扰动种子，观察鼠标不动、快速拖动、reset 后如何影响局部生长；把交互输入和模拟状态分开显示。
- 第四阶段实现 expansive 梯度位移。用模糊场梯度偏移采样坐标，比较普通差分反应、带梯度扩张、静态噪声纹理和 Gray-Scott 风格图案的差异；确认“扩张感”来自采样坐标偏移。
- 第五阶段做参数稳定性表。扫描 blur 半径、reaction、衰减、梯度强度、clamp 范围和 warm-up 帧数，记录过暗、过亮、冻结、爆裂和细节消失的边界。
- 第六阶段拆 Image 材质化。用 simulation 状态生成假 normal、湿润调色、浮雕光照、边缘高光和暗部颜色；分开显示模拟状态和最终材质，避免把蓝紫结果误认为核心算法。
- 第七阶段做预览规范。保存 1/30/120/600 帧对照，标明短 settle 蓝场不代表最终视觉；前端应允许查看 Buffer A/B/C 和 warm-up 后样张。
- 最后写清边界：它是视觉反应扩散近似，不是严格 Gray-Scott、化学或生物模拟；核心是 feedback 状态、separable blur、差分反应和梯度采样偏移。

- 增加 Buffer A/B/C 状态面板。显示原始红通道、水平 9-tap blur、垂直 blur、`blurred-original` 差分项、reaction 更新和 warm-up 帧数。
- 做 expansive 梯度位移 inspector。显示 blur 场梯度 `dx/dy`、`uv_red` 偏移方向、普通反应扩散/带采样偏移对照、边界膨胀和细胞挤压区域。
- 建鼠标扰动与 Buffer D 调试。展示上一帧鼠标、当前鼠标、delta、`vortex_pair_warp` 两个旋涡、无交互/拖动/重置三种状态下的图案演化。
- 做材质化拆层。分别显示 simulation red、梯度位移、假 normal、蓝紫调色、暖色高光、最终浮雕湿润表面，避免把 Image pass 美术当成核心模拟。
- 前端展示建议：提供 feedback-buffer timeline、separable-blur viewer、gradient-expansion vector field、warm-up frame strip、materialization layer toggles、simulation-parameter stability table 和“视觉反应扩散近似非严格 Gray-Scott/生物模型”提示。

## 其他信息

### 可复用技巧

- 大核扩散优先拆成 separable blur，水平/垂直分 pass 方便调试。
- 反应扩散状态用 feedback buffer 保存，Image pass 专注材质化。
- 模糊场梯度可以驱动采样坐标，制造形态扩张和边界挤压。
- 简化 Turing pattern 不一定要完整 Gray-Scott，blur-original 差值也能形成有用的视觉反应项。
- 用梯度位移 + 假光照可以把平面 simulation 变成湿润、浮雕状表面。

### 局限

- 它是视觉反应扩散近似，不是严格化学反应或真实生物组织模拟。
- 当前本地预览需要更长 settle 和正确 buffer 顺序；短预览容易只看到初始蓝场。
- 主要状态只更新红通道，其他扩散通道在描述中有潜力，但当前可见主体集中在红通道。
- 参数对稳定性敏感：噪声衰减、reaction 系数、梯度偏移和 blur 半径都会改变图案类型。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：反应扩散/模拟主线样本；本地蓝屏不可信，需要基于源码解释其增长机制。
- Pass / 状态结构：Buffer A 是主反馈；Buffer B/C 是水平/垂直 9-tap blur；Buffer D 保存鼠标小区域；Image 做梯度位移和光照着色。
- 资源判断：无模型和音频；外部噪声纹理用于初始化和随机扰动。
- 预览边界：需要 feedback settle、多 pass blur 顺序和鼠标历史；单帧会误判。
- 教学定位：放入“反应扩散 / 可分离扩散 / 形态扩张 / simulation 材质化”章节。

### 质量审计记录

本条应归入“模拟场可视化 / 反应扩散”，而不是液体或普通噪声纹理。最终图像有湿润膜和细胞泡沫质感，但那是 Image pass 的梯度位移和假光照造成的材质化结果；核心知识是 feedback 状态如何被 blur、梯度和反应项推进。

教学书中建议把它作为反应扩散高级样本：先讲 Buffer A 的红通道状态和 `new_red` 更新，再讲 Buffer B/C 的 9-tap separable Gaussian blur，最后讲 Image pass 如何把模拟场变成浮雕表面。读者只看最终蓝紫画面会误以为是材质 shader，必须配中间 buffer 图讲。

它和普通 Gray-Scott 的区别要写清楚：这里不是完整双化学物质方程，而是 `blurred - original` 的低成本差分反应，加上噪声衰减和梯度采样偏移。`uv_red = uv + gradient * pixelSize * 8` 才是它“expansive”的关键。

当前本地 sample 是短 settle 蓝场，不能作为最终视觉代表。前端预览应为这类 feedback simulation 支持更长 warm-up，并允许查看 Buffer A/B/C。
