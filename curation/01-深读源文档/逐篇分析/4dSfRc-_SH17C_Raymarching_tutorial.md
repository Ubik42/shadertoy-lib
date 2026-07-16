# [SH17C] Raymarching tutorial

```yaml
id: 4dSfRc
name: "[SH17C] Raymarching tutorial"
author: reinder
source_url: https://www.shadertoy.com/view/4dSfRc
local_folder: assets/love-top-1000/000403-4dSfRc-_SH17C_Raymarching_tutorial
render_sample: artifacts/render-samples/4dSfRc-_SH17C_Raymarching_tutorial.png
deep_status: reviewed_visual_and_code_raymarching_courseware_cc_by_nc_sa
```

## 简介

一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。

## 视觉理解

截图显示教学幻灯片首页：棋盘地面上有几个球体，标题是 raymarching distance fields，并提示按空格继续。它不是单个美术 shader，而是在 Shadertoy 内部实现的交互式 raymarch 教程。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲

输入
    当前像素：二维位置，像素空间
    帧号与鼠标：运行状态
    键盘纹理：采样器，按键持续/边沿状态
    字体图集：采样器，16x16 字符图块
    Buffer A/C/D 上一帧：反馈状态
输出
    最终颜色：RGBA，由场景转场与文字层合成
核心数据
    课件状态：当前帧状态，固定 2x6 纹素保存页码、页内帧数、模式、相机、目标点和鼠标交点
    场景颜色：当前帧 Buffer B 的线性 RGBA
    旧场景缓存：Buffer C 跨帧反馈的 RGBA
    文字层：Buffer D 跨帧反馈的 RGBA，A 为覆盖率

Pass 依赖
    Buffer A 读上一帧 A、键盘、字体图集 -> 当前课件状态
    Buffer B 读当前 A -> 当前场景
    Buffer C 读当前 A、当前 B、上一帧 C -> 旧场景缓存
    Buffer D 读当前 A、上一帧 D、字体图集 -> 文字层
    Image 读当前 A/B/C/D -> 最终颜色

顶层流程
    Buffer A:
        首帧或字体未就绪时初始化页码、页内帧数、相机与目标点
        [1] 在 2x6 状态区按键盘更新页码、页内帧数、场景模式和距离模式
        页面数据 = f查询25页课件配置(页码)
        相机与目标点 = f渐近跟随页面相机(上一帧相机, 页面数据, 系数=0.055)
        鼠标交点 = f求鼠标射线与教学球体或平面交点(相机, 目标点, 鼠标)
        写出当前课件状态；状态区外写零

    Buffer B:
        中心坐标 = f把像素换成等比中心坐标(当前像素, 分辨率)
        如果场景模式=-1：当前场景 = f渲染最小光线步进教程(中心坐标, 最多步数=96)
        否则：
            [2] 场景距离函数 = f按模式选择教学场景(模式 0..6)
            如果模式=5：[3] 按页内帧数只显示固定 7 个步进点中的前若干个
            命中 = f沿射线寻找教学场景(相机, 射线, 场景距离函数, 最多步数=64, 最远距离=20)
            当前场景 = f着色命中与距离场示意(命中, 法线, 两路阴影, 五点环境遮蔽)

    Buffer C:
        [4] 首帧输出黑色；页内帧数不超过 60 时保持上一帧 C；超过 60 后接收当前场景

    Buffer D:
        [5] 页面刚切换时清空文字，否则继承上一帧 D
        按页面触发帧逐段解包标题、正文和代码，从字体图集覆盖到文字层

    Image:
        [6] 转场场景 = mix(旧场景缓存, 当前场景, clamp(页内帧数/60, 0, 1))
        最终颜色 = mix(0.75 * 转场场景, 文字层, 文字层.a)
```

### 逻辑梳理

一句话心智模型：先用反馈纹素保存课件页与相机，再按页面模式渲染同一套光线步进示意，最后用两个反馈层完成旧场景淡出和文字分段出现。

1. **把翻页变成小型状态表。** Buffer A 从上一帧 A、键盘和鼠标拿到交互，只在左下 2x6 纹素维护页码、页内帧数、模式、相机和鼠标交点。它产出当前帧课件状态供 B/C/D/Image 共用；状态集中在少量纹素中，避免整张缓冲都承担反馈数据。
2. **把 25 页配置变成相机与教学模式。** 当前页码已确定，`getSlideData` 返回标题触发器、相机目标和场景模式，相机以 0.055 系数渐近跟随。产出的稳定视图参数交给 Buffer B；平滑跟随减轻翻页时相机突跳，但会引入短暂追随延迟。
3. **按课程进度构造并追踪场景。** Buffer B 读取当前 A，模式 0..6 依次加入场景、射线起点、投影屏、交点、7 个步进点和法线，模式 -1 则走独立最小教程。它产出当前线性场景色供转场；普通场景最多 64 步，最小教程最多 96 步，命中后才支付法线、阴影和五点 AO 成本。
4. **保留切页前的旧场景。** 当前场景已生成，Buffer C 在首帧清黑，页内前 60 帧继续输出上一帧 C，之后才接收 B。由此产出的旧场景缓存供 Image 与新场景插值；反馈冻结保证淡入期间底图稳定，不会随新页同步变化。
5. **按触发帧逐段积累文字。** Buffer D 拿到页面文字触发器、上一帧 D 和字体图集，页面切换时先清空，随后依次覆盖标题、正文和代码。产出的 RGBA 文字层由 Image 以 alpha 使用；跨帧积累减少重复构造整页文字，并形成讲解逐段出现的节奏。
6. **合成课件最终帧。** Image 已有旧场景、当前场景和文字层，先用页内帧数前 60 帧完成场景插值，再把场景压到 0.75 亮度并按文字 alpha 覆盖。最终产出“旧页淡出、示意变化、文字出现”的课件画面，转场与教学渲染成本彼此独立。

### 关键算法

**1. 少量 texel 充当课件状态机。** Buffer A 的 `iChannel0` 是自身上一帧；`(0,0)` 保存 `(SLIDE, SLIDE_STEPS_VISIBLE, sceneMode, distMode)`，`(0,3)` 到 `(0,5)` 保存相机、目标点和鼠标交点。其生命周期属于[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，但本例只更新 `2×6` 状态区而把其余像素清零。翻页后 `SLIDE_STEPS_VISIBLE=0`，相机在超过 45 帧后以 `mix(old,target,0.055)` 逐帧靠近新机位；分辨率变化也会重置页内时间。

**2. 同一场景按教学概念改写距离函数。** `map_0` 是地面加三个球；`map_1` 加射线起点；`map_2` 再加投影屏；`map_3` 加鼠标交点与射线；`map_4` 只保留一个讲解球；`map_5` 加步进路径；`map_6` 加命中法线。每个函数返回 `(距离, 材质编号)`，用 `opU` 取较小距离。它们不是七套独立渲染器，而是七个教学阶段对同一世界空间 SDF 的增量描述。

**3. 可变阈值的 sphere tracing。** `castRay()` 对当前 `SCENE_MODE` 选择的 `map_n` 最多查询 64 次，更新式为 `t += res.x`，命中条件为 `res.x < 0.00005*t`，越过 `tmax=20` 也停止。它接入了[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的共同骨架，本例差异是阈值随距离增大，返回值还携带材质号。一次命中着色另外最多调用 4 次场景距离估计法线、两组各 16 步软阴影和 5 点 AO；模式 5 的每次 `map_5` 还固定检查 7 个教学步进球，因此“显示算法过程”本身显著增加了距离函数成本。

**4. Buffer C 保存的是切页前场景，不是普通后处理历史。** `SLIDE_STEPS_VISIBLE<=60` 时它从自己的 `iChannel2` 读取上一帧，保持旧页；大于 60 后才复制本帧 Buffer B。Image 同时读取当前 B 和缓存 C，以 `visible/60` 混合。这样页码切换造成 B 立即改变时，C 仍提供稳定旧画面，过渡不会反向污染场景模拟。

**5. Buffer D 用反馈累积“已经出现的文字”。** 页面刚切换时 `text1.x==1` 清空，否则从自身上一帧 `iChannel1` 继承。Buffer A 分别在标题、正文、代码延迟到达时写触发编号，D 再把硬编码 `uint` 字符串映射到 16×16 字体图集。每个片元最终至多采样一个字形，但大量分支负责选择当前文本片段；这也是课件内容与排版高度耦合的来源。

**6. 最终合成把两个时间系统叠在一起。** Image 先用 60 帧权重混合旧场景与新场景，再执行 `mix(scene*0.75, font, font.a)`。乘 `0.75` 专门给白色/彩色文字留亮度对比；字体 alpha 同时决定遮盖强度。去掉第一层混合只会失去换页淡变，去掉第二层则三维课程演示仍运行，但标题、正文和代码全部不可见。

### 难点效果怎样形成

- 课件感来自“Buffer A 的数据驱动页表 + Buffer B 的概念分层场景 + C/D 两条反馈历史 + Image 合成”，并非单个 raymarch 画面。删掉 Buffer A 的 25 页清单后，B 仍能渲染默认球体，但相机、文字和概念层不再随课程推进。
- 步进教学页把 `initIntersections()` 得到的 7 个位置重新做成小球和胶囊线段，`SLIDE_STEPS_VISIBLE/40` 决定逐个显露。删掉 `map_5` 中这 7 个球，真实三个球和地板仍保留，读者却看不到 `t += distance` 的离散推进过程。
- 光照层由四面体法线、两路软阴影、5 点 AO、漫反射、背光、天光、高光和 Fresnel 共同组成。关闭 AO 只会让接触区变平；把 `castRay` 换成固定步长则会改变命中成本与漏交行为，已经不是同一种 sphere tracing 教程。
- Buffer C 与 Buffer D 都有反馈，但语义不同：C 冻结旧场景供转场，D 累积已经触发的文字。把任一条反馈误接到当前帧都会分别造成旧页无法保留，或文字每帧只闪现触发片段。

## 其他信息

### 可复用技巧

- Shader 也可以做课件：状态 buffer + 字体 pass + 场景 pass。
- 教学可视化最好把同一个场景拆成多个 mode，逐步暴露概念。
- 交互幻灯片的状态可以存在几个 texel 寄存器里。

### 局限

- 批量截图只能停留在第一页，无法代表完整教程内容。
- 需要键盘输入翻页；后续自动分析可考虑模拟按键录制多个页。
- 许可证为 CC BY-NC-SA 4.0，后续复用要注意。

### 当前代码阅读

多 pass 结构很像小型课件引擎。Buffer A 保存 slide 状态、相机、当前页和用户交互；`createSlideData` 定义每张幻灯片的标题、正文、代码范围、相机和场景模式。Buffer B 渲染三维场景和教程示意：`map_0` 到 `map_6` 逐步加入 ray origin、screen、intersection、march steps、normal 等教学元素，`softshadow`、`calcAO`、`render` 组成最终示例。

Buffer D 用字体纹理手写 drawStr 渲染标题、正文和代码，Image pass 将上一页、当前三维图和字体层按 slide fade 混合。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。

学习说明：

一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。

学习要点：
- 这篇本身是一个 Shadertoy 课件引擎：Buffer A 管 slide 状态，Buffer B 渲染教学场景，Buffer D 画标题、正文和代码片段。
- `createSlideData` 把标题、正文、代码范围、相机和 scene mode 绑定到每一页，说明大型 shader 也可以数据驱动组织。
- `map_0` 到 `map_6` 逐步展示 ray origin、screen、ray direction、intersection、march steps 和 normal，是 SDF 教学可视化的核心。
- 交互状态可以存在少数 texel 中，键盘输入只改变页码、可见 step、相机和显示模式，不需要外部 UI 框架。
- 批量截图只停在第一页会严重低估它的价值；完整学习应翻页采样多个 mode，理解同一场景如何逐步暴露概念。

练习方向：
- 做一个最小两页 shader 课件：第一页只显示标题，第二页显示一个 ray 与球体交点示意，先验证 slide 切换和画面合成。这个案例本身就是 Shadertoy 内的课程引擎，学习重点不只是 raymarching，而是如何用 shader 组织交互式教学内容。
- 用一个状态 texel 存当前页码、过渡时间和可见 step，再让键盘或鼠标切换 slide，理解 Shadertoy 里如何用 buffer 保存 UI 状态。状态不在外部网页里，而是写进 feedback buffer 的少数 texel；这也是很多 shader 内 GUI、小游戏和课件系统的基础。
- 把同一个 SDF 场景拆成多个显示 mode：只看 ray origin、只看屏幕平面、只看步进点、显示法线、显示最终光照。同一个场景逐步暴露概念，比一次性展示最终结果更适合教学。读源码时要关注 `scene mode` 如何控制这些可视化层。
- 写一个字体/符号 pass 或简化文字层，把标题、代码片段和示意箭头叠到 3D 场景上；文字层要独立，避免和场景 pass 混在一起。文字、代码和箭头属于教学 UI，3D 场景属于概念演示，分离后更容易维护和替换内容。
- 最后录制或采样多页截图，建立“同一概念逐页暴露”的教学节奏，而不是只停留在第一页封面。批量预览如果只抓默认帧，会严重低估这个 shader 的价值；知识库应把它标为课件引擎/交互教程，而不是普通封面图。
- 增加 slide manifest 导出。把 `createSlideData()` 中每页标题、scene mode、代码范围、相机和可见 step 抽成表，前端直接展示课程目录。
- 做 pass 职责图。Buffer A 状态、Buffer B 场景演示、Buffer C 转场缓存、Buffer D 字体层、Image 合成之间的读写关系要用图呈现，方便学习 shader 内应用架构。
- 建自动翻页采样流程。模拟 space/方向键抓取每页缩略图，并把封面、ray origin、screen、steps、normal、lighting 等关键页固定为教学书插图。
- 做概念层开关。ray、screen plane、distance circle、march point、hit point、normal、AO/shadow 逐项开关，让读者能把教程中的 scene mode 转成可交互实验。
- 前端展示建议：提供 slide navigator、pass graph、auto-captured pages、font layer preview、keyboard state badge 和 CC BY-NC-SA 授权提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、交互教程、多 pass 反馈和预览能力缺口；需要把 slide 引擎、场景演示和字体 pass 分开记录。
- Pass / 状态结构：Buffer A 读取 keyboard、字体纹理和自身历史 buffer，保存当前 slide、可见 step、scene mode、distance mode、相机和文字显示状态。Buffer B 读取 Buffer A，渲染三维 raymarch 教学场景。Buffer C 在当前/上一帧教学画面之间做切换。Buffer D 读取字体纹理、状态和画面 buffer，绘制标题、正文和代码片段。Image 读取 A/B/C/D 做最终 slide fade 合成。
- 核心算法：`createSlideData()` 定义二十多步教学流程，控制标题、正文、代码范围、相机和 scene mode。Buffer B 的 `map_0` 到 `map_6` 分阶段展示基础场景、ray origin、screen、ray direction、intersection、march steps 和 normal；同一套 render/normal/AO/shadow 逻辑被不同 slide mode 复用。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 keyboard、字体纹理和多 buffer 反馈。授权为 CC BY-NC-SA 4.0，应作为学习分析资料处理。
- 预览边界：本地截图停在首页，只能证明课件框架可显示；完整分析需要模拟空格/方向键翻页并采样多张 slide。
- 知识库用途：适合作为“Shadertoy 交互课件架构”“SDF raymarching 可视化教学”“字体 pass 渲染代码片段”“状态 buffer 管理 slide”的基准案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：默认帧是 raymarching distance fields 教程首页，画面主体是三维球体场景、标题文字和“Press space to continue”的交互提示。
- 分类结论：视觉主分类应是“UI/游戏/教学 / 教程_技法图鉴”。学习主章节当前放在“读 ShaderToy 工程、拆函数与调试”是合理的，因为它本身就是一个 slide 引擎 + 场景演示 + 字体 pass 的完整课程应用；辅助章节覆盖 SDF/raymarching 和 shader 内 UI。
- 源码证据：`createSlideData()` 定义二十多步课程流程；Buffer A 保存 slide、可见 step、scene mode、distance mode、相机和文字状态；Buffer B 的 `map_0` 到 `map_6` 分阶段展示 ray origin、screen、ray direction、intersection、march steps、normal；Buffer D 负责标题、正文和代码片段文本。
- 运行与授权：依赖 keyboard、字体纹理和多个反馈 buffer；许可证为 CC BY-NC-SA 4.0，适合学习分析与引用链接，不适合作为商业可直接复用素材。
