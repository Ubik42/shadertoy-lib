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
