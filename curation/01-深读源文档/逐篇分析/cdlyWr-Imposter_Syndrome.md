# Imposter Syndrome

```yaml
id: cdlyWr
name: Imposter Syndrome
author: stilltravelling
source_url: https://www.shadertoy.com/view/cdlyWr
local_folder: assets/love-top-1000/000170-cdlyWr-Imposter_Syndrome
render_sample: artifacts/render-samples/cdlyWr-Imposter_Syndrome.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把多个 Shadertoy 天气/天空/海面技巧拼成单 pass 的环境系统。当前画面是海面日出，但代码内部实际包含大气散射、云层、海面反射、月亮、星空、极光、彩虹、雨雪和烟花等模块。

## 视觉理解

截图是海面上的低角度日出/日落：近处有波浪反射，远处有云层和偏暖的太阳光。源码包含的天气效果远多于当前截图，包括月亮、星空、aurora、meteor、fireworks、rain、snow、rainbow 和 lens flare。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f大气密度(世界点, 参数):
    高度 = f长度(世界点-行星中心) - 行星半径
    Rayleigh = exp(-高度/7994)
    云 = 如果 高度位于[5000,8000] 则 f六层纹理噪声云(世界点+风偏移, 时间) 否则 0
    [1] Mie = exp(-高度/1200) + 云 + 雾与当前启用的天气密度
    返回 Rayleigh, Mie
函数 f散射天空(相机射线, 太阳, 月亮, 极光方向):
    离开距离 = f射线球相交远根(大气半径)
    对 8 个固定视线样本:
        当前密度 = f大气密度(样本点)
        [2] 对 太阳、低地平线补光、月亮、极光方向中的有效方向: 各用4个样本累计光学深度
        累计各光源的Rayleigh与Mie透射贡献
    返回 天空散射、太阳/月亮项、Mie深度与天空透射
函数 f极光(相机射线):
    对 50 层: [3] 求射线与层高的交点，计算五层三角噪声，并按前一平均色与指数权重累加
    返回 极光颜色与alpha
函数 f海面样本(像素坐标, 已合成天空):
    射线 = f海面相机射线(像素坐标)
    [4] 交点 = f七轮割线式高度场求交(每次低频海面3 octave)
    法线 = f三次高频海面查询(每次5 octave)
    返回 f菲涅耳混合天空反射折射太阳月亮高光(交点, 法线, 已合成天空)
函数 f主图像(像素坐标):
    太阳与月亮方向 = f由鼠标或默认值构造()
    背景星空 = f程序星空与未绑定iChannel2采样()
    极光 = f极光(相机射线)
    [5] 天空 = f散射天空(相机射线, 太阳, 月亮, 极光方向) + 星空 + 月亮纹理 + 流星 + 镜头光斑
    如果 雨雪烟花彩虹亮度参数非零: 叠加对应模块
    海颜色 = 0
    对 2×2 子像素: 海颜色 += f海面样本(子像素, 天空)
    [6] 颜色 = f按视线地平线权重混合(天空, 海颜色/4)
    输出 = f色相偏移(f振动度(f饱和度与Gamma(颜色)))
```

### 逻辑梳理

1. 这是单 Image Pass：`iChannel0` 是 256 级重复噪声纹理，`iChannel1` 是月面纹理；源码还读取 `iChannel2` 背景，但 shader.json 没有绑定该通道。
2. 默认鼠标为零时会被改成接近地平线下方的太阳位置；`rainvol=0`、`snowvol=0`、`fireworkson=0`、`RAINBOW_BRIGHTNESS=0`，这些模块有代码但对默认输出无可见贡献。
3. `densities` 把指数 Rayleigh/Mie、5–8 km 云层、固定 haze 以及可选雨/高云统一成密度；`scatter` 固定走 8 个视线样本，并为多个光方向各走 4 个光学深度样本。
4. 默认太阳在地平线下方，因此除太阳、月亮和极光的 `lightcalc` 外，还执行一条低地平线补光的 4 样本支路；极光本身另固定计算 50 层。
5. 天空合成继续叠加程序星空、流星、月面纹理、散射太阳/月亮、极光和 lens flare；未绑定的 `iChannel2` 样本在本地通常退化为零，`ENABLE_BACK_TEXTURE` 宏并未实际包住该读取。
6. 海面每像素默认执行 `i,j=-1..0` 的 2×2 四个子样本；每个子样本做 7 轮高度场区间更新、三次高频高度查询求法线，再用天空颜色提供反射与高光。
7. 最终按视线是否落向地平线混合天空和海，随后执行饱和度、vibrance 与 hue shift；没有 Buffer、上一帧依赖或跨帧收敛。

### 关键算法

**1. 云被并入 Mie 密度而非后期贴层。** 第一版 `densities` 计算 `h=length(pos-C)-R0`，Rayleigh 为 `exp(-h/Hr)`；当 `5000<h<8000` 时，`cloud` 用六层 `Noise2` 纹理噪声，经高度正弦窗和 `cloudy=0.3` 缩放后加入 Mie，另恒加 `haze=0.01`。当前 `ENABLE_DENSE_RAIN=1` 让视线样本调用这版函数，但 `rainvol=0` 使雨密度分支无贡献。云区内一次 `fnoise2` 固定读取 `iChannel0` 6 次，积分成本会随采样点是否落入云层而变。

**2. 8×多光路的固定预算散射。** `scatter` 用 `escape` 求大气远根 `L`，把视线分成 8 段且没有提前终止。每段先查询一次当前密度，再对太阳、月亮、极光各调用 `lightcalc`；默认太阳低于 `hz0` 时还执行低地平线补光。每个有效方向的 `subscatter` 固定 4 次密度查询，所以默认每视线段最多 `1+4*4=17` 次密度查询，整条射线最多 136 次；其中光路因 `ENABLE_DENSE_RAIN2=0` 使用简化 `densities`。`scat=1-clamp(depthM*3e-5,0,0.99)` 是积分后的透射近似，不是 alpha 合成。

**3. 50 层极光的有序颜色累加。** `aurora_steps=50`，每层按 `pow(i,1.4)` 计算交点距离，用 gl_FragCoord hash 抖动层位，再调用 `triNoise2d`；后者固定 5 轮程序三角噪声，不读纹理。颜色先 `avgCol=mix(avgCol,col2,0.5)`，再按 `exp2(-i*0.065-2.5)` 和入口 smoothstep 累加。它没有不透明度饱和停止，50 层无论是否很暗都会执行；默认太阳低于地平线时主射线与反射分支都会选一条极光调用路径，但每像素只执行其中一个分支。

**4. Seascape 高度场的真实调用次数。** `seaheightMapTracing` 先调用 `seaMap` 两次建立 `[0,1000]` 高度符号，再固定迭代 7 次，所以每个海面子样本最多 9 次低频 `seaMap`。每次低频查询有 3 octave、每 octave正反时间方向各一次 `seaOctave`；默认 `tonemap=9` 走程序 `sea_noise`，不读纹理。`seaGetNormal` 再调用 `seaMapHigh` 3 次，每次 5 octave。2×2 AA 因而每像素最多 36 次低频海面查询和 12 次高频查询，停止条件只有固定 7 轮或最远点已在水面上方时的早退。

**5. 模块开关与资源实际状态。** 月面固定从绑定的 `iChannel1` 读取一次，噪声/云/flare 从 `iChannel0` 读取；`iChannel2` 虽被 `textureLod` 调用，但 metadata 没有输入，且 `ENABLE_BACK_TEXTURE` 只被定义、从未用于 `#if`。雨、雪、烟花以运行时常量 0 包住，编译器可能消去；彩虹函数仍被调用但末尾乘 `max((0-0.75)*1.5,0)=0`。报告和重构都应按这些默认值区分“源码库存模块”和“当前真实画面链路”。

**6. 天空先完成、海面再复用的耦合点。** 海面 `getPixel` 接收已经 gamma 处理前后的天空合成色作为 `skycolor`，`getSeaColor` 用 Fresnel、折射基色、太阳/月亮高光与该色相乘。默认 4 个海面样本平均后，仅当 `L2=camera_position.y/camera_vector.y<1` 才按 `pow(smoothstep(0,-0.05,-camera_vector.y),0.5)` 混回天空。这使太阳高度、散射透射和月亮参数同时改变天空与海反射，是该整合 shader 参数强耦合的根源。

### 难点效果怎样形成

海上日出的观感来自两条主链共享同一光环境：大气积分把云作为 Mie 密度吸收/散射太阳光，海面高度场用这份天空色做反射和高光，星空、月亮、极光与 flare 再按太阳高度衰减。大量天气函数并不等于默认画面同时启用所有天气，当前主体仍是散射天空、云、海面和极光。

具体删层验证：把 `ENABLE_SEA` 设为 0 后，云、大气、太阳、月亮、星空、极光和 flare 仍会输出，但地平线下方不再出现波浪法线、Fresnel 反射与四样本海面，画面变成纯天空。把 `aurora_steps` 替换为 0 会保留日出海面主结构，但夜侧绿色层纹和极光参与散射的颜色消失，并省去每像素 50×5 轮三角噪声。

## 其他信息

### 可复用技巧

- 把 Rayleigh/Mie 密度函数和云密度统一到 `densities`，后续散射积分就能同时处理天空和云。
- 视线 8 步、光线 4 步的低步数散射可以在单 pass 中保持可用帧率。
- 海面单独作为 height-field tracing，再和天空颜色按视线方向混合，是环境 shader 的常见拆法。
- 用宏开关保留多个天气模块，适合作为实验合集，但需要文档化默认组合。

### 局限

- 代码主要是多来源 shader 的整合，参数耦合很强，维护和移植成本高。
- 大量宏默认关闭，单帧截图不能代表全部功能。
- 物理量和美术调参混在一起，调太阳高度会连带影响散射、海面和星空可见度。

### 当前代码阅读

单 Image pass，但代码是一个组合天气系统。前半部分定义大量宏开关和参数：云密度、rain/snow/fireworks、Rayleigh/Mie 散射、海面、月亮、太阳、aurora 等。`densities` 在大气高度 `h=length(pos-C)-R0` 上返回 Rayleigh 和 Mie 密度，并在 `mincloudheight/maxcloudheight` 之间把 `cloud(pos+wind,t)` 加入 Mie；rain/high-cloud 也作为额外密度项合入。

`scatter` 是天空主积分：先用 `escape` 求射线离开大气球的距离，再走 8 步视线积分，每步又用 4 步朝光源做 optical depth，累积 Rayleigh、Mie、太阳/月亮和 aurora 相关项。`stars`、`meteorstorm`、`fireworks`、`lensFlare` 等屏幕/方向空间函数随后叠加到颜色里。海面部分来自 Seascape 风格高度场：`seaMap/seaMapHigh` 叠加多 octave choppy wave，`seaheightMapTracing` 用二分式 height map tracing 找水面，`seaGetNormal` 算法线，`getSeaColor` 用 Fresnel、sky reflection、specular 和月光高光生成水色。最后主函数根据鼠标/默认太阳位置调参，混合天空和 `getPixel` 返回的海面颜色，再做 saturation、vibrance 和 hue shift。

### 教学拆解建议

- 标签建议：大气散射、天气合集、云密度、Seascape 海面、aurora、rainbow、模块耦合。
- 手册中应画出 `densities -> scatter` 与 `sea tracing -> sea color` 两条主链路。
- 前端可标注“当前截图只代表默认海面日出组合，源码含多个关闭模块”。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：云、雾、烟与体积积分、水体与海面、火焰、极光、闪电、等离子与能量线。难度 5，定位：参考样本。

学习说明：

一个把多个 Shadertoy 天气/天空/海面技巧拼成单 pass 的环境系统。当前画面是海面日出，但代码内部实际包含大气散射、云层、海面反射、月亮、星空、极光、彩虹、雨雪和烟花等模块。

学习要点：
- 这是环境系统集成案例，价值在“怎么拆主链路”和“参数耦合会怎样失控”，不在单个效果公式。
- 天空主链路是 `densities -> scatter`：Rayleigh、Mie、云、雨雾和高云密度统一进入大气高度函数，再由低步数视线/光线积分合成。
- 海面主链路是 `seaMap/seaMapHigh -> seaheightMapTracing -> seaGetNormal -> getSeaColor`，本质是 Seascape 风格 height-field sea 与天空散射拼接。
- meteor、fireworks、aurora、rainbow、rain、snow、lens flare、moon 等模块很多，但默认组合和宏开关必须单独文档化。
- 当前截图只代表默认海面日出，不代表全部天气功能；混合来源和缺失通道使它更适合作为系统拆解样本。

练习方向：
- 第一阶段画两条主链路。把 `densities -> scatter` 天空链路和 `seaMap/seaheightMapTracing -> getSeaColor` 海面链路画成图，先从整合代码中拆出可读模块。
- 第二阶段拆大气密度。单独输出 Rayleigh、Mie、云、高云、雨雾密度，确认它们如何合进 `densities`，避免把天气误读成独立后期贴层。
- 第三阶段做最小天空。只保留 8 步视线/4 步光线散射，关掉 meteor、fireworks、aurora、rainbow、rain、snow、flare 等附加模块，再逐步提高步数观察收益。
- 第四阶段做最小海面。只保留 height-field sea tracing、法线、Fresnel 和天空反射，再把天空散射颜色接回水面，确认海面和天空的耦合点。
- 第五阶段整理宏开关表。为每个天气/天体模块记录默认是否启用、依赖通道、影响天空/海面/后期哪一层，以及当前截图代表的默认组合。
- 第六阶段做缺失 channel 排查：关掉或替换 `iChannel2` 相关背景，观察星空、后景和天气模块如何退化。复杂整合 shader 很容易被输入资源拖垮。
- 第七阶段写系统警示。记录太阳高度、云密度、海面反射、星空、flare 与缺失 channel 的耦合风险。
- 第八阶段把它作为环境系统集成拆解案例，而不是清洁可维护模板；教学重点是如何拆主链路和识别参数耦合。

### 学习拆解与前端展示补充

- 增加 environment-system module map。分出 `densities -> scatter` 天空链路、`seaMap -> seaheightMapTracing -> getSeaColor` 海面链路，以及 meteor/fireworks/aurora/rainbow/rain/snow/lens flare 附加模块。
- 做 atmosphere-density inspector。分别输出 Rayleigh、Mie、云、高云、雨雾密度、optical depth、太阳/月亮散射和低步数积分误差。
- 建 seascape-chain debug。显示 choppy wave 高度、height-field tracing 迭代、水面法线、Fresnel、sky reflection、specular 和海面/天空耦合点。
- 做 macro-and-resource audit。列出默认启用模块、关闭模块、`iChannel2`/背景输入缺口、当前截图代表的海面日出组合和来源混合维护风险。
- 前端展示建议：提供 sky/sea dual pipeline graph、density channel tabs、weather-module toggles、macro default table、sea tracing debug、missing-channel warning、mixed-source/license warning 和“环境系统整合拆解样本非干净基础模板”提示。

### 二次复查记录

这条应放进“环境系统拼装：大气、云、海和天气模块”章节。它不是单一效果，而是一个单 pass 环境实验合集。`densities` 把 Rayleigh、Mie、云层、雨雾和高云密度塞进同一个高度函数，`scatter` 再用 8 步视线积分和 4 步朝光源积分把太阳、月亮、云和 aurora 的贡献混起来。

海面部分应单独讲。`seaMap/seaMapHigh` 使用 Seascape 风格 choppy wave，`seaheightMapTracing` 用 height-field tracing 找水面交点，`seaGetNormal` 通过高频高度差分取法线，`getSeaColor` 再用 Fresnel、sky reflection、specular、月光高光和散射颜色合成水色。它和天空散射不是一套算法，只是在主函数里按视线落点拼接。

教学上要强调它的价值和风险：价值在于展示真实环境 shader 常常是多个模块的组合，风险在于宏、物理参数、美术参数和来源代码强耦合。手册中适合作为“系统集成案例”，不适合作为初学者直接复刻的基础模板。

### 质量审计记录

审计结论：这条应归入“环境系统集成案例”，同时标成高来源复杂度条目。源码开头明确说大部分代码不是作者原创，并且会尽量链接原始 shader；因此它的教学价值在模块拼装和参数耦合观察，不在可直接复用。

教学拆解应只抓两条主链路。天空链路是 `densities -> scatter`：Rayleigh、Mie、云、雨雾、高云等密度合入大气高度函数，`scatter` 用少量视线步和朝光源步近似天空、太阳、月亮、云和 aurora 的散射贡献。海面链路是 `seaMap/seaMapHigh -> seaheightMapTracing -> seaGetNormal -> getSeaColor`，来源明显接近 Seascape 风格 height-field sea。

天气模块要作为附录索引。源码含 meteor、fireworks、aurora、rainbow、rain、snow、lens flare、moon 等函数，但默认很多宏/常量关闭或接近 0；当前截图只代表默认海面日出组合。前端和学习书都应避免用单张图概括全部功能。

质量边界：没有明确统一许可证，来源混合且注释中有未完全找回原始出处的说明。源码还引用 `iChannel2` 的 back texture 路径，而 metadata 只列出 channel 0/1 纹理，相关背景模块可能在本地退化为黑/空输入。知识库应保留为“复杂整合如何失控与如何拆主链路”的反面兼正面案例。
