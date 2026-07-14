# Palette Dithering Test

```yaml
id: MtjGRd
name: Palette Dithering Test
author: Flyguy
source_url: https://www.shadertoy.com/view/MtjGRd
local_folder: assets/love-top-1000/000220-MtjGRd-Palette_Dithering_Test
render_sample: artifacts/render-samples/MtjGRd-Palette_Dithering_Test.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 C64 调色板抖动实验。shader 先 raymarch 一个重复 SDF 几何场，再把光照强度通过 Bayer 阈值映射到 8 色子调色板，在低分辨率感和离散色阶里保留三维明暗。

## 视觉理解

截图像低色数复古计算机渲染：蓝紫背景里有一个由球、盒、圆柱组合出的机械/抽象结构，明暗被压进离散色阶，左侧还能看到调色板色条。边缘和渐变区域有明显 Bayer 抖动，不追求真实材质，而是把 3D raymarch 结果转成 C64 风格。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::有限调色板相邻色有序阈值抖动
函数 f选择有序抖动色(强度, 逻辑像素):
    [1] 浮点索引 = f钳制(强度, 0, 1) * 7
    下色 = 子调色板[f整数部分(浮点索引)]
    上色 = 子调色板[f整数部分(浮点索引) + 1]
    阈值 = f采样Bayer纹理(逻辑像素 / 纹理分辨率).r
    返回 f选择(下色, 上色, f小数部分(浮点索引) > 阈值)
函数 f场景距离(世界点):
    重复点 = f重复(世界点 - 2, 周期4)
    [2] 返回 f并集(半径24的内侧球, 盒内重复球, 盒内三轴圆柱网)
函数 f光线步进位置(射线起点, 射线方向):
    行进距离 = 0
    [3] 最多循环 196 次:
        场距 = f场景距离(射线起点 + 射线方向 * 行进距离)
        行进距离 += 场距
        如果 场距 < 0.002: 结束循环
    返回 射线起点 + 射线方向 * 行进距离
函数 f主图像(像素坐标):
    f初始化16色与8色子调色板()
    量化像素 = f向下取整(像素坐标 / 2) * 2
    [4] 射线 = f构造并旋转相机射线(量化像素 / 分辨率.y, 时间)
    命中位置 = f光线步进位置(射线.起点, 射线.方向)
    [5] 法线 = f六次场查询法线(命中位置, 0.1)
    明暗 = f漫反射高光与距离衰减(命中位置, 法线, 射线.方向, 时间)
    输出色 = f选择有序抖动色(明暗, 量化像素 / 2)
    [6] 如果 量化像素.x / 分辨率.y < 0.05: 输出色 = f选择有序抖动色(量化像素.y / 分辨率.y, 量化像素 / 2)
    返回 f组装RGBA(输出色, 1)
```

### 逻辑梳理

1. Image 是单 Pass；每个 2×2 屏幕像素块先共用一个量化后的 fragCoord，再按画面高度构造相机平面坐标。
2. 自动模式让相机绕世界旋转，射线进入由内侧大球、盒内重复球和三轴细圆柱组成的 SDF 测试场景。
3. 射线最多推进 196 次，场距低于 0.002 时停止；源码没有最大距离、命中布尔值或未命中分支，耗尽预算也会把最后位置当作表面。
4. 命中位置用六次中心差分场查询求法线，再计算漫反射、高光和线性距离衰减，得到一个连续标量 shade。
5. shade 只决定手工排序的 8 色子调色板上的浮点索引；8×8 Bayer 纹理阈值在相邻数组项之间做空间选择，没有保存或传播量化误差。
6. 左侧 5% 宽度在完整场景着色之后再次执行同一调色函数，用纵坐标画色阶预览；RGB 是选中的调色板色，A 固定为 1。
7. 所有数据都来自当前帧；唯一外部资源是 Bayer 纹理，没有 Buffer、上一帧依赖或反馈停止条件。

### 关键算法

**1. 调色板选择是有序阈值，不是最近色搜索或误差反馈。** 本例接入[有限调色板相邻色有序阈值抖动](../公共逻辑/有限调色板相邻色有序阈值抖动.md)：源码先令 idx=clamp(x,0,1)*7，以 int(idx) 和 int(idx)+1 取得数组中相邻两色，再用 fract(idx)>dith 做二选一。x 是连续明暗，idx 的整数部分是色阶段，小数部分是期望的“上色”面积比例，dith 是当前 Bayer 单元阈值；阈值在一个 8×8 周期内按秩分布，空间占比近似该小数部分。颜色距离从未参与选择，子调色板的数组顺序就是亮度路径；也没有 Floyd-Steinberg 一类把当前量化误差送给邻像素或下一帧的反馈。

这里存在源码级越界：当 x>=1 时 idx=7，代码仍先读取 subPalette[8]，即使 fract(idx)=0 最终应选下色，该读取也已是未定义行为。安全实现应对最高端点单独返回第 7 色，或把基索引限制到 0..6。c1/c2 虽先置零后覆盖，不属于未初始化。

**2. SDF 只是制造丰富明暗的测试载体。** 每次 Scene 查询固定调用 2 次球距离、2 次盒距离、3 次圆柱距离和 1 次三维重复；负球距离构成半径 24 的内侧边界，周期 4 的局部点同时用于盒内球阵列与三轴圆柱网。opS 已定义但从未调用，布尔结构只使用并集 opU 和交集 opI。

**3. 步进与公共骨架的差异是缺少未命中协议。** [SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)要求命中阈值、最大步数和最大距离共同返回有效性；本例 RayMarch 只有 196 步和 0.002 阈值，既无最大距离，也不记录是否因预算耗尽。若第 k 步命中，主追踪做 k 次 Scene，随后 Normal 固定再做 6 次，所以每像素总场查询是 7..202 次；最坏对应 404 次球、404 次盒、606 次圆柱距离。负场距也会立即满足 sceneDist<MIN_DIST，这依赖当前 CSG 与相机初态没有把射线置于错误负区。

**4. 坐标先像素化，再进入高度归一化相机。** floor(fragCoord/2)*2 让 2×2 物理像素共享着色结果；uv=fragCoord/iResolution.y 使 x 范围随宽高比增长，aspect=iResolution.xy/iResolution.y 再把相机中心放在 aspect/2。射线起点和方向依次在 yz、xz 平面旋转，这是世界/相机姿态变化；Bayer 坐标则使用量化像素/2，是独立的逻辑像素格。AUTO_MODE 已定义，因此 mouse 变量和条件编译的手动相机分支在当前构建中不影响输出。

**5. 法线与照明有意简化。** Normal 用 ±0.1 的三个轴偏移，固定 6 次 Scene 查询；若六个样本完全相等，normalize(0) 没有保护。漫反射写成 dot(normal,normalize(-lightPos))，方向只由世界原点到光位置决定，并不是注释容易让人以为的“表面到点光源”方向；高光才使用 position-lightPos。随后 (16-distance(position,lightPos))/16 可能为负，但调色函数会把最终 shade 钳到 0。Shade 的 rayOrigin 参数未使用，行尾逗号把衰减和后续赋值连成逗号表达式，虽可工作但可读性差。

**6. Bayer 资源与真实采样成本决定稳定点阵。** iChannel0 是本地 8×8 byte 纹理，nearest、repeat、vflip=false、srgb=false，不使用 mipmap；逻辑像素除以 8 后由 repeat 周期复用，所以图案不随时间闪烁。普通像素调用 GetDitheredPalette 1 次，即 1 次纹理读取；左侧预览像素先完成场景着色的 1 次，再覆盖式读取 1 次，共 2 次。预览分支不会节省最前面的最多 202 次场查询。当前代码没有其他纹理、未初始化状态或除零保护；默认非零分辨率和 8×8 资源有效。

### 难点效果怎样形成

复古观感不是单纯“降分辨率”：2×2 块化先固定大像素轮廓，SDF 光照提供连续明暗，手工排列的 8 色路径限制可用颜色，Bayer 阈值再把单个连续色阶变成稳定的空间密度。左侧色条把色序和阈值过渡直接暴露出来，便于发现数组排序或端点错误。

把 Bayer 阈值替换成常数 0.5 后，几何、光照和 8 色选择仍在，但 8×8 规则点阵消失，色阶边界变成大片同步跳变。关闭 DITHER 走源码的 else 分支时，fract(idx) 会做连续 RGB 插值，明暗更平滑，却不再保证输出只属于有限调色板。若保留 Bayer 而把 subPalette 顺序打乱，抖动结构仍稳定，但相邻色可能亮度倒置，三维读形会破碎。

它与误差扩散、随机抖动和蓝噪声都可能视觉上减少 banding，但算法不同：本例不读取邻像素结果、不传递残差、不积累历史，只按固定 8×8 阈值决定当前像素。SDF 也不是该抖动算法的一部分，换成照片亮度或二维渐变仍可复用同一量化步骤。

## 其他信息

### 可复用技巧

- 抖动应该接在照明之后，把连续 shade 值压到有限调色板。
- Bayer texture 可以替代随机噪声，得到稳定、复古、可控的点阵。
- 左侧色条用于自检调色板映射，是很好的教学可视化设计。

### 局限

- 依赖一张 Bayer matrix 纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 教学拆解建议

- 教学书中放入“后处理/复古色彩量化”章节，和普通 noise dithering 区分。
- 可补 Bayer matrix threshold 与随机噪声 dithering 的差异。
- 前端标签建议补 c64-palette、ordered-dithering、bayer-threshold-texture、palette-preview。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

一个 C64 调色板抖动实验。shader 先 raymarch 一个重复 SDF 几何场，再把光照强度通过 Bayer 阈值映射到 8 色子调色板，在低分辨率感和离散色阶里保留三维明暗。

学习要点：
- 这篇的主题是“连续渲染结果如何压进有限调色板”，SDF 几何只是测试载体。
- 调色板量化应接在照明之后，把连续 shade 值映射到相邻两种 palette 颜色之间。
- Bayer ordered dithering 用固定阈值图案替代随机噪声，得到稳定、复古、可控的点阵渐变。
- 左侧调色板色条是优秀的自检 UI，能立刻确认 palette 顺序、子调色板选择和阈值映射是否正确。
- 这种后处理适合 C64/复古计算机/低色数风格；和随机噪声 dithering、蓝噪声 dithering 的颗粒气质不同。

练习方向：
- 第一阶段做直接 palette 量化。定义 4 色、8 色、16 色 palette，把连续灰度和连续 RGB 直接映射到最近颜色，观察 banding、色阶跳变、亮度损失和色相漂移。先感受有限调色板的基本限制。
- 第二阶段加入相邻色插值索引。把连续 shade 值映射到浮点 palette index，拆出 lower color、upper color 和 `fract(index)`，理解 ordered dithering 实际是在相邻两色之间做空间比例混合。
- 第三阶段加入 Bayer 阈值。用 Bayer matrix 在相邻两色之间 ordered dithering，对比无抖动、随机噪声、Bayer、蓝噪声四种输出。记录稳定性、复古图案感、颗粒感和动画闪烁差异。
- 第四阶段测试不同输入。把 2D 渐变、球体光照、SDF raymarch 场景、高频纹理、文字和暗部雾分别量化，记录细节丢失、低亮度断层和高光压扁问题。几何只是测试载体，主题是渲染后量化。
- 第五阶段加入 palette preview。画面左侧显示 palette 色条、子 palette 选择、浮点索引、Bayer 阈值和当前像素选择结果，训练调试顺序和映射错误。这个自检 UI 很适合前端学习面板。
- 第六阶段整理后处理顺序。把流程固定为“连续渲染/照明 -> shade 强度 -> palette index -> ordered dithering -> 最终显示”，并做一个错误版本在光照前量化，比较阴影和高光的损失。
- 第七阶段做风格化 preset。尝试 C64、Game Boy、Pico-8、单色墨水和自定义 8 色主题，记录每套 palette 对材质、空间和复古感的影响。有限调色板是风格设计，不只是压缩颜色。
- 第八阶段写类型边界。缺 Bayer 纹理时可用小矩阵常量替代；ordered dithering 的固定图案感不同于随机抖动、蓝噪声和时间抖动，应在教学手册里分开讲。

### 学习拆解与前端展示补充

- 推荐学习定位：这是渲染后调色板量化和有序抖动样本，SDF 场景只是测试载体，主题是连续光照如何压进低色数 palette。
- 前端对照建议：无量化、直接 palette、Bayer ordered dithering、随机噪声、蓝噪声五种模式并排，并保留左侧 palette preview。
- 调试通道建议：显示连续 shade、浮点 palette index、lower/upper color、Bayer 阈值、最终选择色和误差图。
- 风格化价值：C64、Game Boy、Pico-8、自定义 8 色都可复用同一流程，参数重点是 palette 顺序和阈值图案。
- 前端展示建议：做成“Palette Dithering 后处理页”，用色条、自检面板和放大镜解释 ordered dithering 的空间混色。

### 二次复查记录

Palette Dithering Test 是“raymarch 结果后接有限调色板 Bayer dithering”的教材型 shader。它的几何并不复杂，重点在把连续光照强度压到 Commodore 64 风格的 16 色/8 色子调色板，并用有序抖动保留渐变信息。教学时应放在 palette quantization / ordered dithering，而不是普通材质渲染。

`InitPalette` 定义完整 16 色 C64 palette，`subPalette` 选出 8 个偏金属感的颜色。`GetDitheredPalette(float x, vec2 pixel)` 先把连续强度 `x` 映射到 `[0, SUB_PALETTE_SIZE-1]` 的浮点索引，再取 `c1=subPalette[int(idx)]`、`c2=subPalette[int(idx)+1]`。如果启用 `DITHER`，就从 `iChannel0` 的 Bayer matrix 纹理取阈值，比较 `fract(idx)>dith` 来决定用相邻两色中的哪一个。

SDF 场景由大负 sphere 包围盒、重复球、盒体交集和三轴 cylinder grid 构成。`Scene` 里 `opRep(pos-2,vec3(4))` 创建重复 cell，`opI(sdBox(pos,vec3(5.5)), sdSphere(rep,1.0))` 得到限制在盒内的重复球，grid 则由三个方向的 cylinder union 后再与盒体 intersection。这个结构足够产生丰富明暗，服务于调色板测试。

`DOWN_SCALE=2.0` 会先把 `fragCoord` 像素化，`AUTO_MODE` 自动旋转相机。`Shade` 计算漫反射、高光和距离衰减后立即调用 `GetDitheredPalette`，左侧 `uv.x<.05` 还显示调色板色条，方便确认映射是否正常。独特亮点是它把“渲染 -> 量化 -> 有序抖动 -> 自检色条”做成完整小链路。

### 质量审计记录

审计结论：这篇应归入 palette quantization / ordered Bayer dithering / retro postprocess material。它的几何只是测试载体，真正主题是把连续 3D 光照压进 Commodore 64 风格有限调色板。

教学手册中建议按“渲染后量化”讲：`InitPalette` 定义 16 色 C64 palette，再取 8 色 `subPalette`；`Shade` 得到连续明暗强度后立即调用 `GetDitheredPalette`；该函数把强度映射到浮点调色板索引，读取 `iChannel0` Bayer matrix 阈值，用 `fract(idx)>dith` 在相邻两色间做空间抖动。左侧 palette preview 是非常好的自检 UI。

质量边界：源码未见明确许可证，依赖 Bayer matrix texture。学习书中应把它和随机噪声 dithering、蓝噪声 dithering 分开，强调 ordered dithering 的稳定图案感和复古审美。
