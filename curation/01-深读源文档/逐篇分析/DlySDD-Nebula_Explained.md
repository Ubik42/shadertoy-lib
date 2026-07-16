# Nebula Explained

```yaml
id: DlySDD
name: Nebula Explained
author: Xor
source_url: https://www.shadertoy.com/view/DlySDD
local_folder: assets/love-top-1000/000175-DlySDD-Nebula_Explained
render_sample: artifacts/render-samples/DlySDD-Nebula_Explained.png
deep_status: reviewed_code_local_preview_issue_volume_feedback_nebula
```

## 简介

一个极短的反馈式体积星云 shader。它把 volume 噪声与 `dot(sin(pos), cos(pos.yzx))` 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。

## 视觉理解

本地历史截图是黑屏，只剩预览浮层。旧渲染日志中出现 `texture` overload 编译错误，原因是 Buffer A 使用了 Shadertoy volume 输入 `iChannel1`，当时本地 renderer 还没有正确把它映射成可采样的 volume sampler。当前样张不能代表原作视觉，应把它作为 volume atlas / feedback 链路受限案例处理。

从源码和标题判断，它是 Xor 风格的 code-golf nebula 教学版：通过短小循环在 3D 噪声体和 gyroid 场中累积红色发光，再用反馈做颜色拖尾/色差。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定深度层程序场累积

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    三维体噪声：volume 采样器，repeat/mipmap，R 通道提供空间噪声
    随机纹理：二维采样器，repeat/nearest，R 通道提供每像素深度抖动
    Buffer A 上一帧：RGBA 采样器，linear/clamp；没有显式首帧初始化

输出
    Image 最终颜色：RGBA，等于当前帧 Buffer A

核心数据
    射线方向：未归一化方向，相机空间，z=1
    当前红色积分：标量，当前帧沿 100 层直接加色
    Buffer A 状态：跨帧 RGBA；当前 R=新积分，当前 GBA=上一帧 RGB / 0.7

Pass/模块依赖
    Buffer A 当前帧读取 Buffer A 上一帧、三维体噪声和随机纹理，写当前帧 RGBA
    Image 当前帧读取 Buffer A 当前帧，只做一次直通采样

函数 f积分当前红色星云(当前像素: 二维位置<像素空间>, 射线方向: 方向<相机空间>, 时间: 标量<秒>) -> 红色积分: 标量<无界>:
    红色积分 = 0
    [1] 对 层号 从 0 到 99:
        深度抖动 = f采样随机纹理(当前像素 / 1000).r
        // 坐标不随层号以外的数据变化，但源码在每层重复采样随机纹理
        样本点 = 0.1 * (深度抖动 + 层号) * 射线方向 + (9, 9, 9)
        样本点.xz = f按时间绕y轴旋转位置(样本点.xz, 0.1 * 时间)
        [2] 混合场 = f采样三维体噪声(0.1 * 样本点).r + dot(sin(样本点), cos(样本点.yzx))
        红色积分 += (100 - 层号) / (100000 * abs(混合场))
        // 分母没有 epsilon；混合场为零或极小时可产生非有限值或过曝
    返回 红色积分

顶层流程
    // Buffer A 当前帧
    射线方向 = (屏幕尺寸.xy - 2 * 当前像素, 屏幕尺寸.x) / 屏幕尺寸.x
    [3] 上一帧颜色 = f采样BufferA上一帧(当前像素 / 屏幕尺寸.xy)
    当前帧Buffer颜色 = (0, 上一帧颜色.r / 0.7, 上一帧颜色.g / 0.7, 上一帧颜色.b / 0.7)
    当前帧Buffer颜色.r += f积分当前红色星云(当前像素, 射线方向, 时间)
    写入 Buffer A 当前帧 = 当前帧Buffer颜色

    // Image 当前帧
    [4] Image 最终颜色 = f采样BufferA当前帧(当前像素 / 屏幕尺寸.xy)
```

### 逻辑梳理

一句话心智模型：Buffer A 每帧重新积分一份红色零等值亮丝，并把上一帧 RGB 依次迁移到当前 GBA，Image 再直通显示这条逐帧推进的色差历史。

1. **建立两级 Pass 数据链。** Buffer A 当前帧读取自身上一帧、volume 和随机纹理，产出新的 RGBA 状态；Image 随后读取这个当前帧结果。源码没有按 `iFrame` 初始化反馈纹理，因此首帧历史值取决于宿主如何初始化 Buffer。
2. **为像素建立固定观察射线。** 当前像素和屏幕尺寸产生 z 为 1 的未归一化射线方向，随机纹理则给整条射线提供不足 0.1 步的首深度偏移。该随机坐标在 100 层中不变，却在源码路径上被重复采样 100 次。
3. **沿旋转空间固定取 100 层。** 每层把深度增加 0.1、整体平移到 `(9,9,9)` 附近，再按时间旋转 xz，产出 volume 的三维采样点。循环没有命中、透明度或颜色饱和停止条件，固定覆盖约 10 个参数单位。
4. **把场的零值邻域变成亮丝。** 每个采样点的 volume 红通道与周期三角场相加，贡献与其绝对值成反比，并随层号从近到远线性减弱。这个过程输出当前帧红色积分；分母没有 epsilon，因此零值附近可能出现无穷、NaN 或强烈过曝。
5. **让颜色历史逐通道迁移。** 上一帧 R、G、B 分别写入当前 G、B、A，并除以 0.7 放大，当前 R 再写入本帧新积分。于是几何亮丝每帧重新计算，而颜色会用一帧一个通道的速度向后移动；没有真正的衰减，最终饱和依赖 Buffer 格式和显示链。
6. **直通当前帧结果。** Image 只在线性坐标采样一次当前 Buffer A，不再调色或修正 alpha。有效历史建立后，当前红色与前两帧迁移来的绿蓝分量共同形成星云色差；volume 绑定失效时主体积分也随之失效。

### 关键算法

**1. 固定 100 层定义采样范围。** 第 `i` 层位于 `dir*(random+i)*0.1+9`，深度间隔恒为 0.1，总覆盖约 10 个单位。每像素固定调用 volume 采样 100 次、随机纹理采样 100 次，不因场值或颜色饱和停止。它直接采用[固定深度层程序场累积](../公共逻辑/固定深度层程序场累积.md)的加色骨架，没有 alpha、吸收或层数归一化。

**2. 噪声与周期零面共同产生亮丝。** `field=texture(volume,p*0.1).r+dot(sin(p),cos(p.yzx))` 的输入是旋转后的三维点，输出是标量。亮度核为 `(100-i)/(1e5*abs(field))`，因此画面强调二者和的零等值邻域，而不是把噪声当密度直接累加。源码没有 epsilon；分母为零或极小时会出现非有限值或强烈过曝，这是该 code-golf 写法的边界。

**3. 上一帧通道迁移就是动画状态。** `vec4(0, old/0.7)` 实际取旧颜色的 RGB 填入当前 GBA，随后只向当前 R 写新积分。每帧推进关系是 `G_n=R_(n-1)/0.7`、`B_n=G_(n-1)/0.7`、`A_n=B_(n-1)/0.7`；没有衰减到零，除以 0.7 反而放大历史，纹理格式的钳制或显示链决定最终饱和。删掉自反馈后，几何亮丝仍在，但只剩当前帧红色，不再有蓝绿色差与两帧拖尾。

**4. Image 是当前帧直通。** Image 对 Buffer A 只采样一次，输出不读取上一帧，也不改 alpha。若 volume 类型未正确绑定，主体积分无法成立；若反馈历史未建立，第一帧仍应有红色新增，但不会呈现稳定后的 RGB 迁移效果。

### 难点效果怎样形成

- **三维丝状骨架：** 三维 volume 打破纯周期场的重复，三角函数点积提供连续零面；倒数绝对值只照亮它们互相抵消的位置。删掉 volume 后仍有规则的周期丝面，但随机破碎与云状不均匀性消失。
- **纵深连续性：** 100 个固定深度切片在时间旋转后的三维场里直接加色，近层权重大、远层权重线性变小；把层数减到 20 且不补偿权重，会出现更稀疏的断层并整体变暗。
- **条带控制：** 每像素随机首偏移改变整条射线的采样相位，把一致的深度层带转成稳定颗粒。删除随机偏移不会改变场的零面位置，但更容易看到固定 0.1 步长造成的切片条纹。
- **色差拖尾：** 当前帧只生成红色，历史颜色逐帧迁移到 G/B。把 `iChannel0` 改为当前帧同通道相加会变成亮度积累，不再形成明确的红到绿到蓝时间序列。

## 其他信息

### 可复用技巧

- code-golf 场景常把“噪声 + gyroid + 反比分母”压成一行来生成高亮丝状体积。
- 反馈 buffer 不只用于累积，也能通过通道错位产生低成本色差。
- 随机纹理抖动起点能减轻固定步长 raymarch 的条纹。
- 文档整理时要把本地 renderer 能力和原 Shadertoy 输入类型分开记录。

### 局限

- 历史预览图为黑屏；当前分析以源码和缩略图为准，补图时需要确认 volume atlas 与 feedback 历史都正常。
- 代码高尔夫写法可读性低，很多构造依赖 GLSL 构造器和隐式类型细节。
- 画面强依赖外部 3D volume 噪声，不能仅靠源码完整复现。

### 历史教学建议

- 原分阶段练习保留为：先可视化 `dot(sin(pos),cos(pos.yzx))` 的 z 切片，再对比纯周期场、纯 volume、二者相加，并记录 volume atlas/3D sampler 缺失时的退化。
- 倒数累积练习要求比较 epsilon、步数、曝光和步长；源码没有 epsilon，教学改写可加入它并明确这仍是固定层加色，不是 SDF 命中或物理体积积分。
- 抖动练习比较固定首样本与随机偏移在不同分辨率下的 banding；反馈练习先只写红色，再逐帧迁移 R/G/B，保存第 1、30、120 帧的 Buffer A 与 Image。
- 运行排查建议保留 volume 采样、随机纹理、上一帧 Buffer A、当前 Buffer A、Image 直通五个检查视图；旧黑屏只能说明本地 volume/feedback 链路失败。
- 原前端建议整理为 density denominator 分解、100 层采样点、jitter 开关、反馈通道时间线、帧稳定队列和 sampler health panel。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是“短代码体积星云 + 通道错位反馈”的案例，预览问题主要暴露本地 volume/feedback 运行链路，不影响源码层面的技术拆解。
- Pass / 状态结构：Buffer A 是主体，读取上一帧 Buffer A、volume 噪声和 2D 随机纹理；开头 `vec4(0, texture(iChannel0,coord/res.xy)/.7)` 把上一帧颜色错通道反馈，随后 100 步沿 `dir` 采样，`texture(iChannel1,pos*.1).r + dot(sin(pos),cos(pos.yzx))` 作为密度/gyroid-like 场，越接近零越向红通道累积。Image pass 只显示 Buffer A。
- 资源判断：没有模型资源；需要 Shadertoy BIN volume、随机纹理和多帧 feedback。当前能力报告显示 volume 可加载为 atlas texture，但旧样张仍是失败样张。
- 调试建议：补图时应导出 Buffer A 与 Image 对照，并采样第 1/30/120 帧反馈演化；单看旧黑屏不能评价作品。
- 教学拆分：可拆成“code-golf nebula density denominator”“volume atlas sampling requirement”“chromatic feedback via channel shift”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“code-golf 体积星云 / volume 噪声 + gyroid 密度 / 通道错位反馈 / 随机抖动 raymarch”。它不是普通 SDF 几何，也不是外部贴图展示；视觉主体来自沿射线累积的空间密度。
- 源码证据：Buffer A 先用 `vec4(0, texture(iChannel0, coord/res.xy)/.7)` 把上一帧颜色错位反馈到后续通道，再执行 100 步循环。每步根据随机纹理扰动起点，旋转 `pos.xz`，并用 `abs(texture(iChannel1,pos*.1).r + dot(sin(pos), cos(pos.yzx)))` 的倒数式分母累积高亮丝状结构。
- 资源证据：ch1 是 Shadertoy BIN volume，ch2 是随机纹理，Image pass 只是显示 Buffer A。没有模型资源；如果 volume 采样或反馈历史失败，画面会直接黑屏或缺少丝状星云。
- 预览状态：当前本地样张仍是黑屏，而缩略图显示蓝白电弧状体积星云；读者应把当前样张视为 volume atlas / 3D texture / feedback 历史链路的运行限制，不应据此否定体积星云算法本身。
- 教学拆法：把它当作“短代码体积密度公式”案例：先拆密度分母，再拆 100 步固定步长累积，最后解释通道错位反馈如何把单帧体积变成带色差拖尾的动态画面。
