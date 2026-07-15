# Rainy London

```yaml
id: XdSGDc
name: Rainy London
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XdSGDc
local_folder: assets/love-top-1000/000124-XdSGDc-Rainy_London
thumbnail: assets/love-top-1000/000124-XdSGDc-Rainy_London/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Rainy London 是一个单 pass 雨夜伦敦街景 shader。`MapToScene` 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，`Render` 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstream 更像雨声背景，核心学习价值是 SDF 城市模型、湿路反射、雨幕拾光和局部灯光组织。

## 视觉理解

这是一个单 pass 雨夜伦敦街景，核心是手写 SDF 城市模型、投影纹理、湿地二次反射、雨幕拾光和多光源叠加。它应归入 rainy urban SDF scene / 大型场景组织，而不是太空、云体积或抽象图案。

原始标签包括：3d, raymarch, rain, rainylondon, soundcloud, raining。

原始描述线索：Thanks to P_Malin for doing the model locations. I've re-used quite a lot of that code to start this, and added some furniture. Uses rain sheets that catch the light sources, note the orange rain when near the bollard. Plus distance blurring of texture.

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::选择性材质门控的低预算二次反射

函数 f街景距离(世界点):
    [1] 候选 = 地面平面、两段圆柱建筑壳、bollard圆角盒、fence盒
    候选 += cab两段平滑并集、bus、bus shelter、railings、central pavement
    返回 f逐项最小值与cab平滑最小值(候选)

函数 f追踪(射线):
    行进距离 = 0.1
    [2] 最多循环 50 次:
        场值 = f街景距离(射线.起点 + 行进距离*射线.方向)
        如果 场值 <= 0.01 或 行进距离 >= 150: 结束循环
        行进距离 += 场值
    返回 行进距离

函数 f表面渲染(当前射线, 命中点, 投影图):
    法线 = f六次街景距离中心差分(命中点)
    [3] 投影UV = 0.5*命中点.xy/命中点.z + (-0.5,-0.62); 投影UV.y = 1-投影UV.y
    模糊间距 = 0.4*sqrt(max(命中点.z-射线.起点.z-20,0)) / 第3通道分辨率
    对 x=0..2, y=0..2: 累加 f读取投影图(投影UV + (x,y)*模糊间距)
    基色 = 累加值/9 * 3 / 命中点.z^0.7
    [4] 对11盏固定灯:
        累加 f视线方向灯光辉与命中点漫反射反平方光照()
    返回 f钳制(基色,0,1), 法线

函数 f主图像(像素, 分辨率, 时间, 投影图, 噪声图):
    初始化11盏灯的位置、锐度和颜色
    相机 = f绕街景摆动并加入八倍频上下颠簸(时间)
    主射线 = f看向(-1,颠簸高度,25)的相机射线(像素)
    原始方向 = 主射线.方向
    主距离 = f追踪(主射线); 主命中点 = 主射线.起点 + 主距离*主射线.方向
    主颜色, 主法线 = f表面渲染(主射线, 主命中点, 投影图)
    [5] 如果 主法线.y > 0.3:
        反射射线.起点 = 主命中点
        反射射线.方向 = f反射(主射线.方向, 主法线)
        反射射线.方向.xz += 0.1*(f同一二维噪声(主命中点.xz*37+帧相位)-0.5)
        反射距离 = f追踪(反射射线)
        反射点 = 反射射线.起点 + 反射距离*反射射线.方向
        湿度权重 = f两层噪声与距离衰减(主命中点, 反射距离, 主法线)
        主颜色 = f混合(主颜色, f表面渲染(反射射线,反射点), 湿度权重)
    [6] 雨层距离 = 1; 对12层:
        雨层点 = 相机 + 原始方向*雨层距离
        如果 雨层点.z < 主命中点.z:
            雨强 = f两次读取噪声图并取29次幂细化雨丝(像素,时间,雨层距离)
            雨亮 = 0.25
            对11盏灯: 雨亮 += f灯到雨层点的紧邻域贡献()
            主颜色 += 雨亮*雨强
        雨层距离 += 3.5
    [7] 如果 鼠标按下: 主颜色 = f叠加命中点三维网格调试(主颜色)
    [8] 主颜色 = f按时间2.25到4秒从投影原图淡入(主颜色)
    返回 (f钳制(主颜色,0,1),1)
```

### 逻辑梳理

1. 唯一 Image Pass 声明三路输入：`iChannel0` 是投影街景 JPG，`iChannel3` 是 repeat/mipmap 噪声 PNG，`iChannel1` 是 musicstream；GLSL 从未读取 `iChannel1`，视觉无音频驱动和帧反馈。
2. `MapToScene` 用地面、两段建筑圆柱壳和多组旋转盒/圆角盒摆出固定街景；只有 cab 两个体块用半径 1.5 的平滑最小值融合。
3. 主射线最多 50 步，以场值 `<=0.01` 或距离 `>=150` 停止；局部 `hit` 被写入但从不读取，预算耗尽、超距和真实命中没有显式区分。
4. `Render` 以世界原点投影 `hit.xy/hit.z` 读取 3×3 投影图，模糊范围随相机前方距离增加，再叠加 11 灯的视线光辉与表面光照。
5. 只要首次法线 y>0.3，就从湿地发出第二条最多 50 步的反射射线；两次相同噪声让 x/z 同向扰动，另两层地面噪声决定反射混合量。
6. 12 张雨幕从相机前 1 单位开始，每层相隔 3.5；可见性只比较雨层点 z 与主命中点 z，每层两次噪声纹理采样并遍历全部 11 灯着色。
7. 鼠标按下显示命中位置的三维格线；时间 2.25..4 秒之间从竖直翻转的 `iChannel0` 原图淡入最终合成。

### 关键算法

**1. 固定街景的手写距离组合。** 地面是 `y+3.2`，建筑用 xz 圆柱及半空间裁切，bollard/cab/bus/shelter/railings/pavement 用平移、Y 旋转后的盒距离。`RoundBox` 的 radius 固定减 0.5，部分尺寸甚至为负，属于为当前镜头调出的近似场；函数只返回标量，不携带对象或材质 ID。

**2. 追踪停止没有有效命中状态。** 循环每轮查询一次，场值小于等于 0.01 或当前距离已到 150 即退出，否则加场值；最多 50 次。`bool hit` 在命中和超距两种情况下都置 true，之后完全未使用。若 50 步耗尽但距离仍小于 150，代码仍把当前位置交给法线和纹理渲染，因此复杂边缘可能出现伪命中。

**3. 世界空间投影纹理与非对称9 tap模糊。** UV 为 `.5*hit.xy/hit.z+offset`，不基于相机局部坐标；9 个偏移是 `(0..2,0..2)` 而非以中心对称。采样对象是 `iChannel0`，但 texel 尺寸除以 `iChannelResolution[3]`，即借用了噪声图分辨率。距离小于 20 时 9 次读取落在同一点，远处则向正 x/y 单侧扩散。

**4. 十一灯同时服务表面和屏幕方向辉光。** 每灯先用 `pow(max(dot(normalize(lightPos-rayOrigin),rayDir),0),power)` 形成极窄视线光斑，再按命中法线与 `2.5/distance²` 加局部照明。没有阴影射线；灯的遮挡关系主要由构图、雨幕和曝光伪装。

**5. 湿地反射是一次有噪镜面追踪。** 这是[选择性材质门控的低预算二次反射](../公共逻辑/选择性材质门控的低预算二次反射.md)的湿路版本：条件仅看 `normal.y>.3`，通过门控后才支付第二条最多 50 步的射线。反射起点等于命中点但追踪从 t=0.1 开始，避免立即自交。`Noise(vHitPos.xz*37+animate)` 被完全相同地调用两次，所以 x/z 扰动相等；混合权重为两尺度噪声的 0.3 次幂、反射距离衰减和朝上法线 smoothstep 的乘积。删掉这段后街景、灯和雨仍在，路面会从湿镜面退成贴图表面。

**6. 雨幕是视线分层而非体积积分。** 12 层固定距离为 `1+3.5*i`；每层用两次 `iChannel3` 读取，取绝对值后 29 次幂与 140 倍增益生成稀疏细丝，再遍历 11 灯按极窄距离核着色。最坏雨纹理读取 24 次、灯评估132次；z 比较只适合当前大致朝 +z 的镜头，不是通用深度遮挡。

**7. 通道与死路径边界。** `iChannel1` musicstream 只存在于 `shader.json`，GLSL 没有 `texture(iChannel1,...)`、频谱或波形读取，因此声音只是播放背景。视觉纹理成本最坏为主 Render 9 + 反射 Render 9 + 雨24 + 开场原图1，共43次；两次 Render 还各遍历11灯。

**8. 开场原图是显式转场资源。** 最后一行在时间 2.25 前完全显示 `iChannel0(q.x,1-q.y)`，2.25..4 秒平滑过渡，之后才完全显示程序合成。它说明同一 JPG 既是开场底图又是命中点投影材质；移除转场不影响三维场景，只改变开头的揭示方式。

### 难点效果怎样形成

雨夜可信度来自互相补偿的低成本层：粗略 SDF 只负责遮挡和轮廓，投影照片补足建筑/路面细节，11 个手工灯位给画面明确色源，湿地二次追踪复制这些亮部，12 层雨幕再把灯色拉到空气中。相机颠簸与远距模糊掩盖了世界投影和近似几何的错位。

删层验证：删除 musicstream 不会改变任何像素；关闭湿地二次追踪后雨丝与所有灯仍在，但地面不再复制远处光源；关闭雨幕后场景仍可读为湿夜街景，空气中的彩色线状颗粒消失；把 3×3 投影采样替换为常量色，SDF 轮廓、反射路径和雨灯逻辑仍运行，但建筑与路面的照片级细节会立即丢失；去掉11灯的视线辉光只保留表面灯光，灯源本身更难定位。

## 其他信息

### 可复用技巧

- `MapToScene()` 将 pavement、bollard、fence、cab、bus shelter 等对象拆成手写 SDF 模块，适合学习街景组织。
- 地面朝上时发二次 raymarch 反射，再用噪声扰动方向，可低成本模拟湿路面。
- 12 层 rain sheets 沿视线叠加，让雨丝拾取路灯、车灯和标志色光。
- 视角投影 3x3 纹理模糊能给墙面/地面补细节，同时避免近处纹理过硬。
- musicstream 更像雨声背景，不是视觉驱动；场景价值在反射、雨幕和局部灯光。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 当前代码阅读

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：356
- GLSL 字节数：11102
- 主要函数名：`GetCameraRay`, `GetCameraRayLookat`, `GetDistanceBox`, `Hash`, `MapToScene`, `Noise`, `Normal`, `Raymarch`, `Render`, `RotateY`, `RoundBox`, `mainImage`, `sMin`

- bufferReads: 0
- textureSamples: 6
- loops: 6
- noiseMentions: 10
- raymarchMentions: 3
- sdfMentions: 0
- lightingMentions: 11
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg<br>3:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:musicstream https://soundcloud.com/j_lofi/rainy-night-in-london | 0:4dfGRr |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

Rainy London 是一个单 pass 雨夜伦敦街景 shader。`MapToScene` 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，`Render` 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstream 更像雨声背景，核心学习价值是 SDF 城市模型、湿路反射、雨幕拾光和局部灯光组织。

学习要点：
- `MapToScene` 将 pavement、bollard、fence、cab、bus shelter、railings 等街景对象拆成手写 SDF/box 模块。
- 湿地面通过二次 raymarch 反射和噪声扰动方向获得，不需要多 pass feedback。
- 12 层 rain sheets 沿视线叠加，让雨丝拾取路灯、车灯和 Underground 标志的彩色光。
- 视角投影 3x3 纹理模糊能补墙面/地面细节，同时避免近处纹理过硬。

练习方向：
- 先把 `MapToScene` 里的 pavement、bollard、fence、cab、bus shelter、railings 分别输出调试距离。大型 SDF 城市场景最怕所有物体混在一个 `min` 里看不清来源；逐对象输出能帮学习者确认每个模块的位置、尺度和边界。
- 做材质/对象 ID 调试色，确认街道模型、家具和车辆没有在距离场里互相抢命中。对象 ID 不只是为了上色，也关系到纹理投影、反射、灯光响应和材质粗糙度。复杂街景中，距离命中正确但 ID 错误会导致很隐蔽的材质错乱。
- 实现湿地二次 raymarch 反射，并用噪声扰动反射方向，对比干地、平滑湿地和破碎湿地。干地只依赖局部漫反射，平滑湿地会像镜面，破碎湿地通过噪声扰动反射方向得到雨后路面的斑驳感。这个层是雨夜氛围成立的关键。
- 单独显示 12 层 rain sheets 的累积结果，观察雨丝如何拾取路灯、车灯和 Underground 标志色光。雨幕不是简单白线，而是沿视线多层采样并混入场景灯色；把雨层单独输出，能看清它如何把局部灯光扩散成整幅画面的湿冷空气感。
- 复刻视角投影 3x3 纹理模糊，比较无纹理、硬纹理、距离模糊纹理三种墙面/地面细节。投影纹理能补足手写 SDF 的表面信息，3x3 模糊则避免近处纹理过硬或远处闪烁。它是大型单 pass 场景里常见的“几何简化 + 纹理补细节”策略。
- 标注 musicstream 更像雨声背景而非视觉驱动；缺音频不影响街景 SDF、湿地反射和雨幕光照学习。分类时应把它放在雨夜城市氛围和大型场景组织，而不是音频可视化。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的雨夜伦敦街景，不是太空或星云类效果。核心由 SDF/raymarch 城市模型、投影纹理、湿地反射、雨幕和多光源叠加组成。
- 关键实现：`MapToScene` 用 floor、建筑圆弧、bollard、fence、cab、bus、bus shelter、railings、pavement 等 SDF/box 组合出街道模型；`Raymarch` 最多 50 步求交，`Normal` 用中心差分估算法线，`Render` 做基于视角投影的 3x3 纹理模糊和 11 个灯光贡献。
- 雨与反射：命中地面且法线朝上时会反射二次 raymarch，并用 `Noise` 扰动反射方向模拟湿路面；随后沿原始视线叠加 12 层 rain sheets，使用噪声纹理生成雨丝，并让雨幕拾取路灯、车灯、Underground 标志和 bollard 附近的彩色光。
- 资源与预览：Image pass 需要两张纹理和一个 SoundCloud `musicstream`。源码没有把 musicstream 纳入主要视觉公式，雨声更像背景音；当前本地预览如果缺音频，仍可分析雨幕、灯光和反射主体。
- 学习价值：适合作为“低多边形城市 SDF + 纹理投影 + 雨幕光照”的案例。后续做雨夜街道、车灯湿路、城市橱窗反射时优先索引。

### 质量审计记录

审计结论：这是单 pass 雨夜伦敦街景案例，应放在 composition.large-scene-organization / rainy urban SDF scene 节点。机器初稿中的太空/云/抽象分类应被覆盖；核心是 SDF 城市模型、纹理投影、湿地二次反射、雨幕拾光和多光源叠加。

教学拆解应按场景层级讲：`MapToScene()` 用 box/round box 和若干对象函数组合 pavement、bollard、fence、cab、bus、bus shelter、railings 等街道模型；`Raymarch()` 找首交，`Render()` 使用视角投影 3x3 纹理模糊给墙面/地面补细节，并累积 11 个路灯/车灯贡献。地面朝上时会发二次 raymarch 反射，并用噪声扰动方向模拟湿路面；随后沿视线叠 12 层 rain sheets，让雨丝拾取路灯、车灯、Underground 标志和 bollard 的彩色光。

质量边界：musicstream 更像雨声背景，不是主要视觉驱动；模型和家具高度手写。手册中应把它作为“雨夜城市氛围如何由反射、雨幕和局部灯光组成”的案例。
