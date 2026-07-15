# 80's raymarching

```yaml
id: lsVSRt
name: 80's raymarching
author: villedieumorgan
source_url: https://www.shadertoy.com/view/lsVSRt
local_folder: assets/love-top-1000/000116-lsVSRt-80_s_raymarching
thumbnail: assets/love-top-1000/000116-lsVSRt-80_s_raymarching/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_synthwave_raymarch_crt_music
```

## 简介

一个经典 synthwave 网格日落 raymarch shader。它用单个 displaced plane、skydome 太阳、世界坐标网格线和距离雾生成主场景，再用 RGB shift、扫描线和噪声塑造旧 CRT 屏幕质感；music 输入存在但影响很弱。适合学习复古未来主义配色、网格地面、低成本 raymarch 场景和后处理风格化。

## 视觉理解

缩略图是非常标准的 synthwave/80s 视觉：蓝紫色网格地面从相机脚下延伸到地平线，远处有巨大的粉色太阳，左右山体像低频噪声生成的霓虹山脊，整张画面叠加 CRT 扫描线、RGB shift 和轻微噪声。风格识别度主要来自配色、透视网格、太阳圆盘和后处理，而不是几何复杂度。

它含有 music 输入，但源码里音乐只在天空颜色里以很小权重采样 `texture(iChannel2, vec2(2.) * 0.1).rgb * 0.07`。因此它应归为 synthwave 场景与 CRT 后处理案例，而不是强音频反应 shader。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::音频纹理的频谱与波形双行采样
引用 公共逻辑::屏幕导数阈值抗锯齿

函数 f渲染场景到BufferA(像素, 噪声纹理, 音乐纹理):
    [1] 由鼠标或固定角度建立相机，沿 x 轴以每秒 11 单位前进
    [2] 最多步进 96 次，在位移平面与半径32的跟随相机天空球之间取最近距离
    [3] 无论停止原因都用 6 次场景采样估法线，再按 FLOOR/SKYDOME 分支着色
    [4] 地面用 fwidth 过滤透视网格；天空加入固定频谱位置的音乐样本
    [5] 叠加解析角度/半径粒子和距离雾
    输出 BufferA RGB

函数 f做复古屏幕后期(像素, BufferA):
    [6] 分别偏移采样 R/G/B 三次，混入 1% 的 269 线扫描波，减随机噪声并放大 2.5 倍
    输出不透明 RGB
```

### 逻辑梳理

1. Buffer A 读取 iChannel0 repeat+mipmap 噪声纹理、iChannel1 nearest+repeat 普通纹理和 iChannel2 music；Image 只读取 Buffer A。当前活动代码使用 iChannel0 和 iChannel2，iChannel1 只在被注释的 OCTAGON 材质中出现。
2. 鼠标为零时相机采用固定旋转；否则鼠标 xy 映射到旋转角。相机原点先旋转，再令 z 加 0.25、x 加 iTime*11，形成沿网格高速前进。
3. Scene 当前只合并一个 sdPlane；两个 box 和 octagon 均在注释中。该“平面”在 z 方向取 max(p.z+displace,p.z)，displace 每次采样 iChannel0，因而产生起伏地面。
4. MR 每步再把 Scene 与 -sdSphere(dir*dist,32,SKYDOME) 合并，使天空边界始终以相机为中心。它只在 abs(distance)<0.001*travelDistance 时提前停，或执行满 96 步；没有独立的 travelDistance>MAX_DIST 分支。
5. Shade 按最终 id 分流：SKYDOME 画紫蓝渐变、太阳和一个音乐纹理样本；FLOOR 用周期坐标和 fwidth 画透视网格，再按视角压暗。两者最后都加随 hit.dist 增长的粉色雾。
6. Buffer A 末尾的“particles”不使用粒子数组或循环，而是把射线角度哈希成条带，再用时间和半径构造亮点。STAR_COUNT、MAX_MOVEMENT_SPEED、MIN/MAX_RADIUS 等宏没有进入当前路径。
7. Image 默认启用 RGBSHIFT：rgbShift 对 Buffer A 采样三次，每个颜色通道使用不同偏移；扫描线代码也无条件执行，之后减时间噪声并乘 2.5。DITHER_ENABLE 未定义，所以 COLOR_MODE=RGB242 和 dither 路径不生效；Buffer A 没有历史反馈。

### 关键算法

**1. 移动相机与射线。** uv 以屏高归一化，dir=normalize(vec3(uv-res/2,0.9))*rotation。相机 x 每秒增加 11，但地面位移纹理以世界 p.xy/10 采样，所以运动会穿过固定程序地表。鼠标只改变角度，不改变速度；自动模式角度是常量，并未随时间巡航。

**2. 有上限的距离步进。** MR 固定最多 96 次：每次先求 Scene，再与相机中心天空球的内部距离做 union，travelDistance += distance*0.9。停止条件为 abs(distance)<0.001*travelDistance；若一直不满足则满 96 次返回。STEP_MULT=0.9 降低越过非严格位移面的风险。返回后仍会计算法线，所以未收敛路径也会被当作表面着色。

**3. 法线和纹理采样成本。** Normal 用 x/y/z 中心差分，共调用 Scene 6 次。每个 Scene 当前恰好调用一次 displace、采样一次 iChannel0，因此最坏每像素是 96+6=102 次噪声纹理采样。天空球距离在 MR 内单独解析，不进入 Normal；即使最终 id 是 SKYDOME，仍支付这 6 次地面法线采样，而 Shade 实际不使用天空法线。

**4. 导数网格与单点频谱。** 地面将周期内到最近格线的 uv 除以 fwidth(hit.position.xy)，对应[屏幕导数阈值抗锯齿](../公共逻辑/屏幕导数阈值抗锯齿.md)的像素尺度思想，避免远处格线快速闪烁。天空执行 texture(iChannel2,vec2(0.2)).rgb*0.07；按[音频纹理的频谱与波形双行采样](../公共逻辑/音频纹理的频谱与波形双行采样.md)，y=0.2 落在频谱行附近，x=0.2 是一个固定频段位置。源码不读波形行、不聚合频带，也不做节拍检测；音乐只给天空加很弱的亮度。

**5. 解析伪粒子。** 射线角 angle 经 fract/floor 产生离散 id，两次 hash 决定相位和径向距离，时间令亮点沿条带循环。分支只按 dir.z 改颜色：一侧加标量白光，另一侧加蓝光。公式包含 1/adist/radDist，rad 又进入 adist 分母，未设显式零保护；镜头恰好落在退化方向时依赖浮点结果和后续显示范围。

**6. 三采样色差后期。** rgbShift 为 R/G/B 分别偏移 Buffer A UV，固定 3 次纹理读取；oldScreenLines 是 sin(uv.y*269+sin(time)*20)，只以 0.01 权重混入。最终随机噪声与 2.5 增益没有 clamp，可能输出负值或大于 1。删掉 Image 后期直接显示 Buffer A，网格、天空、音频亮度和粒子都保留，只失去色边、扫描线、颗粒与高曝光。

### 难点效果怎样形成

- **几何层。** 当前 raymarch 几何实际上只有位移平面；天空是跟随相机的解析 sphere 边界。把 displace 返回 0 后，raymarch、网格和雾仍运行，但地面成为完全平直的透视平面，起伏剪影消失。
- **合成器网格层。** 高速相机、fwidth 网格、侧视角压暗和粉色距离雾共同形成向地平线奔跑的霓虹地面。删掉雾后格线仍清楚，但远处不再融入粉紫空气，天空与地面接缝更硬。
- **天空层。** 紫蓝渐变、圆形太阳、iChannel2 的固定频谱样本和解析粒子提供上半屏信息。把音乐纹理替换为 0 只会轻微压暗天空，不会停止动画；把粒子段删除则太阳和渐变保留，但速度感与星屑减少。
- **CRT 包装层。** RGB 三采样偏移、269 线正弦、随机噪声和 2.5 增益把基础场景推成 80 年代录像风格。关闭 RGBSHIFT 会把 Image 采样从 3 次降到 1 次，并消除高对比边缘的品红/青色色散；关闭扫描线只影响细条纹，不影响主体构图。

## 其他信息

### 可复用技巧

- 世界坐标 `mod + fwidth` 是生成透视网格地面的核心方法。
- Synthwave 视觉可以先固定三件事：低机位网格、粉色太阳、蓝紫雾。
- 后处理独立成 Image pass，方便在同一主场景上替换 CRT、VHS、像素化或干净输出。
- 有 music pass/input 时必须读源码确认采样方式；pass 类型不等于强音频反应。
- 用方向空间粒子补速度感，成本低于真实 3D 粒子场。

### 局限

- 几何非常简化，山体和地面来自同一个 displaced plane，不适合学习复杂地形。
- 音乐输入影响很弱，不能作为音频可视化代表。
- CRT 风格强依赖后处理；如果只拿 Buffer A，画面会显得普通。
- `displace` 依赖外部纹理采样，缺失纹理时山脊细节会变弱。
- 源码里有若干未启用对象和 dither 选项，阅读时需要区分当前生效路径和实验残留。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；此前状态为 音乐受限，需要补 multi-pass 和 audio 影响范围说明。
- 视觉复查：蓝紫网格、粉色太阳、山脊、CRT 横线和 RGB 偏移，明确属于 synthwave/80s 场景。
- Pass / 状态结构：Buffer A 负责主 raymarch；Image 负责 CRT/RGB shift。Buffer A 输入 music ch2 和两张纹理，Image 输入 Buffer A。
- 源码关键点：`Scene` 当前只启用 displaced plane；`MR` 是 96 步 sphere tracing；`Shade` 生成 skydome、太阳、程序网格和雾；Image pass 的 `rgbShift`/scanline/noise 是风格成立关键。
- 资源判断：没有模型资源；音乐资源存在但只轻微采样，纹理用于地面 displacement/dither 相关路径。
- 后续可扩展笔记：拆成“synthwave color grammar”“world-space grid with fwidth”“CRT postprocess pass”“weak vs strong audio input classification”四个教学条目。

### 质量审计记录

- 分类确认：应归入风格化/synthwave 场景与 CRT 后处理章节。它不是强音频反应案例，music 输入只提供很弱的颜色影响。
- 技术可信度：已有分析准确覆盖 Buffer A 主场景、displaced plane、world-space grid、太阳/skydome、Image pass RGB shift/scanline/noise 和资源依赖。需要在索引中区分“有 music 输入”和“音频主驱动”。
- 学习价值：适合讲“少几何高风格”。读者能看到颜色语法、透视网格、太阳构图和后处理如何共同构成 80s 视觉。
- 对照关系：可与 Pixel Art Aesthetics、Gameboy、Audio Eclipse 和普通 terrain grid 对照；本例代表 synthwave 风格管线。
