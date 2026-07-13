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

### 当前代码阅读

这是 Buffer A + Image 两 pass。Buffer A 生成主场景，Image pass 负责旧屏幕风格。

- Buffer A 顶部把风格拆成宏参数：`SKY_COLOR`、`SUN_COLOR`、`GRID_COLOR`、`FOG_COLOR`、`GRID_SIZE`、`GRID_LINE_SIZE`、`SPEED` 等。这个 shader 非常适合学习“风格从参数表开始”。
- `Scene` 实际只保留一个 `sdPlane` 地面和一个随相机移动的 skydome；盒子、八面体等对象在源码里是注释状态。画面复杂度主要来自地面 displacement、网格线、雾和后处理。
- `displace` 用纹理采样加正弦函数改变地面/山脊高度，`sdPlane` 把 `max(p.z + displace(...), p.z)` 混进平面距离，制造远处山体边界。
- `MR` 是典型 sphere tracing：最多 96 步，步长乘 `STEP_MULT = 0.9`，命中阈值随距离放大为 `MIN_DIST * dist`。这保证远处网格/山体不会过度消耗。
- `Shade` 对 SKYDOME 生成天空渐变和粉色太阳，太阳由 `dot(direction, SUN_DIRECTION)` 的 smoothstep 得到。音乐输入只作为极弱颜色补偿。
- FLOOR 分支用 `abs(mod(hit.position.xy + GRID_SIZE/2.0, GRID_SIZE) - GRID_SIZE/2.0)` 得到单元内到网格线的距离，再除以 `fwidth(hit.position.xy)` 做抗锯齿。网格不是贴图，而是世界坐标程序线。
- 地面颜色还乘了一个视线相关的反射强度 `1.0 - abs(dot(direction, normal))`，让低角度网格更亮，强化地面延伸感。
- `mainImage` 让相机自动以固定角度俯视；如果鼠标有输入，则改为鼠标控制。`orig.x += iTime * SPEED` 让镜头沿网格持续前进。
- 粒子不是 3D 对象，而是从射线角度和半径生成的屏幕/方向空间亮点，用来补充飞行速度感。
- Image pass 的 `rgbShift` 分别偏移 R/G/B 三个通道，再混入 `sin(uv.y*NUMBER_LINES + sin(iTime)*20.0)` 的扫描线，最后加随机噪声并乘 2.5 增亮。关闭这个 pass 后，80s 识别度会明显下降。

### 教学拆解

建议按四层学习：

1. 先读宏参数。这个 shader 的风格高度外显在颜色、网格尺寸、速度和太阳方向中，适合做参数化风格练习。
2. 再读地面网格。网格线不是 UV 贴图，而是世界坐标 `mod` 加 `fwidth`，这让线条在透视远近变化下保持相对稳定。
3. 再读场景简化。这里只有平面、天空、山脊和粒子，几何很少；视觉成立依赖构图和后处理，这对学习“少几何高风格”很重要。
4. 最后读 Image pass。RGB shift、扫描线、噪声和增亮是风格层，应该和主场景分开调试。

改造练习可以从三个方向做：改颜色宏得到不同复古配色；把 `GRID_SIZE` 和 `SPEED` 改成音乐低频驱动；或者把注释掉的 box/octagon 加回去，变成有障碍物的飞车原型。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个经典 synthwave 网格日落 raymarch shader。它用单个 displaced plane、skydome 太阳、世界坐标网格线和距离雾生成主场景，再用 RGB shift、扫描线和噪声塑造旧 CRT 屏幕质感；music 输入存在但影响很弱。适合学习复古未来主义配色、网格地面、低成本 raymarch 场景和后处理风格化。

学习要点：
- 世界坐标 mod + fwidth 是生成透视网格地面的核心方法。
- Synthwave 视觉可以先固定三件事：低机位网格、粉色太阳、蓝紫雾。
- 后处理独立成 Image pass，方便在同一主场景上替换 CRT、VHS、像素化或干净输出。
- 有 music pass/input 时必须读源码确认采样方式；pass 类型不等于强音频反应。

练习方向：
- 第一阶段建立 synthwave 参数表。把 `SKY_COLOR`、`SUN_COLOR`、`GRID_COLOR`、`FOG_COLOR`、`GRID_SIZE`、`SPEED` 做成可调项，先固定低机位网格、粉色太阳、蓝紫雾。
- 第二阶段调主场景 raymarch。只保留 displaced plane 和 skydome，调试 `MR` 步数、`STEP_MULT`、命中阈值随距离放大和远处穿透问题。
- 第三阶段实现透视网格。用世界坐标 `mod + fwidth` 画地面线，比较关闭抗锯齿、开启 `fwidth`、改变 `GRID_LINE_SIZE` 和网格速度的线条质量。
- 第四阶段补 80s 构图层。加入太阳圆盘、距离雾、方向空间粒子、地面起伏和弱 music 颜色补偿，确认风格主体不是由后处理单独完成。
- 第五阶段拆 CRT 后处理。Image pass 分别打开 RGB shift、扫描线、噪声、增亮和暗角，比较 Buffer A 干净原图与 CRT/VHS 质感版本。
- 第六阶段做风格替换。保持同一个网格地面和太阳构图，分别换成干净输出、CRT、VHS、像素化和高饱和 bloom 五种后处理，观察 80s 观感由哪些层决定。主场景和风格滤镜要分开学习。
- 第七阶段检查音频。显示 music 采样值、颜色补偿强度和无 music fallback，对比有无音频时画面差异。保留“有 music 输入但非强音频驱动”的说明。
- 第八阶段把它归入 synthwave 场景 + CRT 后处理，而不是音乐可视化主案例。迁移时先复现网格/太阳/雾三件套，再加后处理。

### 学习拆解与前端展示补充

- 这篇的教学重点是“少量几何如何靠风格语法成立”。主体几何只有 displaced plane、skydome、太阳和方向空间粒子，80s 识别度来自蓝紫网格、粉色太阳、低机位透视、雾和 CRT 后处理的组合。
- 前端应把 Buffer A 与 Image pass 明确分开：Buffer A 是干净 synthwave 场景，Image pass 是 RGB shift、扫描线、噪声和增亮。用户只有看到两者差异，才会理解复古质感不是 raymarch 本身带来的。
- 地面网格值得单独做成交互教学块：展示世界坐标 `mod`、到网格线距离、`fwidth` 抗锯齿和最终发光线。它比贴图网格更适合迁移，因为网格尺寸、速度和线宽都能直接参数化。
- 音频输入应在前端标成“弱影响”。可以显示 music 采样值和实际颜色补偿强度，让用户看到它只是轻微调天空颜色，不属于强节拍驱动或频谱可视化案例。
- 前端展示建议：做成“synthwave 场景分层实验台”，提供主场景/后处理切换、网格参数、太阳方向、雾强度、CRT 扫描线、RGB shift、噪声、速度和弱 music 影响可视化。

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
