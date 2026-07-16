# Texture - Better Filtering

```yaml
id: XsfGDn
name: Texture - Better Filtering
author: iq
source_url: https://www.shadertoy.com/view/XsfGDn
local_folder: assets/love-top-1000/000251-XsfGDn-Texture_-_Better_Filtering
render_sample: artifacts/render-samples/XsfGDn-Texture_-_Better_Filtering.png
deep_status: reviewed_visual_and_code
```

## 简介

一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。

## 视觉理解

截图是一个纹理滤波对比画面：大面积模糊色块中间有分界线，左右两侧展示普通双线性采样和改进采样的差别。重点不是造景，而是让滤波伪影在屏幕上直接可见。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    演示纹理：二维 RGB 采样器，repeat 寻址、mipmap 过滤，通道 0；仅有 shader.json 远端路径，仓内资源缺失
输出
    最终颜色：RGBA，显示空间，alpha=1
核心数据
    放大纹理坐标：二维位置，归一化纹理空间，仅覆盖约屏幕宽度的 0.1 倍范围
    texel 内位置：二维权重，范围=[0,1)
    比较相位：标量，范围=[-1,1]，符号选择过滤方法

顶层流程
    [1] 屏幕坐标 = 当前像素 / 屏幕尺寸.x
    放大纹理坐标 = 0.1 * 屏幕坐标
    [2] 默认颜色 = texture(演示纹理, 放大纹理坐标).rgb
    [3] 平滑颜色 = f用平滑权重执行单次双线性采样(演示纹理, 放大纹理坐标)
    [4] 比较相位 = sin(π * 屏幕坐标.x + 0.7 * 时间)
    如果 比较相位 >= 0: 对比颜色 = 默认颜色
    否则: 对比颜色 = 平滑颜色
    分界遮罩 = smoothstep(0, 0.01, abs(比较相位))
    最终颜色 = (对比颜色 * 分界遮罩, 1)

函数 f用平滑权重执行单次双线性采样(
    纹理: 二维 RGB 采样器,
    归一化坐标: 二维位置<纹理空间>
) -> RGB颜色<显示空间>:
    方形纹理尺度 = textureSize(纹理, mip=0).x
    texel坐标 = 归一化坐标 * 方形纹理尺度 + 0.5
    整数texel = floor(texel坐标)
    texel内位置 = fract(texel坐标)
    平滑位置 = texel内位置 * texel内位置 * (3 - 2 * texel内位置)
    重映射坐标 = (整数texel + 平滑位置 - 0.5) / 方形纹理尺度
    返回 texture(纹理, 重映射坐标).rgb
```

### 逻辑梳理

一句话心智模型：先把纹理放大到能看见 texel，再把双线性插值的局部权重压成端点导数为零的曲线，与默认过滤动态并排比较。

1. **放大 texel 过渡。** 当前像素除以屏幕宽度，产出两轴尺度一致的屏幕坐标；再乘 `0.1` 得到很小的纹理覆盖范围，使纹理被放大，后续比较的是 magnification 而不是远景 minification。演示图片仅以远端路径记录在 shader.json，仓内缺失，离线对比必须补齐该输入。
2. **建立默认过滤基线。** 放大纹理坐标直接交给 `texture`，产出普通硬件 bilinear 颜色。该路径只做一次通道 0 查询，作为下一步改进路径的对照。
3. **拆出 texel 内权重。** 同一纹理坐标乘零级纹理宽度并偏移半个 texel，产出 texel 空间坐标；`floor` 保留邻域编号，`fract` 取出 `[0,1)` 内的局部位置。源码把宽度同时用于 x/y，隐含输入纹理 texel 网格为正方形。
4. **平滑后仍交给硬件混色。** 上一步的局部位置经 `f²(3-2f)` 重映射，在单元两端获得零一阶导数；坐标转回归一化空间后只执行一次 bilinear 查询，产出平滑颜色。它不是需要九次采样的 bicubic。
5. **生成移动对比分区。** 默认颜色和平滑颜色都已算出；随时间横移的正弦相位用符号选择其中一种，并以其绝对值在过零处生成黑色窄线。最终每像素固定查询通道 0 两次，没有循环、反馈或上一帧状态。

### 关键算法

**1. 构造放大观察坐标。** `[1]` 对应 `p=fragCoord/iResolution.x`、`uv=p*0.1`。以屏幕宽度统一归一化保证两轴纹理尺度一致，0.1 倍 UV 范围让 texel 被放大；这段演示面向 magnification，不测试远距离 minification。

**2. 默认 bilinear 基线。** `[2]` 的 `texture(iChannel0,uv)` 使用通道 0 的 repeat、mipmap sampler。硬件 bilinear 在一个 texel 单元内按线性小数权重混合四个 texel，函数本身只发起一次纹理查询。

**3. texel 内权重重映射。** `[3]` 调用 `textureNice`：`uv*R+0.5` 对齐 texel 坐标，`iuv=floor(uv)` 保留离散邻域，`fuv=fract(uv)` 取局部权重，再以 `fuv*fuv*(3-2*fuv)` 替换线性位置。最后转回归一化坐标并执行一次 `texture`；因此不是九次采样的 bicubic，而是用一次 bilinear fetch 获得端点导数更平缓的过渡。源码只读取 `textureSize(...).x` 并把同一 `R` 用于两轴，隐含输入纹理为正方形 texel 网格的假设。

**4. 动态符号分区与边界线。** `[4]` 以 `sin(pi*p.x+0.7*iTime)` 的正负选择 `colA/colB`，并用 `smoothstep(0,0.01,abs(f))` 把过零位置压成黑线。它不是固定左右半屏：相位随时间横移，当前视口内的正负区间会变化。两种颜色在分支前都已求值，所以每像素实际是两次纹理查询。

### 难点效果怎样形成

**平滑来自权重曲线而非更多 texel。** 默认 bilinear 的局部权重对 texel 内位置线性变化；三次重映射让权重在每个 texel 中心对应的区间端点变平，放大后可见的斜率折点因此更柔和。硬件仍读取同一个四 texel 邻域。

**半 texel 往返为何必要。** `+0.5` 后拆分、`-0.5` 后归一化，使重映射围绕采样器的 texel center 约定进行。若没有曲线，`iuv+fuv` 会还原原 texel 坐标，整个函数严格退化回输入 UV。

**黑线只负责比较，不属于滤波。** 正弦符号决定显示哪种结果，过零遮罩画出移动分界；它不改变 `textureNice` 的采样坐标或权重。视觉判断应看分界两侧的 texel 过渡，而不是把黑线误认为锐化效果。

**替换验证。** 把 `fuv*fuv*(3-2*fuv)` 替换为原始 `fuv`，坐标往返后恰好回到原 UV，改进侧会与默认 bilinear 一致；删掉默认 `colA` 和动态分界只会失去同屏基线，不会改变 `textureNice` 输出。

## 其他信息

### 可复用技巧

- 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。
- `f*f*(3-2*f)` 是非常便宜的平滑权重替代。
- 对比型 shader 应保留同屏分界线，便于判断改动是否真的有效。
- 只做一次 texture fetch 的滤波技巧适合性能敏感场景。

### 局限

- 源码标注 MIT。
- 改进的是视觉平滑度，不是完整 bicubic 或各向异性过滤。
- 对高频纹理可能变软，不能无脑替代所有采样。
- `textureNice` 只读取纹理宽度并用于两个坐标轴，非正方形纹理需要分别使用宽高。

### 原有代码阅读

`textureNice` 是核心：它先根据纹理尺寸把 uv 转到 texel 空间，拆出整数 texel 坐标和小数偏移，然后用三次 smoothstep 曲线重映射小数部分，最后仍然只做一次硬件双线性 `texture` 采样。

普通 bilinear 的小数权重是线性的，放大或低分辨率纹理时容易显得块状、过渡生硬。这里把插值权重改成平滑曲线，使 texel 间过渡更柔和。`mainImage` 用一个移动分界线把普通采样和 `textureNice` 并排比较。

### 原有教学拆解建议

- 教学书中放在 texture sampling 章节，和 nearest、bilinear、bicubic、mipmap 对照。
- 可补“texel fractional coordinate remapping”的一维曲线图。
- 前端标签建议补 texture-filtering、single-fetch-smoothing、mit-reference。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。

学习说明：

一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。

学习要点：
- 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。
- f*f*(3-2*f) 是非常便宜的平滑权重替代。
- 对比型 shader 应保留同屏分界线，便于判断改动是否真的有效。
- 只做一次 texture fetch 的滤波技巧适合性能敏感场景。
- 这个技巧只改善 magnification 下的过渡手感，不能替代 mipmap、anisotropic filtering 或真正 bicubic 重建。

练习方向：
- 第一阶段做左右分屏。写默认 `texture` 采样和 `textureNice` 采样，对同一张低分辨率纹理做 2x、4x、8x、16x 放大对比；保留同屏分界线和放大倍率显示，方便直接判断差异。
- 第二阶段拆 texel 坐标。把 uv 转到 texel 空间，拆出 `floor` 的整数 texel 和 `fract` 的小数位置，单独把原始小数位置、remap 后小数位置和权重曲线画成灰度/曲线图。核心是理解“采样坐标内的小数权重也能设计”。
- 第三阶段比较权重函数。分别用线性权重、`smoothstep`、五次 smootherstep、自定义 sharper curve 和原作者权重采样，观察块感、软化程度、边缘 halo、高频损失和 UI 字体可读性。
- 第四阶段保持单次 fetch 对照。保持 `textureNice` 单次 texture fetch，再与 nearest、bilinear、4 fetch bicubic 近似、mipmap 放大和手写 pixel art scaler 做视觉/成本对照，明确这个技巧的工程价值。
- 第五阶段测试纹理类型。加入移动分界线、放大倍率控制和纹理类型切换，记录像素图标、照片、噪声、UI 字体、法线贴图和色带渐变哪些适合平滑，哪些会因过滤变软。
- 第六阶段测试动画稳定。让纹理缓慢移动、缩放和旋转，比较默认 bilinear 与 remap 权重在运动中的闪烁、游泳感和过软边缘。滤波技巧不能只看静帧。
- 第七阶段写工程使用建议。它主要改善 magnification 下的过渡手感，不能替代 minification 的 mipmap、各向异性过滤或真正 bicubic 重建；用在 UI 字体和像素艺术时要谨慎。
- 第八阶段标注授权。源码 MIT，可作为参考实现；教学中归入 texture sampling 基础和“单次采样权重重映射”小节。

### 既有可复用技巧记录

- 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。
- `f*f*(3-2*f)` 是非常便宜的平滑权重替代。
- 对比型 shader 应保留同屏分界线，便于判断改动是否真的有效。
- 只做一次 texture fetch 的滤波技巧适合性能敏感场景。

### 既有局限记录

- 源码标注 MIT。
- 改进的是视觉平滑度，不是完整 bicubic 或各向异性过滤。
- 对高频纹理可能变软，不能无脑替代所有采样。

### 二次复查记录

Texture - Better Filtering 是非常适合作为“纹理采样基础”章节的小而准的技术样本。它解决的问题不是 mipmap、各向异性或高质量重建，而是在放大低分辨率纹理时，用一次硬件 bilinear fetch 获得比默认线性权重更柔和的过渡。它的学习价值在于让用户看到：采样坐标在 texel 内的 fractional 部分也可以被设计。

`textureNice` 的流程很短。先用 `textureSize(sam,0).x` 把 uv 映射到 texel 坐标，并加 `0.5` 对齐 texel center；`iuv=floor(uv)` 保留整数 texel，`fuv=fract(uv)` 得到 texel 内部位置；然后用 `fuv*fuv*(3.0-2.0*fuv)` 把线性权重变成三次 smoothstep 权重；最后再转回归一化 uv，交给硬件 `texture` 做一次 bilinear。因为硬件仍然只采一次，所以成本极低。

关键直觉是：普通 bilinear 在 texel 之间按直线过渡，导数在 texel 中心和边界会显得突兀；smoothstep 在 0 和 1 两端导数为 0，因此放大时块感更弱。主函数用 `sin(PI*p.x + 0.7*iTime)` 做移动分界线，一侧是默认采样，一侧是 `textureNice`，这比单独展示最终图更能说明算法收益。

复用边界也要明确：它适合 magnification 场景、低成本像素艺术柔化、远不够预算做 bicubic 的实时 shader；它不能替代 mipmap minification、不能解决斜视角纹理走样，也可能让高频图案变软。源码是 MIT，保留版权声明后可以作为工程工具函数。

### 质量审计记录

审计结论：这篇应作为 texture sampling 基础参考。它解决的是放大低分辨率纹理时 bilinear 权重太线性导致的块状过渡，不是 mipmap、anisotropic filtering 或完整 bicubic 重建。

教学重点是 `textureNice` 的坐标变换：先把 uv 转成 texel 空间，分离整数 texel 和 `fract` 小数位置，再用 `f*f*(3-2*f)` 把小数位置改成端点导数为 0 的平滑权重，最后仍交给硬件做一次 bilinear fetch。这个技巧适合放在“采样坐标也能被设计”的章节。

质量边界：源码 MIT，可作为工程工具函数；它主要用于 magnification，会让高频纹理更软，也不能替代 minification 的 mipmap/各向异性处理。前端应标为 texture-filtering/tutorial/reference。
