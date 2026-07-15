# deadly_halftones

```yaml
id: MddcRr
name: deadly_halftones
author: duvengar
source_url: https://www.shadertoy.com/view/MddcRr
local_folder: assets/love-top-1000/000134-MddcRr-deadly_halftones
thumbnail: assets/love-top-1000/000134-MddcRr-deadly_halftones/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

deadly_halftones 是一个“SDF 主体 -> halftone 后处理 -> audio glitch”的三段式风格化案例。Buffer A 用 SDF/raymarch 渲染骷髅，Buffer B 根据亮度生成印刷网点，Image pass 再读取 musicstream FFT 控制 glitch、RGB split、颗粒、暗角和扫描线。它适合放在风格化后处理与音频交互的交叉章节中学习。

## 视觉理解

这是一个三段式风格化后处理案例：Buffer A 渲染 SDF 骷髅，Buffer B 转成 halftone 网点，Image pass 再叠加 musicstream 驱动的 glitch、RGB split、颗粒和暗角。它应作为“SDF 主体 -> halftone -> audio glitch”的链路学习，不是单纯几何或抽象纹理。

原始标签包括：3d, sound, postprocessing, sdf, skull, multipass。

原始描述线索：Testing multipass to make a halftone/glitch post processing effect over the skull sdf rendering (note the sound interaction on the glitch). To see the skull without the halftones simply change from buffer B to A in the image buffer.

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::音频频段到视觉参数的稳定映射
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f骷髅距离(世界点):
    对称点 = (世界点.x, 世界点.y, abs(世界点.z))
    噪声半径 = f三维ValueNoise(世界点*9)
    [1] 距离 = f用球盒平滑并集与平滑差集组合颅骨眼眶鼻颌与牙齿(世界点, 对称点, 噪声半径)
    返回 1.5倍牙齿合并后的距离

函数 f追踪骷髅(射线起点, 射线方向):
    行进距离 = 1; 材质编号 = 0
    循环 最多64次:
        (距离, 编号39) = f场景映射(射线起点 + 射线方向*行进距离)
        [2] 如果 abs(距离) < 0.0005 或 行进距离 > 3: 停止
        行进距离 += 距离; 材质编号 = 39
    返回 (行进距离, 材质编号)

函数 fBufferA(像素坐标):
    屏幕坐标 = (2*像素坐标-分辨率) / 垂直分辨率
    相机位置 = (1.6*cos(时间*0.6), 0, 1.6*sin(时间*0.6))
    射线方向 = f相机矩阵(相机位置) * normalize(屏幕坐标,2)
    (距离,编号) = f追踪骷髅(相机位置,射线方向)
    法线 = f四次场景映射四面体差分(命中点)
    [3] 灰度 = f材质编号正弦色并按距离雾化再做四次根Gamma()
    输出灰度

函数 fBufferB(像素坐标):
    网格尺寸 = f按垂直分辨率选择(4,6,8,10)
    单元采样点 = ceil(像素坐标/网格尺寸)*网格尺寸
    亮度 = 0.45 * f采样(BufferA,单元采样点).RGB分量和
    半径 = ceil(亮度*网格尺寸)
    单元坐标 = mod(像素坐标,网格尺寸)
    [4] 输出 = 1 - f圆点平滑覆盖(单元坐标,半径,网格尺寸)

函数 fImage(像素坐标):
    低频点 = f读取(musicstream, texel20)
    高频点 = f读取(musicstream, texel400)
    音频量 = 0.5 - 低频点 + 0.5*高频点
    横向偏移 = f平滑阶跃(0, 音频量*网格尺寸/2, cos(时间+像素y/高度*5)) - 0.5
    [5] RGB = 分别在0.03/0.04/0.05倍横向偏移处采样(BufferB).R
    输出 = f叠加动画颗粒暗角水平单元线与红色边缘辉光(RGB))
```

### 逻辑梳理

1. Common 提供三维 value noise、`hash2` 颗粒和分辨率到 `CEL` 的离散映射；当 `floor(height/320)>=3` 时 `rem` 已返回 10，后面的 `>=4 -> 12` 分支永远不可达。
2. Buffer A 在围绕原点旋转的相机中追踪骷髅；`sdSkull` 用 z 对称、球/盒、多次平滑并差和一处噪声半径刻出颅腔、眼鼻、上下颌和两排牙齿。
3. `castRay` 从距离 1 开始，最多 64 次按 `0.5*sdSkull` 前进，在绝对距离小于 `0.0005` 或超过 3 时停止；没有显式 miss 编号修正。
4. Buffer A 追踪后无论命中与否都计算 4 次 `map` 的法线，但变量 `nor` 没进入颜色；实际灰度只由材质编号 39 的固定正弦色和深度雾决定。
5. Buffer B 将像素上取整到单元角点采样 Buffer A，以 `0.45*(r+g+b)` 得亮度，取整后的 `亮度*CEL` 作为圆点半径，再输出反相黑白网点。
6. Image 读取 musicstream 的 texel 20 和 400，以 `0.5-low+0.5*high` 生成未经历史平滑的控制量，并让 R/G/B 在不同横向偏移处采样同一 Buffer B 红通道。
7. 最后叠加时间颗粒、径向暗角、按 `CEL` 重复的水平线和红色椭圆辉光；三个 pass 均无反馈，当前帧从骷髅到最终图一次完成。

### 关键算法

**1. 平滑布尔骷髅建模。** 球和盒的并、差骨架对应 [二维SDF组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md) 中同样的符号与 `min/max` 规则，这里扩展到三维并大量使用多项式 `smin/smax`。输入是世界点，输出是被 `.5` 缩放的场景步长；每次 `map` 都会执行整套颅骨组合和一次 8 角点 value noise，平滑与三角函数形变使其只是近似距离。

**2. 有限步数 sphere tracing。** 这对应 [SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的命中骨架，但返回值没有独立命中标记。`while(i++<IT)` 最多执行 64 次，精度 `p=PR*close` 只在初始化时计算，实际恒为 `0.0005`。停止条件是近表面、超过 3 或耗尽迭代。一次 Buffer A 像素最多先调用 64 次 `map`，随后无条件 4 次法线 `map`，总计 68 次；法线是死计算，删除后当前输出逐像素一致且显著减负。

**3. 材质编号与注释实现冲突。** `map` 始终返回编号 39，但 `castRay` 只在未停止的步尾写入 `id`；若第一步立即满足停止，编号仍为 0。`render` 声明了 `p`、计算了 `pos/nor`，主函数也计算 `mo`，这些均不影响输出；源码没有漫反射、阴影或基于法线的照明，所谓主体明暗实际主要是深度雾与 gamma。

**4. 亮度到网点覆盖。** Buffer B 的圆点核属于 [二维SDF组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md) 的距离转覆盖思路，但抗锯齿宽度固定为 `.1` 单元而非 `fwidth`。亮度范围理论可到 1.35，半径先乘 `CEL` 再 `ceil`，因此亮处形成更大的白点；单元采样使用 `ceil` 的右上角而不是中心，边缘坐标依赖 clamp sampler。

**5. 两个频谱 texel直接控制 RGB 错位。** 这可与 [音频频段到视觉参数的稳定映射](../公共逻辑/音频频段到视觉参数的稳定映射.md) 对照：本例没有频段聚合、动态压缩、attack/release 或输出钳制，每像素读取 2 个 FFT texel，再采样 Buffer B 3 次。`amp=0.5-low+0.5*high` 会让低频增强反而降低控制值；当 `amp<=0` 时 `smoothstep(0,amp*CEL/2,...)` 的边缘次序不满足规范要求，结果依赖实现。

### 难点效果怎样形成

- **主体层**：复杂 SDF 提供骷髅剪影和孔洞，旋转相机与深度雾让固定灰度材质仍有前后层次。
- **印刷层**：离散 `CEL` 网格、角点亮度和取整半径把连续灰度转成粗粒黑白网点，分辨率越高单元只分档增大。
- **故障层**：两个 FFT 点改变周期横移阈值，RGB 使用不同偏移系数，于高反差网点边缘形成彩色错版。
- **屏幕层**：动画 hash 颗粒、暗角、每单元水平线与红色边缘辉光补成旧显示器/海报质感。
- 把 Image 的输入由 Buffer B 替换为 Buffer A，骷髅与音频 RGB 错位仍在，但印刷网点完全消失；把三个偏移系数都替换成 0.04 后亮度运动保留而彩边消失；删除 Buffer A 的 `calcNormal` 调用不会改变画面，因为 `nor` 未被读取。

## 其他信息

### 可复用技巧

- 把主体渲染、网点化和 glitch 分成三个 pass，能清楚控制每层风格强度。
- Halftone pass 应读取亮度并控制点半径，而不是直接对 RGB 做普通阈值。
- 音频 FFT 适合驱动 glitch 强度、RGB 偏移和颗粒，而不是强行改变 SDF 主体。
- 保留可切换的原始主体 buffer，便于比较“无网点”和“网点后处理”的差异。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 原学习拆解

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、音频、鼠标、键盘与交互控制。难度 5，定位：参考样本。

学习说明：

deadly_halftones 是一个“SDF 主体 -> halftone 后处理 -> audio glitch”的三段式风格化案例。Buffer A 用 SDF/raymarch 渲染骷髅，Buffer B 根据亮度生成印刷网点，Image pass 再读取 musicstream FFT 控制 glitch、RGB split、颗粒、暗角和扫描线。它适合放在风格化后处理与音频交互的交叉章节中学习。

学习要点：
- Buffer A 的 SDF 骷髅是主体源画面，Buffer B 的 halftone 才是可迁移的风格化层。
- Halftone pass 应根据亮度控制网点半径，而不是简单 RGB 阈值化。
- Image pass 从 musicstream FFT 读取低/中频能量，驱动 glitch、RGB split、grain 和扫描线。
- 三段式链路应拆开调试：原始骷髅、网点图、音频故障合成。

练习方向：
- 第一阶段只看 Buffer A 主体。调试 `sdSkull()`、`map()`、`castRay()`、`calcNormal()`、法线、阴影和基础骷髅明暗，先得到稳定源画面。
- 第二阶段实现 halftone pass。Buffer B 读取 Buffer A 亮度，用 `make_dot()` / `get_tex()` 控制网点半径，比较亮度驱动网点、普通阈值化和固定半径网点的差异。
- 第三阶段保持 pass 对照。Image pass 增加开关，分别观察无网点骷髅、纯 halftone、音频 glitch 前、最终合成四个阶段。这样能分清主体、风格化层和故障层。
- 第四阶段接 musicstream FFT。读取低频/中频 `amp`，用它驱动 RGB 采样偏移、glitch 强度、颗粒密度、扫描线扰动和采样 offset。无音频时用固定/合成频谱做 fallback，并标明动态不完整。
- 第五阶段补平面设计质感。叠加 vignette、scan/cell line、grain、颜色错位、脏旧屏幕和海报调色，每层单独开关，整理“SDF 主体 -> 网点海报 -> 音频故障合成”的三段式流程。
- 第六阶段写可迁移边界。骷髅是场景主体，halftone pass 才是通用设计工具；音频不是 metadata，而是最终 glitch 的控制信号。源码许可未明，复用前需回查。
- 增加 pass chain inspector。固定同一时间点并排展示 Buffer A 原始骷髅、Buffer B halftone、Image audio glitch、最终调色，帮助学习者看到风格不是在一个函数里完成的。
- 做 halftone 网点参数面板。调 dot 网格尺寸、亮度到半径映射、旋转角、抗锯齿宽度和黑白/彩色模式，区分印刷网点与普通阈值化。
- 建 audio FFT fallback。显示 musicstream 低频/中频能量、采样 texel、合成频谱 fallback 和最终 glitch offset，让本地无音频时也能讲清动态控制来源。
- 做 SDF 主体简化版。用基础球/盒先走一遍 halftone/glitch 后处理，再切回骷髅，说明可迁移的是后处理链路而不是骷髅几何。
- 前端展示建议：提供 Buffer A/B/Image 标签、halftone 参数、audio meter、glitch layer toggles、fallback 开关和源码许可待查提示。

### 二次复查记录

复查日期：2026-07-03

这是一个“三段式”后处理案例：Buffer A 生成 SDF 骷髅，Buffer B 把画面转成 halftone 网点，Image pass 再叠加音乐驱动的 glitch、RGB split、颗粒和暗角。它确实依赖 `musicstream`，没有音频时最终的动态强度会明显不完整。

源码关键路径：

- Buffer A 的 `sdSkull()` 用球体、盒体、smooth min/max、噪声形变和牙齿结构拼出骷髅 SDF。
- `map()`、`castRay()`、`calcNormal()`、`render()`、`setCamera()` 组成基本 raymarch 渲染路径。
- Buffer B 的 `make_dot()` / `get_tex()` 按屏幕网格计算 halftone dot，依据亮度控制圆点半径，形成印刷网点风格。
- Image pass 的 `amp` 从 musicstream FFT 纹理读取低频/中频能量，例如 `texelFetch(iChannel1, ivec2(20,0),0).x` 和 `ivec2(400,0)`。
- 音频强度会改变采样偏移 `off`，再分别采样 Buffer B 的 RGB 通道，得到音乐响应的颜色错位和 glitch。
- 末端还叠加 `hash2` grain、vignette、scan/cell line，让画面更像脏旧屏幕或海报印刷。

可学习点：

- 很适合拆成教学链路：SDF 主体 -> halftone 后处理 -> audio glitch 合成。
- 音频输入不是装饰性 metadata，而是 Image pass 的关键控制信号；本地预览要补足 musicstream 才能正确观察动态。
- halftone pass 可单独复用到其他 shader，尤其适合把写实/体积画面转成平面设计风。

### 质量审计记录

审计结论：这是 SDF 骷髅、halftone 网点后处理和 musicstream 驱动 glitch 的三段式案例，源码没有明确统一许可证。它应放在 composition.style-illustration / halftone postprocess 节点，并与 systems.audio-interaction 交叉引用。

教学拆解应按 pass 链路讲：Buffer A 用 `sdSkull/map/castRay/calcNormal/render` 生成基础 SDF 骷髅；Buffer B 的 `make_dot/get_tex` 根据亮度控制网点半径，转成印刷 halftone 风格；Image pass 从 musicstream FFT 读取低/中频能量，用音频强度改变 RGB 采样偏移，叠加 glitch、RGB split、grain、vignette 和 scan/cell line。音频不是 metadata，而是最终动态的控制信号。

质量边界：没有 musicstream 时最终 glitch 强度不完整；骷髅是场景主体，halftone pass 才是可迁移的设计工具。手册中应把它拆成“SDF 主体 -> halftone -> audio glitch”三张图。
