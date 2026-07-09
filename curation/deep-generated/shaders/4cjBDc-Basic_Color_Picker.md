# Basic Color Picker

```yaml
id: 4cjBDc
name: Basic Color Picker
author: iq
source_url: https://www.shadertoy.com/view/4cjBDc
local_folder: assets/love-top-1000/000116-4cjBDc-Basic_Color_Picker
thumbnail: assets/love-top-1000/000116-4cjBDc-Basic_Color_Picker/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_one_pixel_hsv_picker_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一个简单材质预览场景：白色背景、地面阴影、一颗球体，左下角叠加 HSV 取色器。取色器由一个 SV 方块和一条 hue 竖条组成，圆形标记显示当前选择。球体和地面 color bleeding 使用当前选择色。

这个 shader 的主题是“在 Shadertoy 里做可复制的交互取色器”。它不是三维渲染案例，三维球只是用来展示当前颜色如何影响材质和环境遮蔽。真正值得学习的是：用一个 buffer 的一个像素保存 HSV 状态，用 Common 提供 picker API，用 Image pass 绘制 UI 和使用颜色。

它适合放在“shader 工具 UI 与状态保存”章节。许多 shader 需要交互参数，但 Shadertoy 没有传统 UI 控件；这个案例展示了如何用鼠标、buffer feedback 和少量 2D SDF 画出一个能复用的小工具。

源码为 MIT License。pass 结构是 Common + Buffer A + Image。Buffer A 自反馈，只在 `(0,0)` 存储 picker 数据。

## 代码理解

Common 里定义了一个 `Picker` 常量：

```glsl
const struct Picker
{
    vec2  cen;
    float wid;
    float mar;
} kPicker = Picker(vec2(-1.4,-0.65),0.25,0.03);
```

`cen` 是取色器中心，`wid` 是 SV 方块半宽，`mar` 是 marker 尺寸。`c2d_to_h` 把 hue 竖条上的 y 坐标映射到 0..1，`c2d_to_sv` 把 SV 方块中的 xy 坐标映射到 saturation/value。`hsv2rgb` 是常见 HSV 转 RGB 函数，`sdBox` 用来做矩形命中和 UI 绘制。

`picker_do` 是状态更新函数。它先把鼠标坐标转换到 picker 局部空间，再读取上一帧 buffer 的第一个像素：

```glsl
vec4 data = texelFetch(sam, ivec2(0,0), 0);
if(isFirstFrame) data = vec4(0.15,0.7,0.9,0.0);
```

`data.xyz` 存 HSV，`data.w` 存当前拖动的控件类型：0 表示没有拖动，1 表示 hue 竖条，2 表示 SV 方块。鼠标点击时根据 `sdBox` 判断落在哪个控件内；鼠标按下期间根据 `data.w` 更新 hue 或 SV；松开后把 `data.w` 清零。

最关键的是返回值：

```glsl
return (ivec2(fragCoord)==ivec2(0,0)) ? data : vec4(0.0);
```

整个 Buffer A 只有 `(0,0)` 这个像素保存状态，其他像素都为 0。因此这个 picker 的状态成本极低，注释里也写明 only needs one pixel of storage。

`piker_draw` 负责把 UI 画到 Image pass 上。它读取 HSV 状态，用两个 box 画 hue 竖条和 SV 方块；`smoothstep` 根据 SDF 距离混合颜色；marker 用两个圆环距离叠出黑白边，保证在亮暗背景上都能看清。函数名里 `piker` 是源码拼写，实际就是 picker draw。

`picker_getRGB` 是公开接口，把 buffer 中的 HSV 状态转成 RGB。Image pass 先调用它得到当前颜色，并转到线性空间：

```glsl
vec3 color = pow(picker_getRGB(iChannel0), vec3(2.2));
```

随后渲染一个非常简洁的 sphere + plane 场景。地面使用解析 ambient occlusion 公式，球体用解析 sphere intersection 和边缘抗锯齿 `al`，并把当前颜色用于球体、color bleeding 和阴影过渡。最后 gamma 回显示空间，再调用 `piker_draw` 叠加取色器 UI。

## 重写简介

一个 Shadertoy 内可复用 HSV 取色器。Common 提供 `picker_do`、`piker_draw`、`picker_getRGB` 三个接口；Buffer A 通过自反馈只用第一个像素保存 HSV 和拖动状态；Image pass 从 buffer 取当前颜色渲染球体场景，再用 2D SDF 绘制 SV 方块、hue 竖条和 marker。

在学习地图里，它是“shader UI 如何保存状态”的案例。它把交互、状态、绘制、使用颜色清晰分离，比把鼠标逻辑直接塞进主渲染更容易复用。

## 教学拆解

建议按六步读：

1. 先读 `Picker` 和坐标转换。UI 控件必须先有稳定的局部坐标。
2. 再读 `picker_do` 的 `(0,0)` 存储。理解 buffer feedback 如何保存交互状态。
3. 再读 `data.w`。它是拖动模式，不是颜色的一部分。
4. 再读 `piker_draw`。SDF box 和 marker ring 组成了完整 UI。
5. 再读 `picker_getRGB`。这是业务 shader 应调用的最小接口。
6. 最后读 Image pass 的球体场景。它展示取色结果如何进入线性渲染和 gamma 输出。

练习时可以把 picker 复制到另一个 shader，只保留 Common 和 Buffer A；再把 `picker_getRGB` 接到材质 albedo、雾色或光源颜色上，验证工具接口是否足够干净。

## 可复用技巧

- Shadertoy 交互状态可以只存在 buffer 的一个像素里。
- 用 `data.w` 保存拖动模式，可以让鼠标离开控件后仍持续拖动对应参数。
- 取色器 UI 适合用 2D SDF box 和 marker ring 绘制，分辨率适配简单。
- Common/Buffer/Image 分层让工具代码和业务渲染分离。
- 颜色进入渲染前转线性空间，输出前再 gamma，能避免取色结果变脏。

## 局限

- 它是 HSV 基础取色器，没有 alpha、数值输入、调色板保存或多参数管理。
- 依赖 self-feedback buffer，离线截图或无状态渲染环境需要单独初始化。
- 只存一个颜色状态；多个 picker 需要扩展像素布局或结构编码。
- 函数名 `piker_draw` 保留了源码拼写，移植时可以统一重命名但要同步调用点。

## 二次复查记录

这条应该作为“shader 内工具 UI 与持久状态”的重点案例。它的三维球体只是预览，真正的技术是 Common/Buffer/Image 分层：Common 定义取色器 API，Buffer A 只调用 `picker_do()` 更新状态，Image 通过 `picker_getRGB()` 使用颜色并调用 `piker_draw()` 叠加 UI。这个结构比把鼠标逻辑混在主渲染里更适合复用。

最关键的是一个像素状态表。`picker_do()` 每帧读取 `texelFetch(sam, ivec2(0,0), 0)`，首次初始化为 HSV，之后 `data.xyz` 存 hue/saturation/value，`data.w` 存拖动模式。返回时只有 `(0,0)` 像素写入状态，其他像素写 0。对于 Shadertoy 这种没有传统 UI 控件和持久 CPU 侧状态的环境，这是极低成本的参数保存方式。

UI 绘制同样适合教学。`sdBox` 判定 hue 竖条和 SV 方块，marker 用两个圆环距离叠出黑白边，保证在亮色/暗色背景上都能看清。Image pass 先把 HSV 转 RGB 后转线性空间参与 sphere/plane 渲染，最后 gamma 回显示空间，再叠加 picker。改写时可以把 `(0,0)` 扩展成多像素状态表，用来保存多组颜色、滑杆或枚举参数。

## 质量审计记录

- 分类确认：应归入 shader app/UI 工具/一像素状态保存章节。它不是三维球体渲染案例，球体只是颜色预览载体。
- 技术可信度：已有分析准确覆盖 Common API、Buffer A `(0,0)` HSV 状态、拖动模式、SDF UI 绘制、HSV->RGB、线性渲染和 MIT 许可。需要保留 `piker_draw` 拼写源流说明。
- 学习价值：适合作为 Shadertoy 交互控件模板。读者能学到如何把鼠标 UI、持久状态和业务渲染解耦。
- 对照关系：可与 Battleships、Hangman CNN、Input Mouse、shader GUI 字体系统对照；本例代表最小参数控件。
