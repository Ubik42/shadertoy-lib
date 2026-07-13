# Paint streams

```yaml
id: WtfyDj
name: Paint streams
author: michael0884
source_url: https://www.shadertoy.com/view/WtfyDj
local_folder: assets/love-top-1000/000621-WtfyDj-Paint_streams
thumbnail: assets/love-top-1000/000621-WtfyDj-Paint_streams/thumbnail.jpg
render_sample: artifacts/render-samples/WtfyDj-Paint_streams.png
deep_status: reviewed_visual_and_code_conservative_paint_streams_deep
```

## 简介

一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 `encode` / `decode` 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过邻域 reintegration 把移动后的粒子贡献重新分配回网格，Buffer B 根据压力、重力、鼠标和边界推进速度并持续注入两股颜料，Buffer C 把粒子卷积成密度场，Image 再从密度梯度生成法线、高光、半透明和橙蓝混色。

在学习地图里，它应当放在“反馈模拟中的守恒式输运”分支。它比普通 reaction-diffusion 或噪声流线更接近一个可解释的模拟器：状态是什么、如何移动、如何守恒、如何渲染，都能在 pass 边界上看清楚。

## 视觉理解

缩略图和本地截图都显示白色背景上的两股颜料流：一股橙色、一股蓝色，从画面上方两侧斜向注入，在重力和速度场作用下弯曲、拉长、堆积。早期帧里它像两条带高光的彩色丝带；运行更久后，这些流会继续向下游扩散、碰撞和混色，底部会出现更厚的颜料堆积。

这个效果看起来像“液体绘画”，但它不是简单的贴图流动，也不是只做了颜色噪声。独特之处在于每个像素都保存一个 virtual particle，画面里的橙/蓝边界来自模拟状态的推进，而不是后期用曲线硬画出来。颜料表面有半透明、厚度感和高光，说明它把模拟和渲染拆成了两个阶段：前面先算粒子/密度，最后再把密度场转成可见的黏稠颜料。

本地截图要按“反馈模拟的某一时刻”理解。它能确认注入口、颜色、笔触形态和着色方式，但不能代表系统长时间演化后的复杂结构。这个条目适合放在“反馈 buffer 里的粒子流体”章节。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A/B/C + Image 的保守粒子流体。作者把思路描述为 cellular automaton particle tracking：每个像素不是只存颜色，而是存一个 `particle`，包含局部位置 `X`、速度 `V`、质量/颜色 `M`。由于 Shadertoy buffer 只有 RGBA，Common 里用 `encode` / `decode` 把二维向量打包进 float，再由 `getParticle` / `saveParticle` 统一读写状态。

Common 是最重要的文件。`particle` 的 `M.x` 表示密度/质量，`M.y` 表示颜色混合标量。`Pf(vec2 rho)` 给出压力函数，`border(p)` 和 `bN(p)` 定义边界与边界法线，`distribution` 计算一个粒子分布方块和当前像素的覆盖关系。它们共同构成了一个小型粒子模拟框架。

`Reintegration` 是这个 shader 最值得学的部分。它会遍历周围 5x5 邻域，读取邻居粒子，把邻居粒子按速度推进到新位置，然后看它的分布是否覆盖当前像素。如果覆盖，就把它的质量、速度、位置和颜色按权重累积到当前像素。这个过程相当于把粒子移动后的贡献重新积分回规则网格，目标是尽量守恒，避免普通 advection 那种越采样越糊、越漏质量的问题。

`Simulation` 负责速度更新。它同样读邻域粒子，根据密度和压力函数计算近似压力力，再加入重力、鼠标拖拽和边界碰撞。边界不是简单 clamp，而是用 `border` 的法线做反弹/滑动处理，让颜料可以沿边缘堆积或被挡住。

Buffer A 调 `Reintegration`，把上一阶段的粒子重新分配到当前网格，并处理初始状态。Buffer B 在 Buffer A 的结果上运行 `Simulation`，并在画面上方两个区域持续注入颜料：右上注入偏蓝的流，左上注入偏橙的流，速度方向随时间轻微摆动。Buffer C 再把粒子状态卷积成密度场，输出速度、质量和颜色密度。Image pass 不再推进物理，只负责根据密度场做视觉呈现：用密度梯度估算法线，做高光、透明度、厚度和橙蓝混色。

因此截图里的两条弯曲笔触不是一条曲线公式画出来的，而是“注入口写入粒子状态 -> 粒子速度/压力推进 -> reintegration 回网格 -> 密度场着色”的结果。

### 教学拆解

建议按五层阅读：

1. 先读 `particle`、`getParticle` 和 `saveParticle`。先弄清楚一个像素到底保存了什么，不要一上来读压力公式。
2. 再读 `encode` / `decode`。这是 Shadertoy 里常见的“把小型结构体塞进纹理通道”的工程技巧。
3. 再读 `Reintegration`。重点看 5x5 邻域、粒子按速度预测位置、`distribution` 覆盖计算和质量加权平均。它解释了为什么颜料能持续流动而不是每帧重新画。
4. 再读 `Simulation` 和 Buffer B 注入口。压力、重力、边界和鼠标共同改变速度；两个 emitter 则负责源源不断地产生橙/蓝材料。
5. 最后读 Buffer C 和 Image。模拟输出的是密度和颜色标量，最终的黏稠颜料感来自梯度法线、alpha、厚度和高光。

练习时可以先只显示 `P.M.x` 观察质量密度，再显示 `P.V` 观察速度方向，最后恢复 Image 的高光着色。这样能把“模拟结构”和“漂亮材质”分开理解。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：进阶样本。

学习说明：

一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 `encode` / `decode` 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过邻域 reintegration 把移动后的粒子贡献重新分配回网格，Buffer B 根据压力、重力、鼠标和边界推进速度并持续注入两股颜料，Buffer C 把粒子卷积成密度场，Image 再从密度梯度生成法线、高光、半透明和橙蓝混色。

在学习地图里，它应当放在“反馈模拟中的守恒式输运”分支。它比普通 reaction-diffusion 或噪声流线更接近一个可解释的模拟器：状态是什么、如何移动、如何守恒、如何渲染，都能在 pass 边界上看清楚。

学习要点：
- 用 encode/decode 把粒子位置和速度塞进 RGBA float buffer。
- 每个像素一粒子，可以把粒子系统和屏幕网格合并。
- 注入口只需在模拟 pass 中覆盖局部状态，就能持续产生流。
- 渲染 pass 单独从密度梯度做法线/高光，模拟和视觉可以解耦。

练习方向：
- 第一阶段显示粒子状态。分别输出 `P.M.x` 密度、`P.V` 速度、`P.M.y` 颜色身份和 emitter mask，确认两个颜料注入口与状态布局正确。
- 第二阶段验证状态打包。单独测试 `encode/decode`、`getParticle/saveParticle`，用固定粒子写入再读取，避免把打包错误误判成流体算法问题。
- 第三阶段实现守恒重积分。Buffer A 做 5x5 reintegration，用 `distribution` 把移动后的粒子贡献投回网格，并和普通颜色 advection 对比质量损失、空洞和扩散。
- 第四阶段拆模拟力。Buffer B 中分别开关压力、重力、边界法线、鼠标拖拽和 emitter 覆盖，观察颜料下落、堆积、反弹、卷入和边界厚度来自哪一项。
- 第五阶段拆渲染材质。Buffer C 卷积密度，Image 由密度梯度生成法线、高光、半透明和橙蓝混色；对比模拟状态正确但材质关闭、材质好看但状态错误两种情况。
- 第六阶段做质量守恒检查。统计每帧总密度或在局部区域做近似积分，对比 reintegration、普通 advection 和强扩散版本的质量变化。这个检查能把“颜料看起来流动”提升到“状态输运可解释”。
- 第七阶段做演化时间对照。保存注入初期、稳定流、堆积厚层和鼠标扰动后的画面，说明本地样张和源站缩略图只是不同 settle 阶段。前端预览应明确 feedback warm-up。
- 第八阶段写系统边界。归入反馈 buffer 中的守恒式粒子输运，不是普通颜色 advection、严格 SPH 或 Navier-Stokes；前端提示反馈模拟随时间演化，并保留状态打包/渲染解耦的教学重点。

## 其他信息

### 可复用技巧

- 用 encode/decode 把粒子位置和速度塞进 RGBA float buffer。
- 每个像素一粒子，可以把粒子系统和屏幕网格合并。
- 注入口只需在模拟 pass 中覆盖局部状态，就能持续产生流。
- 渲染 pass 单独从密度梯度做法线/高光，模拟和视觉可以解耦。
- 通过 reintegration 把移动后的粒子贡献重新投回网格，比简单颜色回溯更适合表现带质量感的颜料。
- 颜色可以作为粒子属性随流体一起输运，再在渲染阶段混合成可见材质。

### 局限

- 需要较长反馈时间才能看到充分展开的流体结构。
- 算法较定制，依赖固定 buffer 精度和读写顺序。
- 当前截图只记录早期状态，后续可增加更长 settle 时间复测。
- 物理是艺术化近似，不等同于严格 SPH 或 Navier-Stokes 教材。
- 状态打包提升了可玩性，也提高了调试成本；中间 buffer 预览对学习很重要。

### 二次复查记录

这个条目是“反馈 buffer 如何承载物理状态”的优秀案例。普通 feedback shader 常把上一帧颜色直接回读并平移、扩散，时间一长容易糊成一团；这里把每个像素定义成一个 virtual particle 存储槽，状态包含局部位置 `X`、速度 `V`、质量/密度 `M.x` 和颜色身份 `M.y`。`encode/decode` 用 `uintBitsToFloat` 把二维位置和速度塞进 RGBA 通道，真正让 Shadertoy 的纹理 buffer 变成小型状态表。

最值得教学的是 `Reintegration`，它解决的是“粒子移动后如何重新落回网格”。函数遍历 5x5 邻域，读取邻居粒子，把邻居按 `P0.V*dt` 推进，再用 `distribution(P0.X, pos, difR)` 计算它的新覆盖方块与当前像素的重叠面积。当前像素收到的是质量加权后的新位置、速度和颜色标量，最后再按总质量归一化。这比简单的反向采样 advection 更有守恒意识，所以颜料边界能持续拉伸、堆积，而不是每帧损失材料。

`Simulation` 则把视觉上的“黏稠颜料”变成局部力学规则。邻域质量通过 `Pf` 转成压力，`G(dx)` 做核权重，力里叠加了弱重力、鼠标拖拽和边界法线修正；Buffer B 在左右上方持续重置粒子状态，给两股橙/蓝流入口。最后 Buffer C 把粒子状态卷积成密度场，Image pass 再从 `rho.zw` 的梯度估算法线、做高光、透明度和橙蓝混色。

学习迁移时，不要只记“两个彩色注入口”。真正可复用的模式是：把状态打包进 feedback buffer；用 reintegration 负责守恒输运；用独立 simulation pass 改速度；用独立 render pass 把密度/属性场转成材质。这个结构可以迁移到墨水、水彩、沙粒、烟雾边界、黏液和屏幕空间粒子系统，但调试时必须先看中间状态，否则很难分清是物理更新错了，还是最后的高光/alpha 映射错了。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“feedback buffer 中的守恒式粒子输运 / 颜料流”高级案例进入教学手册。
- 视觉定位：源站缩略图显示充分展开后的橙蓝颜料堆积，本地样张是早期两条流刚注入的状态；两者不冲突，前端应提示这是反馈模拟随时间演化的不同阶段。
- 技术定位：Common 的 `particle`、`encode` / `decode`、`Reintegration`、`Simulation` 是主线。Buffer A 做重积分回网格，Buffer B 做压力/重力/边界/注入口，Buffer C 卷积密度，Image 做厚度、高光和橙蓝混色。
- 学习边界：它不是普通颜色 advection，也不是严格 SPH/Navier-Stokes。教学重点是“状态打包 + 质量守恒式输运 + 渲染解耦”。
- 练习建议：先显示 `P.M.x` 密度，再显示 `P.V` 速度，最后恢复 Image 高光；改变两个 emitter 的位置和 `fluid_rho`，观察颜料堆积和边界厚度变化。
