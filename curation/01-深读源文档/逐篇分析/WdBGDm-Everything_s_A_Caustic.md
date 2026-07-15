# Everything's A Caustic

```yaml
id: WdBGDm
name: Everything's A Caustic
author: wyatt
source_url: https://www.shadertoy.com/view/WdBGDm
local_folder: assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic
thumbnail: assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sound_simulation
```

## 简介

Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。

## 视觉理解

Everything's A Caustic 是一个水面焦散/折射光纹效果：画面像从水下看见漂浮剪影，周围是随流体坡度变化的亮色网状 caustics。缩略图中的主体不是海面几何，而是由模拟场驱动的折射亮纹和中心暗影。

原始标签包括：physics, caustic。

原始描述线索：As I gaze upon the splendor around me, I realize that I can only see the songs of electrons as they dance in imperfect harmony.

这篇同时包含 Sound pass。视觉和声音都完全程序生成，音频不是外部 musicstream，而是 shader 内用随机音符与调制振荡器生成的合成音乐。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::反馈场反向回采样与平流
函数 f记录鼠标(上一帧D, 当前鼠标, 分辨率):
    [1] 如果 鼠标按下: 返回 (当前位置, 上一位置或当前位置)
    返回 (-分辨率,-分辨率)

函数 f更新流体状态(上一帧A, 上一帧B, 上一帧D, 像素坐标):
    回采样坐标 = f采样上一帧B(像素坐标).xy
    中心与四邻 = f在上一帧A按各自B坐标回采样()
    [2] 更新xy速度与z/w两个耦合波状态
    在中心几像素内把速度拉向缓慢旋转向量
    边缘速度清零; 首帧全状态清零
    如果 鼠标轨迹有效且距线段<2: 注入沿轨迹位移的速度
    返回 新A

函数 f生成回溯坐标与坡度(当前A, 像素坐标):
    坐标=像素坐标
    固定循环2次: 坐标 -= f采样A(坐标).xy/2
    [3] 坡度 = (A.z右-A.z左, A.z上-A.z下)
    返回 (回溯坐标, 坡度)

函数 f估计焦散(当前B, 上一帧C, 像素坐标, 分辨率):
    颜色=0
    对 mu 取0.4,0.8,1.2,1.6:
        对 11×11 邻域:
            法线=f归一化((B.zw,0.1*mu))
            [4] 反射向量=f反射(水面点-远光源,法线)
            强度 += 2.5*exp(-1.7*f观察点到启发式反射直线距离())
        颜色 += 强度*fRGB波段高斯权重(mu)
    当前焦散=0.03*颜色
    [5] 如果 宽度>=800: 当前焦散=f混合(当前焦散,上一帧C,0.5)
    返回 当前焦散

函数 f图像与声音(当前C, 像素坐标, 时间):
    沿鼠标或屏幕中心的径向方向采样C共9次并平方衰减累加
    图像=f混合(C原图,径向累加*中心衰减,0.5)
    [6] 声音=固定15个散列音符声部的调频双振荡器与包络之和/15
    返回 图像, (声音,声音)
```

### 逻辑梳理

1. Buffer D 自反馈记录鼠标当前/上一位置；Buffer A 在下一帧读取这条轨迹，向状态 xy 注入连续速度。
2. A 的 `T(U)=A(B(U).xy)` 用上一帧 B 保存的回溯坐标读取上一帧 A，再由中心和四邻更新 xy 速度与 z/w 两个耦合波状态。
3. Buffer B 读取当前 A，两次沿速度反向移动坐标，并在原像素处计算 A.z 的左右/上下差，输出 `(回溯坐标,坡度)` 供下一帧 A 和当前 C 使用。
4. Buffer C 对 4 个 mu、每个 121 个邻域点估计反射线聚集度，并以三组高斯权重映射 RGB；没有外部图片或真实 photon map。
5. 高分辨率时 C 与自身上一帧各占一半形成时间积累；Image 只读取当前 C 做 9 次径向平方采样，声明的 A/B 通道未使用。
6. Sound 与视觉并行：每个音频样本独立合成 15 个随机声部，视觉 Buffer 不读取声音，声音也不读取模拟状态。

### 关键算法

**1. 全屏鼠标历史只服务连续线段注入。** Buffer D 与前篇同类，按下首帧写 `(current,current)`、拖动写 `(current,previous)`、松开写负分辨率。A 用点到线段距离，小于 2 像素时加 `3*(2-l)*(current-previous)/resolution.y` 到 xy。复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：输入要到下一帧 A 才生效；零长度轨迹仍先进入除以 `dot(b-a,b-a)` 的距离函数，移植时应先保护分母。

**2. 四邻耦合更新是视觉流体近似。** A 通过上一帧 B.xy 对上一帧 A 做中心加四邻共 5 次间接回采样；xy 受 z 梯度和 w 邻差耦合，z 由速度散度样项与四邻 z 平均更新，w 由另一组速度差与四邻 w 负平均更新。它没有标准压力 Poisson 解、粘性参数或明确守恒量，应按自定义波/流体状态解释。中心源 `exp(-distance)` 只在几像素范围把速度拉向旋转向量，边界则清零 xy。

**3. B 同时准备下一帧平流与本帧光学坡度。** 复用[反馈场反向回采样与平流](../公共逻辑/反馈场反向回采样与平流.md)。B 对当前 A 固定两次执行 `U-=A(U).xy/2`，没有收敛停止；另在未移动的原像素读取 A.z 四邻，输出未除 2 的中心差 `(e-w,n-s)`。B 声明的自反馈 iChannel1 和函数 `B` 实际未使用，当前结果完全由 A 决定。

**4. 每像素 484 条启发式“反射线”形成焦散。** C 的 mu 循环恰好 4 次，`I` 每次遍历 `[-5,5]²` 共 121 点，因此 `dI` 与 B 坡度采样共 484 次。法线为 `normalize(vec3(slope,0.1*mu))`，强度为 `2.5*exp(-1.7*lineDistance)`。源码先令 `li=reflect(r-light,n)` 得到向量，却把 li 直接当作距离函数的第二个端点而不是 `r+li`，且距离未 clamp 到线段；这是产生亮网的工程启发式，不是物理正确折射或光子追踪。

**5. 分辨率条件决定时间积累，Image 再做径向后期。** C 仅在 `resolution.x>=800` 时与上一帧 C 以 0.5 混合，低分辨率没有时间反馈。Image 以鼠标或屏幕中心为 M，构造 `r=2(U-M)/Ry/sqrt(length(...))`，沿 `U-i*r` 取 9 次 C，平方后乘 `exp(-0.2i)`，再额外取一次原 C 混合；中心像素会除以零。该层只扩散和增强已有焦散，不生成坡度。

**6. Sound 是固定 15 声部的独立程序合成。** `mainSound` 每个样本循环 15 次并逐声部把 t 增加 0.01；散列按整数秒选择根音，再概率性细分到半秒，音符为偶数阶偏移。`X` 用攻/持续/释包络包住两个带低频相位调制的余弦振荡器，15 声部平均后复制为左右声道。每声部固定调用一次 X，没有外部 musicstream，也没有视觉同步输入。

### 难点效果怎样形成

亮网先由 A/B 的反馈波场生成不断变化的 z 坡度，C 再把邻域中“反射线靠近观察点”的位置累成高强度，并用四个 mu 的 RGB 权重制造轻微色散；高分辨率时间混合稳定闪烁，Image 的径向平方累积则把中心附近亮纹向外拉开。Sound 只提供并列的随机和声音景，不负责驱动画面。

删层验证：把 B.zw 固定为 0 后，A 的流动状态和鼠标扰动仍会演化，但 C 的法线处处相同，蜂窝状焦散会退化成平滑、缺少聚焦线的场；保留 C 而删除 Image 的 9 次径向采样，局部亮网与色散仍在，中心向外的放射扩散和额外辉光消失。关闭高分辨率 C 反馈只会增加帧间闪烁，不会停止坡度到焦散的当前帧计算；删除 Sound 对任何视觉 Pass 都没有影响。

## 其他信息

### 可复用技巧

- 用一个 buffer 存 advected coordinate，另一个 buffer 存物理状态，可以把半拉格朗日回溯和状态更新拆开。
- 焦散可以不做真实 photon tracing，先从水面坡度估计折射方向，再用局部距离衰减近似高亮线。
- 多个折射率参数分别映射到 RGB，可以低成本产生色散感。
- 鼠标拖动路径可通过线段距离注入力，比只在当前鼠标点注入更连续。
- Sound pass 可作为“纯时间函数生成音乐”的参考，不依赖外部音频资源。

### 局限

- 焦散是视觉近似，不是能量守恒的物理 caustics。
- 依赖多 pass feedback；本地预览器必须正确处理 Buffer A/B/C/D 的上一帧读取。
- Sound pass 需要 WebAudio/离线音频支持；静态截图只能验证视觉，不能验证合成音乐。
- 参数命名极短，教学时应按 pass 状态图解释，而不是直接让人读变量名。
- no external media dependency detected

### 教学拆解建议

- 本地 viewer 可给这篇标注“sound + simulation”，并在详情中展示 Sound pass 入口。
- 适合和水面 caustics、fluid solver、audio shader 三类专题交叉索引。
- 如果后续录制样本，应同时输出几秒视频和音频波形，静态图不足以表达反馈演化。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、反射、折射、Fresnel 与玻璃/水/晶体。难度 5，定位：参考样本。

学习说明：

Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。

学习要点：
- 用一个 buffer 存 advected coordinate，另一个 buffer 存物理状态，可以把半拉格朗日回溯和状态更新拆开。
- 焦散可以不做真实 photon tracing，先从水面坡度估计折射方向，再用局部距离衰减近似高亮线。
- 多个折射率参数分别映射到 RGB，可以低成本产生色散感。
- 鼠标拖动路径可通过线段距离注入力，比只在当前鼠标点注入更连续。

练习方向：
- 第一阶段做鼠标轨迹 buffer。Buffer D 保存当前和上一帧鼠标位置，Buffer A 用点到线段距离向速度/高度场注入连续扰动。快速拖动时检查扰动是连续笔触，而不是当前点脉冲。
- 第二阶段拆 Buffer A 状态。分别显示速度、压力/高度、旋度类量、阻尼后状态和自然演化，明确它是视觉流体近似，不是完整 Navier-Stokes。先让状态场可读，再进入焦散。
- 第三阶段拆 Buffer B 的回溯和坡度。把 `B(U).xy` 作为 advected coordinate 输出，把 `B(U).zw` 作为折射法线坡度输出，比较无回溯、一步回溯、两步回溯的稳定性和拖尾。
- 第四阶段构造焦散近似。Buffer C 使用多组 `mu` 代表不同折射率/波长，逐项显示单波长强度、高斯加权 RGB、上一帧积累和最终 caustic。说明它是坡度折射的工程近似，不是真实 photon tracing。
- 第五阶段做 Image 径向合成。沿鼠标或中心做多次径向采样，平方和指数衰减叠加水下亮纹。分层输出 raw caustic、radial composite、color grade 和 final，避免把 Image 后期误认为模拟本体。
- 第六阶段补 audiovis 边界。写一个最小 Sound pass 或导出声音波形，说明声音是并列 pass 生成的程序音乐，不是外部音频驱动画面。文档中保留 pass 状态图和“非物理焦散近似”的边界。
- 增加多 pass 状态图。Buffer D 鼠标轨迹、A 流体状态、B 回溯坐标/坡度、C caustic、Image 径向合成、Sound 程序音乐的读写关系一图展示。
- 做坡度到焦散链路。A.z 高度、B.zw 坡度、单 `mu` 折射法线、RGB 多波长强度、C feedback accumulation 五栏并排。
- 建鼠标力注入诊断。当前/上一帧鼠标、线段距离、注入力方向、注入强度和对 A 状态的差分输出，解释连续拖动为什么比点脉冲稳定。
- 做 Sound stem 面板。随机根音、15 个声部、包络、左右声道波形/频谱和视觉时间轴并列，强调它是并行程序音轨。
- 前端展示建议：提供 pass graph、slope-to-caustic debugger、mouse-force inspector、radial-composite layer peel、sound stem preview 和“非 photon tracing”提示。

### 二次复查记录

这篇是“多 buffer 反馈如何服务一个光学效果”的好案例。Buffer A 不是完整物理流体，但维护了速度、压力/高度和旋度类状态；`T(U)=A(B(U).xy)` 通过 Buffer B 的回溯坐标读取上一帧状态，相当于把 advection 和状态更新拆开。Buffer D 记录鼠标当前/上一位置，Buffer A 用点到鼠标线段的距离连续注入速度，避免只在单点打脉冲。

Buffer B 的职责很清楚：用 A 的速度场做两步反向追踪，把回溯后的坐标写进 `C.xy`，同时用 A.z 的上下左右差分写出坡度 `C.zw`。这些坡度到了 Buffer C 被解释为折射法线：`normalize(vec3(B(U).zw, mu))`，对多个 `mu` 值计算光线反射方向和观察线段距离衰减，再用不同 `mu` 的高斯权重映射到 RGB。它没有真实 photon tracing，但把“水面坡度集中光线”转成了局部距离高亮。

Image pass 又做了一层视觉合成：以鼠标或屏幕中心为中心，沿径向取 9 次 Buffer C，平方后指数衰减叠加，制造从中心散开的水下亮纹。Sound pass 则用 15 个随机声部合成音乐，使它成为完整 audiovis simulation。手册中应把它放在“流体反馈 -> 坡度法线 -> 焦散近似 -> 径向合成”的链路里，明确它是工程近似，不是物理正确焦散。

### 质量审计记录

审计结论：这是多 buffer 流体反馈、坡度折射焦散和程序 Sound pass 组合的 audiovis simulation 案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / caustic feedback 节点，并与 systems.audio-interaction 交叉引用。

教学拆解应按链路讲：Buffer A 保存速度/高度/旋度类状态并注入鼠标拖动力；Buffer B 根据速度生成回溯坐标和高度坡度；Buffer C 把坡度解释成折射法线，用多组 `mu` 参数近似不同波长的 caustic 强度；Image 沿径向采样 Buffer C 做水下亮纹合成；Sound pass 用随机声部和调制振荡器生成音乐。这样能说明声音、模拟和视觉是并列 pass，而不是外部音频驱动画面。

质量边界：焦散不是物理 photon tracing，也不保证能量守恒；效果依赖 feedback 顺序、精度和 WebAudio 支持。手册中应配 pass 状态图，并把它标为工程近似焦散与程序音乐案例。
