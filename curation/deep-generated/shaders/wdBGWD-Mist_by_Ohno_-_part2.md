# Mist by Ohno! - part2

```yaml
id: wdBGWD
name: "Mist by Ohno! - part2"
author: lsdlive
source_url: https://www.shadertoy.com/view/wdBGWD
local_folder: assets/love-top-1000/000157-wdBGWD-Mist_by_Ohno_-_part2
render_sample: artifacts/render-samples/wdBGWD-Mist_by_Ohno_-_part2.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是很暗的紫红色 mist/fractal 隧道。中心有一团低亮度发光结构，周围几乎全黑，像 4k demo 中某个节奏段落的抽象几何和 glow。

## 代码理解

单 Image pass，作者说明这是 4KB demo `Mist` 的第二部分 Shadertoy port。代码围绕时间段落编排，`mainImage` 先把 `iTime` 映射到 demo 内部时间：`time=mod(iTime,43+10.4)+45`，并跳过某段时间窗口；后面所有几何变化都由具体时间戳的 `smoothstep` 或 `if(time>...)` 触发。

核心距离函数是 `de(p)`。它大量使用极坐标重复 `amod2`、镜像排序 `mo`、旋转 `r2d` 和周期重复 `re`。先按时间对 `p.xy` 做旋转、镜像、角向重复和半径偏移，再构造两个几何层：一个是由 cube 与 signed cross `sc` 相减形成的 fractal primitive，另一个是 `prim(q)` 生成的扭转圆柱/管状结构。二者取 union 后返回距离。

全局变量 `g` 在 `de` 中累积 glow：距离越小，`g += constant/(epsilon+d*d)` 越大。`raymarch_lsdlive` 只跑 50 次左右，为了避免 banding，用屏幕随机 `dither` 轻微扰动步长；还用 `d=max(abs(d),0.002)` 做 phantom mode，使薄结构和雾状表面更稳定。最终颜色由 uv、迭代位置和 glow 混合，红通道再根据 `p.z` 加少量变化。

`glitch` 函数在指定时间段对 uv 做像素化和横向/纵向 splitter 位移，模拟 demo 转场。主函数只在两个内部时间区间渲染 raymarch，其余时间保持黑色，再叠 vignette。

## 重写简介

一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mist demo 片段。

## 可复用技巧

- demo shader 可用绝对时间戳控制结构变化，接近音乐时间线思路。
- glow 可以在距离函数内部累积，和 raymarch 主循环同步获得体积感。
- `max(abs(d),epsilon)` 的 phantom mode 适合做幽灵状/雾状结构。
- 极坐标重复与镜像折叠组合能用少量代码产生复杂放射结构。

## 局限

- 画面强依赖时间段，单帧可能非常暗。
- 全局 glow 在距离函数中累加，理解和调参都比纯 SDF 更绕。
- 这是 demo part 移植，缺少原始音乐同步时节奏感会弱很多。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 complex-technique、musicstream missing-media、preview-capability-gap 和 rights-risk-review；需要说明它是 4k demo part 移植，不是完整独立音乐同步演示。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/deejay-arvy/mist-4k-intro-by-ohno`。没有模型、贴图、视频、volume 或反馈 buffer。
- 核心算法：`time = mod(iTime, 43. + 10.4) + 45` 把普通时间映射到 demo 内部段落，多个 `glitch()` 时间窗做像素化和 splitter 转场。`de()` 用极坐标重复、镜像、cube-cross 差集和扭转管道生成抽象结构，并在距离估计中累积 `g += constant/(epsilon+d*d)` glow；`raymarch_lsdlive()` 约 50 步，带 dither 和 `max(abs(d), .002)` phantom mode。
- 资源判断：缺口是原 SoundCloud 音轨/频谱；视觉主体是程序 demoscene raymarch。作为 4KB demo port 与 CC BY-NC-SA 类条目，应保留来源和授权风险。
- 当前预览问题：单帧可能接近黑色，必须按内部时间段采样多帧；没有音乐同步时，glitch 和几何变化的节奏理解会打折。
- 知识库用途：适合作为“时间线驱动 shader”“距离函数内 glow 累积”“phantom mode 雾状 raymarch”“demoscene port 媒体缺口”的案例。

## 质量审计记录

审计结论：这是 CC-BY-NC-SA 语境下的 4KB demo part 移植，依赖 SoundCloud musicstream 作为观看语境，但视觉主体是程序 raymarch。它适合放在 demoscene/timecoded shader 章节。

教学拆解应先解释内部时间映射：`time=mod(iTime,43+10.4)+45` 和多个时间窗控制几何、glitch 和黑场。`de` 用极坐标重复、镜像、cube-cross 差集和扭转管道生成结构，并在距离函数内累积 `g` glow；`raymarch_lsdlive` 用 dither 和 `max(abs(d),.002)` phantom mode 稳定雾状薄结构。

质量边界：单帧很可能接近黑色，必须多时间点采样；没有音乐同步时段落感会弱。手册中应保留 demo 来源与授权风险。
