# Weather

```yaml
id: 4dsXWn
name: Weather
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4dsXWn
local_folder: assets/love-top-1000/000204-4dsXWn-Weather
render_sample: artifacts/render-samples/4dsXWn-Weather.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 简介

一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。

## 视觉理解

截图是阴云密布的海面天气场景：上方大面积灰蓝云层，远处有暖色日光和海面反射，近处海水偏暗并带细小波纹。画面看起来像暴雨前后的海上航行，有雾化、雨线、闪电和镜头 flare 的条件逻辑。

## 代码理解与教学拆解

### 当前代码阅读

这是单 pass 天气系统，声明了 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。作者没有做严格物理模拟，而是先用 `CameraPath` 生成移动相机，再根据射线方向决定渲染天空或海面。

天空部分 `GetSky` 会计算射线与云层底部/顶部的交点，在 `CLOUD_LOWER` 到 `CLOUD_UPPER` 之间固定走 55 步。每步通过 3D FBM 得到云密度，再用沿太阳方向的二次采样 `GetLighting` 估计云的受光。海面部分 `SeaFBM` 用多层正弦和噪声生成浪高，`SeaNormal` 按距离调整采样尺度，`GetSea` 用反射方向再次调用 `GetSky`，所以海面反射会带出真实的天空和云层颜色。

天气强度由 `cloudy` 控制，云多时会出现 lightning/flash 和雨线；晴一点时会出现更强的太阳 glare。最后用距离雾、雨线混合、gamma 和 vignette 做整体气氛。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：水体与海面、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。

学习说明：

一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。

学习要点：
- 云层由 `CLOUD_LOWER/CLOUD_UPPER` 两个高度平面限定，`GetSky` 只在进入/离开云层的区间内固定步数采样。
- `GetLighting` 沿太阳方向做二次采样，用很少成本估计云体受光，让灰云里出现暖色透光。
- `SeaFBM/SeaNormal` 负责海面波形和距离相关法线尺度，近处细波与远处大面反射分工清楚。
- `GetSea` 用反射方向复用 `GetSky`，让海面反射的天空、云和光斑与天空本体保持一致。
- `cloudy` 同步控制云密度、雨线、lightning/flash、sun glare 和雾化；musicstream 不是天气算法核心。

练习方向：
- 第一阶段实现高度限定 cloud slab。先求 ray 与 `CLOUD_LOWER/CLOUD_UPPER` 两个水平面的进入/离开区间，只在有效区间内固定 40-60 步采样密度；输出进入距离、离开距离和采样次数，确认云层不是无限体积。
- 第二阶段拆云密度函数。用 FBM 或噪声叠加生成云团，单独显示 base density、height fade、weather coverage 和最终 alpha；学习目标是把云的“形状”“厚度”“覆盖率”分成可控参数。
- 第三阶段加太阳方向二次取样。在每个云采样点沿 sun direction 再采少量步，分别输出 density、lighting、shadowed density 和最终云色；观察灰云里的暖色透光如何由低成本 shadow estimate 产生。
- 第四阶段实现简化海面。写 `SeaFBM/SeaNormal`，把近处细波、远处大面起伏、法线尺度和高光强度分开调；先不反射天空，只用法线颜色和 specular debug 确认海面结构可读。
- 第五阶段让海面反射复用 `GetSky`。用反射方向调用同一个天空/云函数，而不是写另一套颜色近似；并排比较“复用天空”和“手写蓝色反射”，理解一致性为什么比单独调一个漂亮颜色更重要。
- 第六阶段设计统一天气参数。用 `cloudy` 同步驱动云厚度、雨线、闪电 flash、sun glare、远雾、海面粗糙感和整体饱和度，做晴天、阴雨、闪电三种 preset；重点学习一个高层状态如何协调多个视觉层。
- 第七阶段加入镜头和大气收尾。依次打开距离雾、雨线遮罩、gamma、vignette、太阳眩光，记录每一项改变的是空间深度、天气强度还是镜头观感；避免把后期效果误当成云体算法本身。
- 最后做音频输入边界记录。meta 中的 musicstream 不是该天气算法核心，学习时把它当外部状态源即可；真正值得复用的是云层高度壳、海面反射复用天空、统一天气参数三件事。
- 增加天气层分解面板。分别显示天空渐变、云层密度、太阳方向二次受光、海面高度/法线、雨线、闪电 flash、距离雾、眩光和最终合成。
- 做时间/风场 inspector。显示相机路径、云噪声平移、海浪相位、天气强度 `cloudy`、闪电触发窗口、雨线速度和不同天气 preset 的参数曲线。
- 建 precipitation debug。展示单层雨线、近/远景雨线、motion streak、密度阈值、亮度衰减、与背景/海面混合方式，以及它和体积云层的职责边界。
- 做物理边界对照。标注哪些是屏幕空间天气贴层，哪些是云层体积采样，哪些是海面高度场反射；同时说明缺少真实降水碰撞、海面雨滴反馈和完整云微物理。
- 前端展示建议：提供 weather-layer stack、wind/time control panel、precipitation particle viewer、cloud/noise mask toggles、sea-reflection compare、stage preset strip、CC BY-NC-SA badge 和“氛围天气合成非完整气象模拟”提示。

## 其他信息

### 可复用技巧

- 云层可用上下高度平面限定，然后固定步数采样，远处步长大也能保持可接受效果。
- 海面反射天空时直接复用 `GetSky`，比手写天空反射颜色更统一。
- 同一个天气参数可以同步控制云密度、雨线、闪电和太阳 flare，让场景状态一致。

### 局限

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 云层采样方式不能真正穿入云内部视角，更适合从云下看大范围天气。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、音乐流资源缺口、预览能力缺口和授权风险复核；需要把天气渲染主体、音频输入和授权风险拆开。
- Pass / 状态结构：单 Image pass，输入一张噪声 texture 和 SoundCloud musicstream `https://soundcloud.com/chill/finding-hope-wonder-premiere`。没有模型、视频、volume 或反馈 buffer。
- 核心算法：`GetSky()` 在 `CLOUD_LOWER=2800` 到 `CLOUD_UPPER=3800` 的云层区间固定采样，`GetLighting()` 沿太阳方向估计云体受光；`SeaFBM()`/`SeaNormal()` 生成海面细波，`GetSea()` 通过反射方向复用 `GetSky()` 得到一致的海面反射。`cloudy` 同步驱动雨线、闪电 flash、太阳 glare 和雾化。
- 资源判断：缺口是 musicstream 音频；视觉主体依赖噪声 texture 和程序天气系统，仍可完整分析。授权为 CC BY-NC-SA 3.0，应标注 rights risk。
- 预览边界：静态预览可看天气画面，但无法还原音乐驱动段落，也不能覆盖鼠标 X 调时间、闪电随机窗口和多天气状态。
- 知识库用途：适合作为“云层高度壳 raymarch”“海面反射复用天空函数”“天气参数统一驱动雨/闪电/雾/flare”“CC BY-NC-SA 风险标注”的案例。

### 质量审计记录

审计结论：这篇应归入 height-bounded cloud layer weather / sea reflection reusing sky / CC BY-NC-SA atmospheric seascape。它不是严格天气物理，而是用云层高度壳、海面波函数和统一天气参数快速组织阴雨海面。

教学手册中建议分三层讲：`GetSky` 先用 `CLOUD_LOWER=2800` 和 `CLOUD_UPPER=3800` 求射线进入/离开云层的区间，再固定 55 步采样 FBM 密度，`GetLighting` 沿太阳方向二次取样估计受光；`GetSea` 用 `SeaFBM`/`SeaNormal` 生成海面高度和法线，再用反射方向调用同一个 `GetSky`，让海面反射与天空真实一致；全局 `cloudy` 同步驱动雨线、lightning/flash、sun glare、远雾和海浪强度，鼠标 X 只是移动时间状态。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并依赖一张噪声纹理。meta 里有 musicstream 输入，但代码主体未把音频作为天气算法核心；学习书中应把它作为天气状态系统案例，而不是音频可视化案例。
