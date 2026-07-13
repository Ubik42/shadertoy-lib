# Homeward

```yaml
id: Xllfzl
name: Homeward
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/Xllfzl
local_folder: assets/love-top-1000/000235-Xllfzl-Homeward
render_sample: artifacts/render-samples/Xllfzl-Homeward.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个多 pass 峡谷飞行短片 shader。它把相机路径和飞鸟动画缓存到状态 buffer，单独渲染岩壁峡谷与天空，再用 SDF 羽毛盒子构建飞鸟剪影，并配有程序化风声和鸟叫。

## 视觉理解

截图是黑色飞鸟穿过岩壁峡谷，远处强光从洞口和山谷间透进来。岩面有大量竖向侵蚀纹理和积雪/浅色高光，鸟本身几乎是剪影，但翅膀姿态和体积仍能辨认。画面有电影镜头感，重点是路径、光照和前景剪影。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 专门做每帧只需算一次的动画状态，把太阳方向、相机位置/目标、鸟的位置、朝向、拍翼、头部倾斜和转向等写到少量像素里。Common 提供 `cameraPath` 和相机矩阵。Buffer B 渲染峡谷地形、天空、云、阴影和鸟在地面上的投影。Image pass 读取 Buffer A 的状态后，用 `featherBox`、`featherTailBox`、`map` 和 `marchScene` 把鸟的身体、翅膀和羽毛作为 SDF 进行 raymarch，并叠加镜头光晕。

Sound pass 还用声道合成风声和鸟叫，`Tract`/`crow` 一类函数让声音与画面主题绑定。这个 shader 的结构很清楚：昂贵但全屏共享的动画参数先缓存，地形和鸟分开渲染，最后合成成穿越峡谷的一镜到底。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个多 pass 峡谷飞行短片 shader。它把相机路径和飞鸟动画缓存到状态 buffer，单独渲染岩壁峡谷与天空，再用 SDF 羽毛盒子构建飞鸟剪影，并配有程序化风声和鸟叫。

学习要点：
- 对所有像素相同的动画参数可以写入单像素 buffer，避免每个 fragment 重复计算。
- 主体剪影不一定需要高明度材质，只要姿态和背景光强足够，就能产生强叙事感。
- 地形 pass 中加入主体投影，可以让分 pass 渲染的对象更可信地融入环境。
- 声音 pass 能补足画面语义，特别适合飞行、天气和生物动作。

练习方向：
- 第一阶段可视化 Buffer A 单像素状态。显示太阳方向、相机位置/目标、飞鸟位置、朝向、拍翼、头部倾斜和镜头时间，并用表格标出每个 texel 语义。
- 第二阶段拆相机和飞鸟轨迹。单独画相机路径、目标点、飞鸟轨迹和速度曲线，理解短片节奏来自预设动画状态。
- 第三阶段导出 Buffer B 背景。分别显示峡谷地形、天空、体积云、岩壁材质、远雾和飞鸟地面投影，确认背景 pass 已经包含主体阴影关系。
- 第四阶段构建 SDF 飞鸟剪影。Image pass 只保留 `featherBox/featherTailBox`，逐步加入身体、翅膀、尾羽、头部姿态和拍翼动画。
- 第五阶段用剪影检查姿态。输出黑白剪影、法线和命中 id，确认飞鸟在亮背景前能被读清，不依赖复杂材质。
- 第六阶段比较合成层。对比无投影、地形 pass 投影、最终飞鸟覆盖三种合成，观察投影位置、雾化和背景亮度如何支撑剪影叙事。
- 第七阶段导出 Sound pass。生成一小段风声和鸟叫 WAV，检查声音如何补足飞行镜头语义；外部 musicstream 不驱动画面。
- 第八阶段写学习单元和授权。拆成单像素动画状态、峡谷背景 pass、SDF 飞鸟剪影、程序声音四个单元，并保留 CC BY-NC-SA 3.0 限制。
- 第九阶段做节奏分镜。按时间截取起飞、峡谷贴近、飞鸟掠过、远景回望四类镜头，标注相机状态、飞鸟状态和声音事件，形成电影化 shader 的时间线学习材料。
- 第十阶段做姿态可信度测试。冻结飞鸟 8 个拍翼相位，检查翅膀、尾羽和头部剪影是否读得出方向，避免 motion blur 掩盖形体问题。
- 第十一阶段做声音静音对照。无声音、只风声、风声+鸟叫三版对比，说明程序声音如何补足画面语义，而不是视觉算法本身的一部分。

## 其他信息

### 可复用技巧

- 对所有像素相同的动画参数可以写入单像素 buffer，避免每个 fragment 重复计算。
- 主体剪影不一定需要高明度材质，只要姿态和背景光强足够，就能产生强叙事感。
- 地形 pass 中加入主体投影，可以让分 pass 渲染的对象更可信地融入环境。
- 声音 pass 能补足画面语义，特别适合飞行、天气和生物动作。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地只采集静帧，没有评估完整镜头路径和声音同步。
- 由于画面主体是剪影，自动视觉分类容易漏掉 SDF 建模与动画状态设计。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、Sound pass、多 pass 峡谷/飞鸟结构、体积云/散射价值和 CC BY-NC-SA 复用风险；需要区分外部音乐、程序声音和画面主路径。
- Pass / 状态结构：Common 提供 `cameraPath` 和全局状态地址。Buffer A 把太阳方向、相机位置/目标、crow position/heading、拍翼、头部倾斜等单像素状态写入 buffer。Buffer B 渲染峡谷高度场、天空、云、岩壁材质和飞鸟投影。Image 读取 Buffer A/B，使用 `featherBox`、`featherTailBox`、`map`、`marchScene` 绘制飞鸟 SDF 剪影并加入 lens flare。Sound pass 独立合成风声和 crow 声，`Tract`/`crow` 不依赖外部流。
- 资源判断：没有模型资源；岩壁/噪声 texture 是材质辅助。Image ch2 声明了外部 musicstream，但源码未采样 `iChannel2`；画面真正依赖 Buffer A/B、纹理和程序动画。声音支持应优先渲染内置 Sound pass，而不是等待外部音频流。
- 预览边界：静帧能说明飞鸟与峡谷构图，但无法覆盖镜头路径、拍翼节奏、地面投影变化和 Sound pass。
- 调试建议：导出 3 个时间点的峡谷/飞鸟/合成图，并生成 Sound pass WAV；知识库拆“单像素动画状态缓存”“分 pass 主体投影融合”“SDF 飞鸟剪影 + 程序音效”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为多 pass 电影化自然场景、SDF 飞鸟剪影和内置程序声音的综合案例。它确实属于音频相关条目，但音频来源是 Sound pass 合成风声/鸟叫，不是外部 musicstream 驱动画面。
- 技术定位：Buffer A 把相机、太阳、飞鸟位置/朝向/拍翼/头部倾斜缓存到单像素状态；Buffer B 渲染峡谷高度场、云、岩壁材质、远雾和鸟投影；Image pass 用 `featherBox`、`featherTailBox`、`marchScene` 补飞鸟 SDF 并叠加 lens flare；Sound pass 用 `Tract()` 和 `crow()` 合成主题声音。
- 运行依赖判断：没有模型资源；视觉依赖 texture、Buffer A/B 状态和程序动画。外部 musicstream 未被源码采样，缺失只影响页面环境音乐；Sound pass 可独立生成本地音频样本。源码标注 CC BY-NC-SA，复用需保留非商业和相同方式共享限制。
- 学习拆解建议：先可视化 Buffer A 的状态 texel，再分别导出 Buffer B 峡谷、Image 飞鸟覆盖和最终合成；同时生成一小段 Sound pass WAV，把“画面主体运动”和“声音语义补足”作为独立教学小节。
