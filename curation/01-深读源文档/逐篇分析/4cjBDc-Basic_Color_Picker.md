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
```

## 简介

一个 Shadertoy 内可复用 HSV 取色器。Common 提供 `picker_do`、`piker_draw`、`picker_getRGB` 三个接口；Buffer A 通过自反馈只用第一个像素保存 HSV 和拖动状态；Image pass 从 buffer 取当前颜色渲染球体场景，再用 2D SDF 绘制 SV 方块、hue 竖条和 marker。

在学习地图里，它是“shader UI 如何保存状态”的案例。它把交互、状态、绘制、使用颜色清晰分离，比把鼠标逻辑直接塞进主渲染更容易复用。

## 视觉理解

缩略图是一个简单材质预览场景：白色背景、地面阴影、一颗球体，左下角叠加 HSV 取色器。取色器由一个 SV 方块和一条 hue 竖条组成，圆形标记显示当前选择。球体和地面 color bleeding 使用当前选择色。

这个 shader 的主题是“在 Shadertoy 里做可复制的交互取色器”。它不是三维渲染案例，三维球只是用来展示当前颜色如何影响材质和环境遮蔽。真正值得学习的是：用一个 buffer 的一个像素保存 HSV 状态，用 Common 提供 picker API，用 Image pass 绘制 UI 和使用颜色。

它适合放在“shader 工具 UI 与状态保存”章节。许多 shader 需要交互参数，但 Shadertoy 没有传统 UI 控件；这个案例展示了如何用鼠标、buffer feedback 和少量 2D SDF 画出一个能复用的小工具。

源码为 MIT License。pass 结构是 Common + Buffer A + Image。Buffer A 自反馈，只在 `(0,0)` 存储 picker 数据。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::二维SDF组合与覆盖率
输入
    当前像素：二维位置，屏幕像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    帧号：整数；0 表示初始化帧
    鼠标：四维输入；xy=当前像素位置，z>0=按住，w>0=点击起点仍有效
    iChannel0@Buffer A：上一帧自身状态纹理
输出
    Buffer A：RGBA 状态纹理；(0,0)=HSV与活动控件，其余纹素=0
    Image：RGBA，球体/地面颜色与取色器 UI，Alpha=1
核心数据
    取色状态：RGBA 状态，Buffer A (0,0) 跨帧反馈；xyz=HSV各0..1，w=0无控件/1色相条/2 SV方块
    取色器局部位置：二维位置，以屏幕高度归一化并相对布局中心
    预览色：RGB；取色器接口给出显示 RGB，进入光照前转为线性近似

Pass/模块依赖
    Common：定义布局、HSV转换、盒距离、状态更新与UI绘制函数
    Buffer A(当前帧) 读取 Buffer A(上一帧) 和当前鼠标 -> 写单纹素取色状态
    Image(当前帧) 读取 Buffer A(当前帧) -> 渲染预览场景并覆盖取色器UI

顶层流程
    Buffer A:
        局部鼠标 = f把屏幕位置转换到取色器局部空间(鼠标.xy, 屏幕尺寸)
        [1] 取色状态 = texelFetch(Buffer A上一帧, (0,0))
        如果 帧号 == 0: 取色状态 = (H=0.15, S=0.7, V=0.9, 活动控件=0)
        如果 鼠标.w > 0: 取色状态.w = f命中并锁定色相条或SV方块(局部鼠标)
        如果 鼠标.z > 0:
            [2] 取色状态.xyz = f按活动控件映射并钳制HSV(局部鼠标, 取色状态)
        否则: 取色状态.w = 0
        如果 当前像素整数坐标 == (0,0): Buffer A当前帧 = 取色状态
        否则: Buffer A当前帧 = (0,0,0,0)
    Image:
        HSV = texelFetch(Buffer A当前帧, (0,0)).xyz
        [3] 预览色 = pow(f把HSV转换为显示RGB(HSV), 2.2)
        相机射线 = f建立单位球预览射线(当前像素, 屏幕尺寸)
        场景色 = 白色
        如果 相机射线与 y=-1 平面的参数 t > 0: 场景色 = f计算解析球体AO地面色(交点, 预览色)
        如果 单位球求交判别式 h > 0: 场景色 = f计算解析球面遮蔽出血与边缘覆盖(相机射线, h, 预览色, 场景色)
        场景显示色 = pow(场景色, 0.4545)
        [4] 最终RGB = f用盒距离和双环标记绘制取色器(Buffer A当前帧, 场景显示色, 当前像素)
        Image = RGBA(最终RGB, 1)
```

### 逻辑梳理

一句话心智模型：一个反馈纹素保存 HSV 与当前拖动控件，Image 把该颜色用于解析球体预览，再在显示空间叠回同一套可交互取色器。

1. **建立共享取色器接口。** Common 接收固定布局参数，产出 HSV 转换、盒距离、状态更新、颜色读取与 UI 绘制函数；Buffer A 和 Image 因而共享完全相同的局部坐标与控件边界。
2. **恢复并初始化状态。** Buffer A 从上一帧 `(0,0)` 读取 HSVW，首帧改为 `(0.15,0.7,0.9,0)`，产出本帧状态起点；每个片元都执行更新函数，但只有原点保存状态，其余位置明确写零。
3. **把点击变成持续拖动。** `iMouse.w>0` 时用盒距离锁定色相条或 SV 方块，随后 `iMouse.z>0` 期间按已锁定的 `.w` 更新对应 HSV 分量并钳到 0..1；松开才清除活动控件，因此指针移出边界后仍能连续拖动。
4. **把显示色送入线性预览。** Image 同帧读取已更新 HSV，将其转为显示 RGB 后做 `pow(...,2.2)`，产出供地面和单位球光照消费的线性近似颜色；这一步只读取一个状态纹素，不需要其他资源。
5. **解析生成三维参照物。** 相机射线先与 `y=-1` 平面解析求交并计算单位球 AO 近似，再用二次判别式解析求单位球交点、法线和投影边缘覆盖率；产出预览场景色，全程没有 raymarch 循环或收敛条件。
6. **在显示空间覆盖控件。** 场景色先做 `pow(...,0.4545)`，随后盒距离绘制色相条与 SV 方块，两个黑白双环标记读取同一 HSV 状态并覆盖其上；最终 UI 在亮暗区域都可见，且命中几何与可见几何保持一致。

### 关键算法

**1. 单纹素反馈是完整状态协议。** 本例直接对应[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)：`(0,0).xyz` 是 HSV，`.w` 是 0/1/2 活动控件。Buffer A 通道 0 是上一帧自身，Image 通道 0 是当前帧 Buffer A；首帧初始化后每帧推进一次，没有其他状态纹素或资源采样。

**2. 活动控件把一次命中转换成跨帧拖动。** `picker_do` 只在 `mouse.w>0` 时以两个 `sdBox` 判断点击起点，随后只要 `mouse.z>0` 就依据 `data.w` 更新。`c2d_to_h` 用局部 `y`，`c2d_to_sv` 用局部 `xy`，两者都钳制到 `[0,1]`；松开才清零模式。

**3. 颜色接口明确区分显示 RGB 与线性 RGB。** `picker_getRGB` 每个 Image 片元读取状态一次并调用一次 `hsv2rgb`，随后 `pow(...,2.2)` 才进入球面、地面计算。最终三维色做 `pow(...,0.4545)`，而 `piker_draw` 又读取一次 HSV，并在显示空间直接生成 UI 色。

**4. 同一盒距离承担交互与覆盖率。** 本例对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)。`sdBox<0` 用于点击命中，绘制时两个盒距离取 `min`，再以 `1.5*(2/resolution.y)` 的过渡宽度转换覆盖率；黑白 marker 则以到两个中心的最小圆距离构成双层描边。这里距离只用于二维覆盖，不作为三维步长。

### 难点效果怎样形成

- 持久交互来自“点击时锁定控件、按住时持续映射、松开时释放”的四分量状态，而不是 Image 直接读取瞬时鼠标。
- 色块可信度来自色彩空间顺序：感知 HSV/RGB 先线性化参与光照，三维结果伽马编码后才覆盖 UI。
- 预览球的柔边不是多重采样；`h` 推出解析球投影边缘距离，`al=clamp(0.5*iResolution.y*flen*d/t,0,1)` 直接给边缘覆盖率。
- 删除 Buffer A 自反馈后，状态每帧失去历史，拖动模式和未持续按下时的颜色都会回退；若仅删除黑白 marker 的白色内环，marker 在深色 SV 区仍可见，但在亮色区域会明显丢失。

## 其他信息

### 可复用技巧

- Shadertoy 交互状态可以只存在 buffer 的一个像素里。
- 用 `data.w` 保存拖动模式，可以让鼠标离开控件后仍持续拖动对应参数。
- Common/Buffer/Image 分层让工具代码和业务渲染分离。

### 局限

- 只保存一个 HSV 与活动控件，不含 alpha、调色板或多参数 schema。
- 状态依赖 self-feedback；无反馈宿主必须自行持久化并初始化。

### 当前代码阅读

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

### 教学拆解

建议按六步读：

1. 先读 `Picker` 和坐标转换。UI 控件必须先有稳定的局部坐标。
2. 再读 `picker_do` 的 `(0,0)` 存储。理解 buffer feedback 如何保存交互状态。
3. 再读 `data.w`。它是拖动模式，不是颜色的一部分。
4. 再读 `piker_draw`。SDF box 和 marker ring 组成了完整 UI。
5. 再读 `picker_getRGB`。这是业务 shader 应调用的最小接口。
6. 最后读 Image pass 的球体场景。它展示取色结果如何进入线性渲染和 gamma 输出。

练习时可以把 picker 复制到另一个 shader，只保留 Common 和 Buffer A；再把 `picker_getRGB` 接到材质 albedo、雾色或光源颜色上，验证工具接口是否足够干净。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：坐标系统、时间驱动与调色、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个 Shadertoy 内可复用 HSV 取色器。Common 提供 `picker_do`、`piker_draw`、`picker_getRGB` 三个接口；Buffer A 通过自反馈只用第一个像素保存 HSV 和拖动状态；Image pass 从 buffer 取当前颜色渲染球体场景，再用 2D SDF 绘制 SV 方块、hue 竖条和 marker。

在学习地图里，它是“shader UI 如何保存状态”的案例。它把交互、状态、绘制、使用颜色清晰分离，比把鼠标逻辑直接塞进主渲染更容易复用。

学习要点：
- Shadertoy 没有传统 UI 状态，这里用 Buffer A 的 `(0,0)` 像素保存 HSV 和拖动模式，是最小持久化状态表。
- `data.w` 不是颜色，而是当前拖动控件类型；鼠标离开 hue 条或 SV 方块后仍能继续更新对应参数。
- Common 提供 `picker_do`、`picker_getRGB`、`piker_draw` 三个接口，把状态更新、业务读取和 UI 绘制分开。
- 取色器本体由 SDF box、hue 竖条、SV 方块和黑白 marker ring 组成，适合学习 shader 内控件的命中与绘制统一。
- Image pass 把 HSV->RGB 后转线性空间参与球体/地面渲染，最后 gamma 输出再叠 UI，说明工具颜色进入渲染也要遵守色彩空间。

练习方向：
- 把 `(0,0)` 状态扩展成两像素，分别保存两个 HSV 颜色，并在场景里控制球体和地面。单像素状态是最小模板，多像素状态能说明 shader UI 如何管理多个参数。
- 增加一个 alpha 或 roughness 滑条，练习用 `data.w` 管理多个可拖动控件，并记录拖动模式如何跨帧保存。`data.w` 不是颜色，而是当前 active control；鼠标离开控件后仍要继续拖动对应参数。
- 单独输出取色器命中区域调试色，确认 hue 条、SV 方块和 marker 的局部坐标没有错位。UI 交互 bug 经常来自坐标转换，命中区调试比看最终颜色更直接。
- 把 `picker_getRGB` 接到雾色、光源色或材质 albedo，验证工具 API 与业务渲染的分离。Common 里的接口应该让渲染代码只关心当前 RGB，而不关心鼠标事件和 UI 绘制细节。
- 对比无 gamma/有 gamma 的取色结果，记录为什么 UI 颜色和线性渲染颜色不能混着用。取色器显示的是用户感知颜色，进入光照计算前通常需要转线性空间，最终输出再 gamma。
- 保留 Common/Buffer/Image 分层：状态更新、业务读取和 UI 绘制分开，才适合作为 shader 内控件模板扩展。它是 shader app/UI 工具案例，不是球体渲染案例。
- 增加状态纹理检查器。把 `(0,0)` 像素的 HSV 与 active control 以数字表显示出来，再显示周围像素为 0，明确这不是隐藏 UI 框架，而是一张极小的状态表。
- 做拖动状态机测试。分别测试点击 hue 条、点击 SV 方块、按住后移出控件、松开、首帧初始化和窗口缩放，记录 `data.w` 如何跨帧保持 active control。
- 扩展成多控件布局。用 `(0,0)` 保存主颜色、`(1,0)` 保存辅助颜色或 roughness/alpha，再做两个 marker，训练如何从单像素模板升级成小型 shader 参数面板。
- 做色彩空间对照页。左边显示 UI 感知 RGB，右边显示进入光照前的线性 RGB，再显示 gamma 输出结果，说明工具颜色、物理计算颜色和屏幕颜色是三层概念。
- 前端学习页应把它当“shader 内 GUI 模板”展示：状态像素、命中区域、UI 绘制、业务预览四屏同步，比只展示彩色球体更符合学习重点。

- 增加状态像素 inspector。显示 `(0,0)` 像素的 HSV、active control、首帧初始化、周围像素为 0 和多控件扩展后的像素布局。
- 做命中区域调试。分别高亮 hue 竖条、SV 方块、marker ring、局部坐标、鼠标位置、按住后移出控件和 `data.w` 拖动状态变化。
- 建色彩空间对照。显示 UI 感知 HSV/RGB、进入球体材质前的线性 RGB、gamma 输出、球体 color bleeding 和 UI 叠加后的显示颜色。
- 做多控件扩展练习。把单色 picker 扩展成主色/辅助色/alpha 或 roughness，显示 `(0,0)`、`(1,0)` 等状态像素和 Common API 如何保持业务渲染解耦。
- 前端展示建议：提供 one-pixel state viewer、hit-test overlay、active-control timeline、HSV/RGB/linear color compare、multi-picker state layout、MIT badge 和“shader 内 GUI 模板非球体渲染案例”提示。

### 既有其他信息

### 可复用技巧

- Shadertoy 交互状态可以只存在 buffer 的一个像素里。
- 用 `data.w` 保存拖动模式，可以让鼠标离开控件后仍持续拖动对应参数。
- 取色器 UI 适合用 2D SDF box 和 marker ring 绘制，分辨率适配简单。
- Common/Buffer/Image 分层让工具代码和业务渲染分离。
- 颜色进入渲染前转线性空间，输出前再 gamma，能避免取色结果变脏。

### 局限

- 它是 HSV 基础取色器，没有 alpha、数值输入、调色板保存或多参数管理。
- 依赖 self-feedback buffer，离线截图或无状态渲染环境需要单独初始化。
- 只存一个颜色状态；多个 picker 需要扩展像素布局或结构编码。
- 函数名 `piker_draw` 保留了源码拼写，移植时可以统一重命名但要同步调用点。

### 二次复查记录

这条应该作为“shader 内工具 UI 与持久状态”的重点案例。它的三维球体只是预览，真正的技术是 Common/Buffer/Image 分层：Common 定义取色器 API，Buffer A 只调用 `picker_do()` 更新状态，Image 通过 `picker_getRGB()` 使用颜色并调用 `piker_draw()` 叠加 UI。这个结构比把鼠标逻辑混在主渲染里更适合复用。

最关键的是一个像素状态表。`picker_do()` 每帧读取 `texelFetch(sam, ivec2(0,0), 0)`，首次初始化为 HSV，之后 `data.xyz` 存 hue/saturation/value，`data.w` 存拖动模式。返回时只有 `(0,0)` 像素写入状态，其他像素写 0。对于 Shadertoy 这种没有传统 UI 控件和持久 CPU 侧状态的环境，这是极低成本的参数保存方式。

UI 绘制同样适合教学。`sdBox` 判定 hue 竖条和 SV 方块，marker 用两个圆环距离叠出黑白边，保证在亮色/暗色背景上都能看清。Image pass 先把 HSV 转 RGB 后转线性空间参与 sphere/plane 渲染，最后 gamma 回显示空间，再叠加 picker。改写时可以把 `(0,0)` 扩展成多像素状态表，用来保存多组颜色、滑杆或枚举参数。

### 质量审计记录

- 分类确认：应归入 shader app/UI 工具/一像素状态保存章节。它不是三维球体渲染案例，球体只是颜色预览载体。
- 技术可信度：已有分析准确覆盖 Common API、Buffer A `(0,0)` HSV 状态、拖动模式、SDF UI 绘制、HSV->RGB、线性渲染和 MIT 许可。需要保留 `piker_draw` 拼写源流说明。
- 学习价值：适合作为 Shadertoy 交互控件模板。读者能学到如何把鼠标 UI、持久状态和业务渲染解耦。
- 对照关系：可与 Battleships、Hangman CNN、Input Mouse、shader GUI 字体系统对照；本例代表最小参数控件。
