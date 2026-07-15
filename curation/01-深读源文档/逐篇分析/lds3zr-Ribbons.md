# Ribbons

```yaml
id: lds3zr
name: Ribbons
author: XT95
source_url: https://www.shadertoy.com/view/lds3zr
local_folder: assets/love-top-1000/000130-lds3zr-Ribbons
thumbnail: assets/love-top-1000/000130-lds3zr-Ribbons/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_music_ribbons
```

## 简介

一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。

## 视觉理解

画面是黑色空间里的几条霓虹色曲线 ribbon：橙色、蓝色、紫色轨迹在地面附近发光，亮度和宽窄随音乐频段变化。缩略图能看到明显的音频可视化特征，而不是固定动画。

原始描述是“Some colored ribbons who are illuminated by the sound.” 原始标签包括：3d, distancefield, musicsync, ribbons。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::音频纹理的频谱与波形双行采样
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f场景距离(空间点):
    地板顶板距离 = 0.5 - f绝对值(空间点.y)
    [1] 四条带距离 = f用正弦中心线和增长z半长构造四个细盒(空间点, 时间*0.5)
    返回 f最小值(地板顶板距离, 四条带距离)

函数 f缓冲区A(像素坐标, 外部music):
    [2] 低频 = 0.75*f线性FFT(20/256, 行=0.25) + 0.25*f线性FFT(50/256, 行=0.25)
    频带2 = f线性FFT(32.4/256, 行=0.25)
    频带3 = f线性FFT(64.8/256, 行=0.25)
    频带4 = f线性FFT(80/256, 行=0.25)
    相机位置 = (1 + 0.2*f线性FFT(1/256, 行=0.25), 0.3+0.05*低频, 时间*0.5+5)
    射线 = f由屏幕坐标构造并绕X/Y旋转的方向()
    点 = 相机位置
    [3] 固定循环 64 次:
        距离 = f场景距离(点)
        点 += 距离 * 射线
    法线 = f六次场景查询中心差分(点)
    环境遮蔽 = f沿法线固定查询6次(点, 法线)
    [4] 颜色 = f微弱法线底光(点, 法线)
    颜色 += f四条带邻近发光(点-0.01*法线, 低频^2, 频带2^2, 频带3^2, 频带4^2)
    颜色 *= 环境遮蔽
    颜色 = f按相机到点距离在20单位内淡出(颜色)
    返回 颜色

函数 fImage输出(当前帧A):
    [5] 读取中心与四个对角亮度，估计局部边缘方向
    沿边缘方向读取4个额外样本，形成候选颜色A与B
    如果 候选B亮度超出邻域范围: 输出候选A
    否则: 输出候选B
    alpha = f再次采样当前帧A中心alpha()
    返回 (抗锯齿RGB, alpha)
```

### 逻辑梳理

1. Buffer A 的唯一输入是外部 `music`，源码只在线性采样器上读取 FFT 行 `y=0.25`，没有 waveform、Sound pass、反馈 Buffer 或固定 BPM。
2. 低频由归一化坐标 `20/256` 和 `50/256` 加权得到；另取 `32.4/256`、`64.8/256`、`80/256` 三个频点。小数地址会在线性过滤下混合相邻 bin。
3. 频谱不改变 ribbon 的 SDF 几何。四条细带的中心线由 `sin/cos(p.z,p.x,p.y)` 决定，z 半长随 `iTime*0.5` 增长；音频只轻微移动相机并乘各带发光。
4. 主循环固定执行 64 次 `scene`，传入 `Raymarche(...,48)` 的 `step` 形参没有被读取，也没有命中阈值、最大距离或提前结束。
5. 步进结束点再用 6 次场景查询算中心差分法线、6 次查询算 AO，并按四条 ribbon 的距离分母叠加橙、紫、蓝、绿发光。
6. Image 读取本帧 Buffer A，执行开启状态的 FXAA。它不改变音频映射或三维场景，只平滑高对比带边缘。
7. 静音 FFT 为 0 时相机回到基线位置，四条几何仍存在；主要彩色发光趋零，只剩很弱的法线底光和距离淡出。

### 关键算法

**1. 正弦中心线驱动的细盒距离。** `[1]` 对应 `ribbon1..4` 与 `scene`。每条 ribbon 实际是轴对齐盒距离 `max(abs(p-pos)-size)`，但 `pos.x/pos.y` 又依赖查询点本身，形成沿 z 摆动并受 x/y 反馈扭曲的隐式细管。盒外角没有欧氏长度项，这个函数会低估角区距离；`scene` 还可返回负值，故不满足严格保守 SDF。四条带每次 `scene` 全部求值，没有按材质短路。

**2. FFT 行、地址和视觉层级。** `[2]` 复用[音频纹理的频谱与波形双行采样](../公共逻辑/音频纹理的频谱与波形双行采样.md)的线性 FFT 契约。本例假定 256 作为地址标尺，而公共纹理常见宽度为 512，因此这些值应按源码归一化坐标理解，不能直接声称是绝对 bin 20、50。它没有频段平滑、attack/release、clamp 或对数压缩；平方 `pow(level,2)` 反而压低弱音。音频影响层级依次是小幅相机偏移、各 ribbon 发光强度，几何距离完全不受音频控制。

**3. 不带停止条件的固定距离步进。** `[3]` 与[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)共享“距离决定下一步”骨架，但缺少公共版本的命中阈值、最大距离和有效命中记录。循环始终 64 次，`step=48` 是死参数；若进入负距离，点会沿射线后退。每像素仅主循环就执行 64 次 `scene`，其后法线与 AO 再执行 12 次，总计 76 次场景查询。

**4. 频带平方乘邻近发光。** `[4]` 对应四个 `color += color_i/(ribbon_i*20+0.75)*level_i^2*gain`。分母把越靠近带面的点变得越亮，但没有 `abs`、epsilon 或正值钳制，负距离可能改变符号或产生异常峰值。AO 最后统一乘整张颜色，远雾用 `mix(color,0,min(distance*0.05,1))` 在 20 单位处完全熄灭。将四个 FFT 值固定为 1 后，完整 ribbon 结构与运动保留，但音乐同步消失；固定为 0 后彩色层基本消失。

**5. 十次纹理读取的 FXAA。** `[5]` 对应 `FxaaPixelShader`。函数先读中心和四对角，再沿估计方向读 4 点，合计 9 次 RGB 采样；主函数另读 1 次中心 alpha。候选 B 若亮度超出五点邻域最小/最大值就退回两点候选 A。删除 Image pass 的 FXAA 后，音频、raymarch、AO 与颜色都不变，只会在细带和高光处增加锯齿。

### 难点效果怎样形成

**“带”不是网格曲面。** 四条 ribbon 没有显式宽面或法线参数化，而是查询点相关中心线的细盒隐式场。颜色再用到各带的距离做邻近发光，因此观感更像发光线缆。把盒尺寸从 `(0.02,0.02,...)` 放大只会得到粗管/棒状体，不会自动变成有横向宽度的布带。

**音频照亮物体而不塑形。** 频带值平方后乘发光层，低频只额外轻推相机。删掉所有音频采样并给发光常量，四条轨迹、时间增长、遮蔽和 FXAA 全部保留；这验证它是“音频照明的 SDF 场景”，不是音频位移几何。

**固定迭代掩盖了命中语义。** 64 次后无论是否收敛都计算法线和 AO，画面依靠场与镜头让终点通常靠近表面。改成标准 `distance<epsilon` 早停时需要同时加入未命中分支，否则天空像素会在任意远点求法线，结果与原作不同。
## 其他信息

### 可复用技巧

- 音乐纹理可以按 `x=freq/256, y=0.25` 读取频谱 bin，用不同频段驱动不同物体。
- 用窄 box SDF 叠加沿 z 的三角函数偏移，可以快速生成发光曲线/ribbon。
- 发光强度使用 `1/(distance*k+bias)` 形式，能让细线产生类似 bloom 的亮边。
- 把昂贵的主体渲染放在 Buffer A，再由 Image pass 做 FXAA，是可复用的后处理结构。

### 局限

- 视觉效果依赖本地 mp3 和 WebAudio analyser；如果音乐纹理回退为 synthetic FFT，节奏会和原作不同。
- `Raymarche()` 的 `step` 参数没有实际使用，循环步数固定为 64。
- 只有频谱驱动，没有节拍检测或长期音频状态记忆。

### 教学拆解建议

- 用本地查看器播放该 shader，确认 mp3 解码、FFT texture 和 FXAA 链路都生效。
- 与其他 `music` / `musicstream` 样本对比，整理音频纹理采样惯例。
- 可以截一组有声/静音对比图，帮助说明音频输入对视觉的影响。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。

学习要点：
- Buffer A 是真正的音频响应主体，Image pass 只做 FXAA；读它时先断开音频看几何，再恢复频段驱动。
- `ribbon1..4` 是沿 z 延伸的窄 box SDF，中心由不同 `sin/cos` 曲线摆动，适合做可识别的发光轨迹。
- 频谱采样约定是 `texture(iChannel0, vec2(freq/256., .25))`，低频和中频分别绑定到 bass、相机微动和不同 ribbon 亮度。
- 发光项用 `color/(distance*k+bias)*pow(freq,2.)`，距离近和音频强会共同推亮轨迹。
- 它是 music texture 驱动对象亮度的清晰样本，没有节拍检测、长期状态或复杂音频分析。

练习方向：
- 第一阶段用常数替代所有频谱值。先确认四条 ribbon 的几何、法线、地面遮蔽、相机和基础发光都稳定。几何稳定后再恢复音频，否则很难区分是距离场问题还是 FFT 输入问题。
- 第二阶段验证 music texture。读取 20/256、50/256、64.8/256 等几个频段，画成屏幕 debug bars，并显示当前采样坐标和数值。调试条应与实际亮度驱动使用同一采样路径。
- 第三阶段逐个绑定频段。把低频只接到相机高度，中频只接到某一条 ribbon 亮度，另一个频段只接线宽或颜色，观察频段绑定是否可读。一个频段一次只驱动一个视觉属性，因果关系最清楚。
- 第四阶段拆发光公式。调整 `1/(distance*k+bias)` 中的 k 和 bias，比较发光线宽、过曝、中心爆点和稳定性。k 太小会整条线泛白，bias 太低会在距离接近 0 时爆亮。
- 第五阶段给 ribbon 分组调试。给每条 ribbon 增加单独开关、颜色 id、频段 id 和亮度值显示，分别观察四条轨迹在不同频段下的响应。这样它不只是“会闪”，而是可解释的多对象频段绑定。
- 第六阶段做音频状态回归。截取静音、fallback、弱节奏、强节奏四种状态，记录几何、亮度和相机微动。它适合作为本地音频支持和 music texture 采样的回归样本。
- 第七阶段扩展映射策略。尝试把频段映射到 ribbon 扭曲、颜色 ramp、地面反射、bloom 和相机摇晃，比较哪些映射可读，哪些只会让画面乱。
- 第八阶段写结构边界。Image pass 只是 FXAA，真实音频响应全部发生在 Buffer A；没有节拍检测、长期音频状态或复杂音乐分析。

### 学习拆解与前端展示补充

- 增加 FFT-band monitor。显示 `20/256`、`50/256`、`32.4/256`、`64.8/256`、`80/256` 频段值、bass 合成、music texture 状态和静音/fallback。
- 做 ribbon-geometry panel。分别输出 ribbon1-4 的 SDF 距离、中心曲线、颜色 id、绑定频段、发光贡献和地面 AO。
- 建 glow-formula inspector。拆 `1/(distance*k+bias)`、`pow(freq,2)`、颜色、过曝、line width 和无音频常量版对照。
- 做 audio-response regression。对比静音、弱节奏、强低频、强中频、有声 mp3、synthetic FFT 六种状态下的相机和 ribbon 响应。
- 前端展示建议：提供 BufferA/Image pass split、live FFT bars、per-ribbon toggles、frequency-binding labels、FXAA before/after、music dependency badge 和“music texture 频段驱动 SDF ribbon 非普通固定动画”提示。


### 二次复查记录

### 学习定位

这个 shader 应该放在“音乐频谱驱动 SDF 轨迹 / ribbon 可视化”这一类。它是音频输入在 shader 里的典型用法：从 music texture 读取几个固定频段，把低频、中频分别映射到相机和不同颜色 ribbon 的发光强度。

### 源码确认

Buffer A 是主体。`ribbon1` 到 `ribbon4` 都是沿 z 方向延伸的窄 box SDF，中心位置由不同的 `sin/cos` 曲线摆动。`scene` 取地面和四条 ribbon 的最小距离，`Raymarche` 用固定 64 次以内的 SDF 前进，`getN` 做差分法线，`AO` 沿法线采样遮蔽。

音乐采样集中在 Buffer A 的 `mainImage`：`texture(iChannel0, vec2(20./256., .25))` 和 `50./256.` 组成 bass，其他频段 `32.4/256`、`64.8/256`、`80./256` 控制不同 ribbon 颜色。发光项是 `color/(ribbon(p-n*.01)*20.+.75)*pow(freq,2.)`，距离越近越亮，音频越强越亮。Image pass 只对 Buffer A 做 FXAA。

### 和相邻案例的区别

它和 `Fractal Audio 01` 都依赖音频，但映射方式不同：这里是频谱驱动多个可识别对象的亮度和相机微动；Fractal Audio 是音频进入分形参数空间。它更适合学习音频可视化的频段分配和物体绑定。

### 学习建议

读它时先用常数替代所有音频采样，确认四条 ribbon 的几何；再恢复各个频段。当前工程音频支持验证时，这类 `music` 输入样本很适合作为测试用例，因为静音和有声画面差异非常明显。

### 质量审计记录

审计结论：这是 music texture 驱动 SDF ribbon 的代表样本，应放在 systems.audio-interaction / frequency-band-driven geometry 节点。它不是背景音乐叠加，而是把低频和中频频谱直接绑定到相机微动、发光强度和不同 ribbon 颜色。

教学拆解应先断开音频：`ribbon1..4()` 都是沿 z 延伸的窄 box SDF，中心由不同 `sin/cos` 曲线摆动；`scene()` 把地面和 ribbon 距离取最小，Buffer A 负责 raymarch、法线、AO 和发光。恢复音频后再看 `texture(iChannel0, vec2(freq/256., .25))` 的采样惯例，bass 与几个中频 bin 分别控制颜色亮度。Image pass 只做 FXAA，说明音频响应和几何都在 Buffer A。

质量边界：画面强依赖 music/mp3 和 WebAudio FFT，静音或 synthetic FFT 会明显改变节奏；没有节拍检测或长期音频状态。手册中应把它作为本地音频支持的测试样本和频段绑定案例。
