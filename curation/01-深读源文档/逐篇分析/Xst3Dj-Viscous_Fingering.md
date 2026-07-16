# Viscous Fingering

```yaml
id: Xst3Dj
name: Viscous Fingering
author: cornusammonis
source_url: https://www.shadertoy.com/view/Xst3Dj
local_folder: assets/love-top-1000/000264-Xst3Dj-Viscous_Fingering
render_sample: artifacts/render-samples/Xst3Dj-Viscous_Fingering.png
deep_status: reviewed_visual_and_code
```

## 简介

一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。

## 视觉理解

截图是黑白高对比的枝状图案，像墨水在另一种黏性液体里扩张形成的指状分叉。画面密布白色树枝状通道和黑色旋涡核心，既像 viscous fingering，也像反应扩散纹理。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
输入
    当前像素：二维位置，像素空间
    屏幕尺寸、帧号：帧号控制前 10 帧初始化
    Buffer A 历史：上一帧 RGB 状态，linear+clamp 自反馈
    初始化噪声纹理：iChannel1，repeat+mipmap，本地资源存在
    键盘纹理：iChannel3；Space 键状态位于 (32.5/256, 0.5)
输出
    Buffer A 当前状态：RGBA；RG=二维方向场，B=本帧离散散度，A=1
    Image 颜色：RGBA 灰度；RGB 与 alpha 都写 0.5+归一化状态.z
核心数据
    方向与散度状态：上一帧读、当前帧写；正常更新后各分量范围=[-1,1]
    邻域派生量：当前像素 3x3 历史状态产生的拉普拉斯、旋度和散度，均为数值近似

Pass/模块依赖
    Buffer A：读取上一帧自身、噪声纹理和键盘，写当前向量/散度状态
    Image：读取当前帧 Buffer A；只显示，不反馈

顶层流程
    Buffer A：
        中心与八邻 = 在当前归一化纹理坐标周围采样 Buffer A 历史；边界由 sampler clamp
        [1] 拉普拉斯 = (-20 * 中心 + 4 * 四边和 + 四角和) / 6
        [2] 旋度 = f由九点方向场估计旋度(中心与八邻, 对角权重=0.7)
        旋转角 = 0.25 * sign(旋度) * pow(abs(旋度), 0.2)
        [3] 散度 = f由九点方向场估计散度(中心与八邻, 对角权重=0.7)
        单位方向 = normalize(中心.RG)
        保留源码风险：中心.RG=(0,0) 时 normalize(0) 结果未定义
        临时方向 = 中心.RG + 0.24 * 拉普拉斯.RG - 0.06 * 单位方向 * 拉普拉斯.B - 0.08 * 中心.RG * 散度
        [4] 新方向 = f按角度旋转二维方向(临时方向, 旋转角)
        如果 帧号 < 10 或 Space 按下：
            [5] Buffer A 当前状态 = 采样(初始化噪声纹理, 当前像素/屏幕尺寸) - 0.5
        否则：
            Buffer A 当前状态 = clamp((新方向, 散度, 1), -1, 1)
    Image：
        当前状态 = 采样(Buffer A 当前状态, 当前像素/屏幕尺寸).RGB
        [6] 单位状态 = normalize(当前状态)
        保留源码风险：当前状态为零时 normalize(0) 结果未定义
        Image 颜色 = (0.5 + 单位状态.B, 0.5 + 单位状态.B, 0.5 + 单位状态.B, 0.5 + 单位状态.B)
```

### 逻辑梳理

一句话心智模型：一张三通道方向场反复从九点邻域提取扩散、旋转和收缩信号，单步写回后自然长出指进边界，Image 只显示散度在状态方向中的占比。

1. **建立自反馈状态。** Buffer A 的 RG 保存二维方向，B 保存每帧重新估计的散度，当前帧写回后成为下一帧输入；Image 只读取当前结果。正常路径每像素固定采样历史状态 9 次，没有平流、压力求解或内部迭代。
2. **用纹理噪声播种。** 前 10 帧或 Space 按下时，噪声纹理减 0.5 直接覆盖正常更新，产出固定空间种子。重置分支位于邻域计算之后，因此这些帧仍支付九点状态读取和派生量计算成本；噪声资源缺失会破坏初始化。
3. **从同一邻域计算局部扩散。** 3x3 零和核消费上一帧 RGB 并产出三分量拉普拉斯，下一步用 RG 分量平滑方向、用 B 分量沿中心方向反馈。linear+clamp 在边缘复制边界值，没有周期回绕或吸收条件。
4. **把旋度与散度分工。** 同一批邻居的 RG 差分产出旋度和散度；旋度经 0.2 次幂变成旋转角，散度则缩放方向幅值并写入下一帧 B。它们是经验离散量，不构成不可压流体的压力投影。
5. **合成一次连续状态更新。** 中心方向、方向拉普拉斯、B 拉普拉斯反馈和散度缩放先形成临时方向，再整体旋转并钳到 `[-1,1]`。每帧只执行一次，无收敛阈值；`normalize(中心.RG)` 在零向量处可能产生未定义值，最终 clamp 不能可靠修复 NaN。
6. **把散度比例映射成灰度。** Image 归一化当前 RGB，取其 B 分量并加 0.5，产出理论范围 `[-0.5,1.5]` 的同值 RGBA。声明的 `texel` 是死变量；这里没有光照或染料，删掉 Image 归一化只会改变显示对状态幅度的敏感度，不改变反馈图案。

### 关键算法

**1. 零和九点 Laplacian。** 权重为中心 `-20/6`、四边各 `4/6`、四角各 `1/6`，总和为零；常量场输出 0。一次运算同时覆盖 x、y、z，`ls=0.24` 只乘 xy，而 `ps=-0.06` 让 `lapl.z` 沿当前 xy 方向反馈。

**2. 离散 curl。** `uv_n.x-uv_s.x-uv_e.y+uv_w.y` 加八个对角分量后得到标量 curl；旋转角 `sc=0.25*sign(curl)*abs(curl)^0.2` 对微小非零 curl 也较敏感。它只是局部向量旋转信号，不是 vorticity confinement 或流体压力投影。

**3. 离散 divergence。** 轴向与对角差分估计向内/向外变化，输出既保存到 B 通道，又以 `sd=-0.08*div` 乘中心 xy；正负号共同决定局部收缩或放大。边界依赖 linear/clamp 采样，没有显式循环或吸收条件。

**4. 单步连续 CA 更新。** 每帧只执行一次固定代数更新，没有循环和收敛阈值；`amp=1` 保留中心状态，Laplacian、z 反馈、divergence 和旋转共同产生新 xy。`normalize(uv.xy)` 在零向量处存在实现相关风险，最终 clamp 防止幅度无限增长但不能阻止 NaN。该反馈闭环可对照[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。

**5. 噪声重置。** `iFrame<10 || reset()` 覆盖正常更新；`reset()` 读取键盘纹理 x=32.5/256，即空格键状态。本地噪声资源使用 mipmap/repeat，但这里只在归一化 UV 单次采样，随机种子不随时间变化。

**6. 归一化 z 灰度。** `normalize(components).z` 显示 divergence 相对整个 RGB 向量的占比，而不是原始 divergence 数值；`vec4(0.5+norm.z)` 还把相同值写入 alpha。删去归一化会显著改变对幅度的敏感度。

### 难点效果怎样形成

- **细长分叉：** 九点 Laplacian 扩散局部状态，divergence 反馈选择收缩与扩张区域。
- **卷曲核心：** curl 通过非线性次幂转成旋转角，让 xy 状态在局部持续转向。
- **长期竞争：** 自状态、扩散、旋转和 clamp 每帧闭环，噪声种子逐渐组织成稳定或饱和纹理。
- **高对比黑白：** 最终只显示归一化状态的 z 分量，隐藏 xy 运动并强化 divergence 结构。
- **删层验证：** 删除旋转步骤后扩散和 divergence 仍会演化，但旋涡核心与弯曲指进显著减少；替换 Image 为直接显示原始 z 后，结构位置保留，黑白对比会随状态幅度变化。

## 其他信息

### 可复用技巧

- 零和 3x3 核可在一个反馈 pass 中同时构造多通道局部算子。
- 将 curl 控制方向、divergence 控制幅度，可形成紧凑的连续 CA 规则。
- 极简 Image 有利于先验证状态设计，再增加材质包装。

### 局限

- 这是视觉连续 CA，不是黏性流体、Darcy 定律或真实 viscous fingering 求解。
- 零向量归一化可能产生非有限值，clamp 不能修复 NaN。
- 参数稳定区窄，输出和 reset 都依赖反馈历史及本地噪声资源。

### 原有代码阅读

Buffer A 是连续元胞自动机反馈。每个像素保存三通道状态，代码读取 3x3 邻域，按中心、边邻居、角邻居计算 laplacian。随后从邻域向量差分得到 curl 和 divergence：curl 决定局部旋转角，divergence 与 laplacian 一起影响状态的扩散和收缩。

更新规则把当前向量、laplacian、divergence 和旋转组合成新的 `a,b,div`，并 clamp 到 [-1,1]。前 10 帧或按键 reset 时用噪声初始化。Image pass 非常简单，只取 Buffer A 的三通道归一化后显示 `norm.z`，于是内部状态的 divergence/相位结构被转成黑白指状纹理。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。

学习要点：
- 反馈缓冲加 3x3 邻域足以生成复杂的流体/反应扩散纹理。
- curl 控制局部旋转，divergence 控制收缩/扩张，两者组合能产生分叉。
- 显示层可以极简，只要内部状态设计得好，黑白也很有表现力。
- reset 输入对这类自组织系统很重要，便于重新开始图案演化。

练习方向：
- 先直接显示 Buffer A 的三通道状态，并在 reset 后记录初始化、分叉形成和稳定阶段的黑白 `norm.z` 输出。这个 shader 的主体在反馈状态演化，Image pass 只是极简显示；必须观察时间序列，不能只看单帧截图。
- 实现 3x3 邻域的 laplacian、curl 和 divergence 调试视图，分别确认旋转、扩散和收缩/扩张信号来自哪里。laplacian 负责平滑/扩散趋势，curl 表示局部旋转，divergence 表示局部扩张或收缩；三者组合才产生指进分叉。
- 将 curl 转成局部旋转角，单独观察状态向量被旋转后的图案变化，再加入 laplacian/divergence 更新。只看旋转可以理解纹理如何卷曲；再加入扩散和散度，才能看到边界分裂、伸长和稳定化。
- 逐项开关 curl、laplacian、divergence 和 clamp，观察 viscous fingering 分叉何时出现、何时塌成噪声或全屏饱和。连续 CA 很容易因为参数过强而爆掉，clamp 和归一化往往决定系统是否能长期稳定演化。
- 用不同初始化噪声和 reset 时刻录制短序列，强调这类连续 CA 的学习重点是演化过程，不是单帧图案。前端如果支持，最好提供 reset、暂停和多帧预览；分类应写 visual CA / feedback simulation，而不是真实 Navier-Stokes 流体。
- 增加邻域算子面板。鼠标悬停某个像素时显示中心值、4 邻、4 角、laplacian、curl、divergence 和更新后状态，把局部规则从最终黑白纹理中拆出来。
- 做演化阶段 storyboard。第 0 帧初始化、早期分叉、中期竞争、后期饱和/稳定四组截图并排，说明该类 shader 需要时间序列评价。
- 建参数稳定性扫描。对 curl power、laplacian 权重、divergence 权重、clamp 范围做小矩阵预览，标记会爆白、冻结、噪声化或形成清晰指进的区域。
- 做 reset/keyboard 交互验证。前端显示当前是否触发 reset、使用的噪声种子和重新演化帧数，避免把单次随机结果当作确定形态。
- 前端展示建议：提供 state channel viewer、operator inspector、evolution timeline、parameter grid、reset button 和“视觉 CA 非真实流体”提示。

### 原有其他信息

### 可复用技巧

- 反馈缓冲加 3x3 邻域足以生成复杂的流体/反应扩散纹理。
- curl 控制局部旋转，divergence 控制收缩/扩张，两者组合能产生分叉。
- 显示层可以极简，只要内部状态设计得好，黑白也很有表现力。
- reset 输入对这类自组织系统很重要，便于重新开始图案演化。

### 局限

- 这是视觉类连续 CA，不是严格 Navier-Stokes 或真实黏性流体。
- 图案高度依赖初始噪声和参数，难以精确控制局部分支。
- 单张截图不能表达它的时间演化过程。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把连续 CA 状态、reset 和视觉化输出分开记录。
- Pass / 状态结构：Buffer A 读取噪声 texture、keyboard 和自身历史 buffer，维护三通道连续状态；Image 读取 Buffer A 并显示归一化后的 `norm.z`。没有模型、视频、musicstream、sound 或 volume。
- 核心算法：Buffer A 读取 3x3 邻域，计算三通道 laplacian、curl 与 divergence。`curl` 经过 `pow(abs(curl), pwr)` 变成旋转角，状态向量被局部旋转；laplacian、divergence 和 laplacian of divergence 控制扩散/收缩，前 10 帧或 space reset 时用噪声重新初始化。
- 资源判断：外部 texture 只是初始化噪声；核心图案来自反馈自动机。keyboard 只负责 reset，视觉主体不依赖媒体资源。
- 预览边界：静态截图不能表现枝状图案的生成过程；前端最好支持时间序列预览或 reset 前后对比。
- 知识库用途：适合作为“continuous cellular automata”“curl/divergence 反馈纹理”“viscous fingering visual approximation”“黑白状态场可视化”的案例。

### 质量审计记录

审计结论：这篇应放在连续元胞自动机/反馈纹理模拟章节。截图中的黑白枝状指进图案来自 Buffer A 的三通道状态演化，不是直接绘制的分支，也不是严格 Navier-Stokes 流体求解。

教学重点是局部算子组合：3x3 邻域给出 laplacian，向量差分给出 curl 和 divergence，curl 变成旋转角，laplacian/divergence 控制扩散与收缩；Image pass 只显示归一化后的 `norm.z`。这说明复杂视觉可以来自状态场自身，渲染层反而可以很薄。

质量边界：keyboard 只负责 reset，texture 主要用于初始化噪声。静态截图不能表达自组织过程，前端最好提供 reset、时间序列或多帧对比；分类上应标 visual CA / feedback simulation，而不是真实流体。
