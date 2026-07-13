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

### 二次复查记录

这条应放进“环境系统拼装：大气、云、海和天气模块”章节。它不是单一效果，而是一个单 pass 环境实验合集。`densities` 把 Rayleigh、Mie、云层、雨雾和高云密度塞进同一个高度函数，`scatter` 再用 8 步视线积分和 4 步朝光源积分把太阳、月亮、云和 aurora 的贡献混起来。

海面部分应单独讲。`seaMap/seaMapHigh` 使用 Seascape 风格 choppy wave，`seaheightMapTracing` 用 height-field tracing 找水面交点，`seaGetNormal` 通过高频高度差分取法线，`getSeaColor` 再用 Fresnel、sky reflection、specular、月光高光和散射颜色合成水色。它和天空散射不是一套算法，只是在主函数里按视线落点拼接。

教学上要强调它的价值和风险：价值在于展示真实环境 shader 常常是多个模块的组合，风险在于宏、物理参数、美术参数和来源代码强耦合。手册中适合作为“系统集成案例”，不适合作为初学者直接复刻的基础模板。

### 质量审计记录

审计结论：这条应归入“环境系统集成案例”，同时标成高来源复杂度条目。源码开头明确说大部分代码不是作者原创，并且会尽量链接原始 shader；因此它的教学价值在模块拼装和参数耦合观察，不在可直接复用。

教学拆解应只抓两条主链路。天空链路是 `densities -> scatter`：Rayleigh、Mie、云、雨雾、高云等密度合入大气高度函数，`scatter` 用少量视线步和朝光源步近似天空、太阳、月亮、云和 aurora 的散射贡献。海面链路是 `seaMap/seaMapHigh -> seaheightMapTracing -> seaGetNormal -> getSeaColor`，来源明显接近 Seascape 风格 height-field sea。

天气模块要作为附录索引。源码含 meteor、fireworks、aurora、rainbow、rain、snow、lens flare、moon 等函数，但默认很多宏/常量关闭或接近 0；当前截图只代表默认海面日出组合。前端和学习书都应避免用单张图概括全部功能。

质量边界：没有明确统一许可证，来源混合且注释中有未完全找回原始出处的说明。源码还引用 `iChannel2` 的 back texture 路径，而 metadata 只列出 channel 0/1 纹理，相关背景模块可能在本地退化为黑/空输入。知识库应保留为“复杂整合如何失控与如何拆主链路”的反面兼正面案例。
