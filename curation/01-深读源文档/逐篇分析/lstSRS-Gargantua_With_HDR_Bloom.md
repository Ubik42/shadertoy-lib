# Gargantua With HDR Bloom

```yaml
id: lstSRS
name: Gargantua With HDR Bloom
author: sonicether
source_url: https://www.shadertoy.com/view/lstSRS
local_folder: assets/love-top-1000/000489-lstSRS-Gargantua_With_HDR_Bloom
render_sample: artifacts/render-samples/lstSRS-Gargantua_With_HDR_Bloom.png
deep_status: reviewed_visual_and_code_gargantua_lensing_hdr_bloom_quality
```

## 简介

一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。

## 视觉理解

本地截图可信。画面明显是在复现 Interstellar 的 Gargantua 黑洞：中心暗圆，吸积盘被引力弯曲成上下环，横向亮带穿过黑洞，整体强 HDR bloom 发白。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
引用 公共逻辑::中心引力近似的逐步射线弯折
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标状态：xy=相机控制，z>1 表示正在拖动
    噪声纹理：256x256 查表纹理，Buffer A iChannel0，repeat+mipmap
    盘面纹理：RGB 吸积盘细节，Buffer A iChannel1，repeat+mipmap
输出
    最终颜色：RGBA，色调映射后的黑洞与多尺度光晕，A=1
核心数据
    弯曲射线：三维位置+单位方向，世界空间，每步向原点偏折
    盘面不透明度：累计权重，范围目标=0..1，当前射线样本内
    Buffer A 主色状态：当前帧写回、下一帧从 iChannel2 读取的 RGBA 历史颜色
    Buffer B 多尺度图集：当前帧 RGB，在同一纹理打包 1..8 级降采样
    Buffer D 模糊图集：当前帧 RGB，八个尺度经横纵高斯模糊

Pass/模块依赖
    Buffer A 当前帧：iChannel0=噪声，iChannel1=盘面，iChannel2=上一帧 Buffer A -> 写时域混合主色
    Buffer B 当前帧：读当前帧 A -> 写多尺度图集
    Buffer C 当前帧：读当前帧 B -> 写横向模糊图集
    Buffer D 当前帧：读当前帧 C -> 写纵向模糊图集
    Image 当前帧：iChannel0 读 A，iChannel3 读 D；声明的 iChannel1=B、iChannel2=C 未读取

顶层流程
    射线位置, 弯曲射线方向 = f建立并用鼠标旋转黑洞相机(当前像素, 屏幕尺寸, 鼠标状态)
    如果 鼠标.z<=1：向观察坐标加入当前帧亚像素抖动
    射线位置 += 弯曲射线方向 * 随机首步偏移
    累计盘色=(0,0,0)
    盘面不透明度=0
    对 步索引=0..199：
        到原点距离 = length(射线位置)
        [1] 弯曲射线方向 = f按反距离平方逐步偏向原点(弯曲射线方向, 射线位置, 强度=5/200, 软化量=0.000001)
        射线位置 += 弯曲射线方向 * 0.075
        覆盖率, 盘面颜色 = f采样噪声吸积盘(射线位置, 时间, 噪声纹理, 盘面纹理)
        如果 几何覆盖率<0.01：吸积盘子过程早返回，但外层 200 步循环不停止
        [2] 累计盘色, 盘面不透明度 = f按剩余透射率前到后合成(累计盘色, 盘面不透明度, 盘面颜色, 覆盖率)
        [3] 累计盘色 += f计算环形薄雾加色(射线位置) * (1-盘面不透明度)
    注意：外层循环固定 200 步，没有出界、命中或不透明度饱和早停
    当前样本颜色 = 累计盘色 * 0.0001
    上一帧主色 = f线性采样(Buffer A 上一帧, 当前像素)
    [4] 如果 鼠标.z>1：Buffer A 主色状态 = clamp(当前样本颜色,0,1)
        否则：Buffer A 主色状态 = clamp(mix(当前样本颜色, 上一帧主色, 0.9),0,1)

    Buffer B 多尺度图集 = f用一四八十六采样打包八级降采样(Buffer A 主色状态)
    Buffer C 横向模糊图集 = f九点横向高斯模糊(Buffer B 多尺度图集, 仅uv.x<0.52)
    Buffer D 模糊图集 = f九点纵向高斯模糊(Buffer C 横向模糊图集, 仅uv.x<0.52)
    [5] 多尺度光晕 = f双三次重建并加权八级模糊(Buffer D 模糊图集, 每级4个纹理tap)
    HDR输入色 = (Buffer A 主色状态 + 0.08*多尺度光晕) * 200
    [6] 最终颜色 = f应用幂曲线压缩颜色分级与显示Gamma(HDR输入色)
```

### 逻辑梳理

一句话心智模型：沿每条射线固定走 200 步并向奇点逐步弯折，在途中合成吸积盘与薄雾，再用时域混合稳定主图、用八级当前帧图集构造 HDR 光晕。

1. **建立可抖动的相机射线。** Buffer A 消费当前像素和鼠标位置，生成世界空间射线并旋转相机。鼠标未拖动时，它用当前帧随机数加亚像素 jitter 和首步 dither，产生每帧略有差异的射线，供后续时域混合平均。
2. **用 200 步近似引力透镜。** 上一步的射线在每步按反距离平方向原点偏折，归一化后前进 `15/200=0.075` 世界单位，产生弯曲采样路径。外层循环没有命中、出界或不透明度饱和早停，所以每像素预算固定。
3. **在弯曲路径上合成吸积盘。** 每个路径点先评估环盘几何覆盖率，低于 0.01 时只让 `GasDisc` 子过程返回；有效时再做 10 次 3D 噪声查表和 1 次盘面纹理采样。盘色和覆盖率按剩余透射率前到后合成，产生当前射线的主体颜色与不透明度。
4. **在盘面之后追加环形薄雾。** 上一步的剩余透射率调制环形距离发光，每个外层步都执行加色，产生围绕黑洞的柔亮薄雾。它不更新不透明度，因此是受盘面遮挡调制的额外发光层。
5. **用上一帧平均当前样本。** 200 步累积色乘 `0.0001` 后与上一帧 Buffer A 按“当前 10%、历史 90%”混合，产生当前 Buffer A。鼠标正在拖动时同时关闭 jitter 和历史混合，以避免相机变化导致鬼影；这是唯一的上一帧依赖。
6. **把主图打包成当前帧光晕图集。** Buffer B 用 1、4、8、16 级过采样策略把当前 Buffer A 打包为 8 个尺度，Buffer C 和 D 再在图集左侧有效区依次做 9 tap 横向、纵向高斯。Image 只消费当前 A 和 D，绑定的 B/C 通道未读取。
7. **重建八级光晕并映射到显示。** Image 对 Buffer D 的每个尺度执行 4 tap 双三次读取，共 32 个纹理 tap，加权得到多尺度光晕。光晕以 0.08 加回主色并整体乘 200，再经幂曲线、有理压缩、颜色分级和显示 gamma，形成高亮吸积盘与电影式 HDR Bloom。

### 关键算法

**1. 每步方向偏折是视觉化引力透镜，而非 SDF raymarch。** 该路径属于[中心引力近似的逐步射线弯折](../公共逻辑/中心引力近似的逐步射线弯折.md)：`WarpSpace` 使用 `normalize(rd + normalize(-p) * 5/(|p|^2+1e-6)/200)`，随后固定前进 `0.075`。固定 200 步是唯一外层停止条件，采样值不控制步长；靠近原点时偏折迅速增强，足以把盘面卷到黑洞上下方，但不求解相对论测地线。

**2. 盘面使用前到后 Alpha，但密度到 Alpha 是艺术映射。** 这部分对应[固定步长前到后体积Alpha合成](../公共逻辑/固定步长前到后体积Alpha合成.md)的 `C+=(1-A)alpha*c`、`A+=(1-A)alpha` 骨架。`GasDisc` 的 `coverage` 来自径向 `pcurve`、盘厚、bloomFactor 和乘法噪声，最后乘 `1200/200` 后钳制，并非 `1-exp(-sigma*rho*ds)`；外层也不因 `alpha` 接近 1 而停止。覆盖率低于 `0.01` 时只提前返回本次 `GasDisc`，本轮 `Haze` 和后续 199 轮仍继续。

**3. Haze 是受剩余透射率调制的加色层。** `Haze` 通过到细环 torus 的距离倒数平方构造 `bloomDisc`，黑洞中心半径 `0.5` 内清零，再乘 `(1-alpha)` 加色。它不更新 Alpha，因此不是与盘面相同的消光介质；删除它仍保留弯曲薄盘，但盘周围连续雾光和后续 Bloom 输入会显著减弱。

**4. 时域 AA 实际是固定历史指数混合。** 当前帧 jitter 改变射线样本，Buffer A 通道 2 读取自身上一帧，再以 `mix(current, previous, 0.9)` 累积。没有帧号初始化、运动矢量、邻域裁剪或收敛停止；鼠标按下时历史权重和 jitter 都变为 0，以避免交互拖影。静止镜头每帧推进一次，理论历史权重按 `0.9^n` 衰减。

**5. 多尺度图集是无亮阈值的当前帧 Bloom 变体。** 它复用[当前帧屏幕空间加权邻域Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)的“当前帧邻域扩散再加回”骨架，但没有显式 bright pass；黑背景让它视觉上主要扩散亮盘。Buffer B 调用 1/4/8/16 倍 oversampling 构建器，单个有效图块分别执行 1、16、64 或 256 次读取，越界图块在循环前返回；C、D 各在 `uv.x<0.52` 时读取 9 tap。所有后处理都读本帧上游 Buffer，不读上一帧。

**6. 重建、曝光与色调映射共同制造“HDR”观感。** `GetBloom` 对 8 个尺度分别用 `BicubicTexture` 的 4 tap 重建并赋予不同权重，光晕乘 `0.08` 加回后整体乘 `200`。随后 `pow(1.5) -> c/(1+c) -> pow(1/1.5)`、smoothstep 型曲线、分通道幂和 `0.7/2.2` gamma 压缩高光。Buffer A 已经钳到 `[0,1]`，这里的强烈发白主要来自重建加色与后段曝光，并非保留无限 HDR 值的物理管线。

### 难点效果怎样形成

- **Gargantua 轮廓：** 200 次朝奇点偏折让同一盘面在黑洞上下形成弯曲像；盘内径、厚度和中心半径清零共同保住中央暗区。
- **盘面细节：** 两组乘法噪声分别控制颜色与覆盖率，角向时间偏移让纹理沿盘旋转，盘面外部纹理再提供细碎结构。
- **稳定而明亮的电影质感：** 90% 历史混合压低单帧随机颗粒，8 尺度图集和横纵高斯把窄亮盘扩成宽光晕，最终曝光和 tone mapping 再把高亮推到发白。
- **删层验证：** 删除 `[1]` 的 `WarpSpace` 只保留固定直线推进，吸积盘纹理和 Bloom 仍在，但上下透镜环会退回普通薄盘；删除 `[5]` 的 Buffer B/C/D 链，黑洞与盘面几何仍清楚，宽范围外溢光消失；把 `[4]` 历史权重设为 0，静态构图不变但盘面颗粒和闪烁明显增加。

## 其他信息

### 可复用技巧

- 黑洞视觉可用每步向奇点偏折 ray direction 近似实现。
- 吸积盘用 torus 距离和噪声密度组合即可建立基础形态。
- 高亮天体效果需要多尺度 bloom，不只是提高曝光。
- temporal AA 能降低高迭代采样的颗粒感。

### 局限

- 引力透镜是视觉近似，不是严格相对论光线追踪。
- 没有背景星场，作者也在描述中提到未来可加。
- 多 pass bloom 对本地渲染顺序和精度较敏感。

### 历史教学内容

#### 当前代码阅读

多 pass 结构。Buffer A 是主黑洞渲染，定义 `ITERATIONS 200` 和 `TEMPORAL_AA`。`WarpSpace` 在每一步把 ray direction 拉向奇点，近似引力透镜；`GasDisc` 用 torus/噪声定义吸积盘密度与颜色；`Haze` 给盘周围加发光雾。主循环逐步 `WarpSpace`、前进、采样 GasDisc/Haze，形成弯曲盘面。

Buffer B 做多 octave bloom 抓取；Buffer C/D 做横向和纵向高斯模糊；Image 用 bicubic 读取 bloom，`GetBloom` 分多尺度叠加，再加回主色。作者描述也强调高质量 bloom 是正确观感的关键。

#### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。

学习要点：
- 黑洞视觉可用每步向奇点偏折 ray direction 近似实现；它不是严格广义相对论模拟，但足以产生强烈的引力透镜观感。
- 吸积盘由 torus 距离、噪声密度和径向颜色共同塑形，Haze 负责补足黑洞周围的体积辉光。
- 主渲染和后处理同等重要：没有多尺度 bloom，吸积盘的 HDR 亮度不会形成电影感的外溢光。
- temporal AA 和迭代采样配合使用，能降低高步数体积/盘面采样的颗粒和闪烁。

练习方向：
- 第一阶段建立直线 raymarch 基线。先写背景网格或简单星空，再在每一步把 ray direction 轻微拉向中心，对比弯曲前后的背景、盘面和黑洞轮廓。
- 第二阶段说明透镜近似。输出每步方向偏折量、离中心距离和最终 ray 方向，明确这是视觉近似引力透镜，不是严格广义相对论求解。
- 第三阶段搭吸积盘密度。用 torus 距离生成薄盘，再叠加噪声、径向颜色、速度/角度调制和薄雾层，分开显示薄盘、haze、黑洞遮挡和 HDR 亮部。
- 第四阶段加入 temporal 稳定。添加 temporal jitter 或帧间累积，观察高亮细节、盘面噪声、黑洞边缘和 bloom 输入的稳定性变化。
- 第五阶段实现 bloom 链路。单独做亮部提取、降采样、多尺度横纵向模糊、bicubic/普通采样合成和 tone mapping，每个 mip/尺度都输出预览。
- 第六阶段做主渲染/后期对照。分屏比较只有透镜无 bloom、只有 bloom 无透镜、两者都有、只有 tone mapping 四种版本。
- 第七阶段调 HDR 亮度。测试吸积盘亮度、haze 强度、bloom 阈值和 tone mapping 参数，观察电影感如何来自 HDR 输入和多尺度后期共同作用。
- 第八阶段写边界说明。它不是严格广义相对论光线追踪，也没有背景星场；核心价值是透镜近似、吸积盘体积密度和 HDR bloom 后期链路。
- 增加 ray bending inspector。沿一个像素记录每步到奇点距离、方向偏折量、raypos、命中/遮挡状态和最终方向，解释视觉近似透镜如何弯出上下吸积盘。
- 做吸积盘密度分解。单独显示 torus 几何距离、噪声密度、颜色温度、alpha、haze 和黑洞遮挡，避免把 bloom 误认为盘面结构本身。
- 建 bloom octave 面板。显示 Buffer B 多尺度亮部、Buffer C 横向模糊、Buffer D 纵向模糊、Image `GetBloom()` 各 octave 贡献和最终加回强度。
- 做 temporal AA 稳定性对照。关闭/开启 TAA、不同 jitter 和不同历史权重下比较盘面颗粒、边缘闪烁和 bloom 输入噪声。
- 前端展示建议：提供 ray bending trace、disc/haze layers、HDR threshold、bloom octave stack、TAA compare、tone mapping controls 和“非严格物理”提示。

### 二次复查记录

这篇应该放在“视觉近似光线弯曲 + HDR bloom”的章节，而不是严格物理黑洞模拟。它的结构很清楚：Buffer A 负责生成高动态范围的黑洞和吸积盘，Buffer B/C/D 把亮部整理成多尺度模糊，Image 再把 bloom 加回并 tone map。电影感主要来自主渲染和 bloom 的配合，缺一边都会失真。

Buffer A 中 `ITERATIONS=200`，主循环每步先 `WarpSpace(eyevec, raypos)`，把 ray direction 朝奇点方向轻微偏折，再推进 `raypos`。这是一种逐步弯曲射线的视觉近似：不解广义相对论测地线，但足以让吸积盘在黑洞上下方被拉成环。`GasDisc()` 用环状坐标和噪声纹理定义盘面覆盖率、颜色和 alpha，`Haze()` 在盘周围加额外发光雾，让高亮不只来自薄盘。

Temporal AA 也不能忽略。Buffer A 会用 jitter/dither 采样，并在开启 `TEMPORAL_AA` 时读取历史帧缓解 200 步采样仍然存在的颗粒感。这个逻辑让它更像一个持续收敛的电影镜头，而不是单帧解析图。

Bloom 是它的第二主角。Buffer B 把亮部打包成多 octave bloom 图，Buffer C/D 做横向/纵向模糊，Image 用 `GetBloom()` 从多个 octave 重建光晕，再 `color += GetBloom(uv) * 0.08` 加回主色。随后曝光乘到很高，再做压缩式 tone mapping 和调色。手册中应明确：黑洞主体的几何弯曲提供识别度，HDR bloom 提供“Interstellar 式发白、过曝、发光盘”的观感；只调 raymarch 不调 bloom，很难得到同类效果。

### 质量审计记录

本轮复核把它稳定归入“视觉近似引力透镜 / HDR bloom 天体”。本地样张完整呈现 Gargantua 式黑洞和过曝吸积盘；源码结构是 Buffer A 主渲染、Buffer B 多尺度 bloom 降采样、Buffer C/D 横纵向模糊、Image bicubic 重建与 tone mapping。

学习价值要同时看主渲染和后期。Buffer A 用 `ITERATIONS=200`，每步 `WarpSpace()` 把 ray direction 拉向奇点，随后采样 `GasDisc()` 与 `Haze()`；这不是严格相对论求解，但足以形成上下弯曲的吸积盘。Bloom 链路再把亮部做成多 octave 光晕，否则黑洞识别度有了，电影式发白发光感会不足。

本地源码未见明确开源许可文本；知识库中按技术分析归档。分类时应标注为视觉近似和多 pass 后期案例，而不是物理正确黑洞模拟。
