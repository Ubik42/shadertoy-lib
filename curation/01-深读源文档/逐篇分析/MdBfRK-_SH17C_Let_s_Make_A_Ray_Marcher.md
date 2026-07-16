# [SH17C] Let's Make A Ray Marcher

```yaml
id: MdBfRK
name: [SH17C] Let's Make A Ray Marcher
author: TekF
source_url: https://www.shadertoy.com/view/MdBfRK
local_folder: assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher
thumbnail: assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher/thumbnail.jpg
render_sample: artifacts/render-samples/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.png
deep_status: reviewed_visual_and_code_tutorial
```

## 简介

交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 `_mainImage()`，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。

## 视觉理解

本地截图显示一个交互式教程界面：灰色文本面板说明如何从默认 Shadertoy shader 写出 3D ray marcher，右上角是用户 shader 的预览窗口，当前为蓝紫粉渐变。左下有能力 badge，右下有翻页按钮。绿色/黄色文字提示新增代码和改动代码，整体像把教程文档、代码练习和预览框都放进 Shadertoy canvas。

原始描述说明它面向有少量编程经验、想学习在 Shadertoy 里画 3D 场景的人；用户需要在 Shadertoy editor 中跟着教程改 Image 代码。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，像素空间
    教程状态纹理_上一帧：采样器，Buffer A 的上一帧输出；首行保存控制状态，其余区域保存教程覆盖层
    字体图集：采样器，iChannel1，16×16 字形 atlas，mipmap/repeat
输出
    Buffer A 当前帧：RGBA 纹理；首行少量纹素是状态，其余 alpha 控制教程覆盖
    最终颜色：RGBA，用户预览与教程覆盖层的合成结果
核心数据
    教程状态：状态，Buffer A 读取上一帧并写回当前帧；含预览框变换、鼠标、页码和三个按钮计时器
    教程覆盖层：当前帧 Buffer A 产物，RGBA；alpha=0 的预览框透出用户图像
    用户坐标：二维位置，用户预览空间；由预览框平移缩放反变换得到

Pass/模块依赖
    Buffer A：读取自身上一帧 iChannel0 与字体图集 iChannel1，更新状态并绘制当前教程覆盖层
    Image：读取当前帧 Buffer A 作为 iChannel3，执行用户函数并按覆盖层 alpha 合成
    教程答案模块：只存在于 Buffer A 顶部注释和教程文本中，默认运行路径不执行其 raymarch

函数 f更新状态并绘制教程层(当前像素：二维位置<像素空间>, 教程状态纹理_上一帧：采样器, 字体图集：采样器, 鼠标：输入) -> RGBA:
    [1] 从上一帧首行读取 预览框变换、上一帧鼠标、页码、三个按钮计时器
    点击 = 上一帧鼠标按下 且 当前帧鼠标已经松开
    缩放按钮, 上一页按钮, 下一页按钮 = f更新三个按钮与防抖计时(当前像素, 点击, 按钮计时器)
    页码 = clamp(页码 + 翻页增量, 0, 8)
    [2] 行范围 = 页面索引[页码 : 页码+1]
    教程颜色 = f从压缩字符与行元数据绘制当前页文字(当前像素, 行范围, 字体图集)
    如果 页码 == 3: 教程颜色 += f绘制射线发射示意图(当前像素)
    如果 页码 == 5: [3] 教程颜色 += f绘制五个预设安全半径圆(当前像素, 时间)
    位于预览框内 = f查询预览框有符号距离(当前像素, 预览框变换) < 0
    如果 位于预览框内: 覆盖层 = 透明
    否则如果 靠近帧边界: 覆盖层 = 黑色边框
    否则: 覆盖层 = 教程颜色
    如果 当前像素位于首行状态区: 覆盖层 = f编码当前教程状态(预览框变换, 鼠标, 页码, 按钮计时器)
    返回 覆盖层

函数 f执行默认用户图像(用户坐标：二维位置<用户预览空间>, 屏幕尺寸：二维尺寸<像素>, 时间：标量<秒>) -> RGBA:
    归一化坐标 = 用户坐标 / 屏幕尺寸
    返回 (归一化坐标.x, 归一化坐标.y, 0.5 + 0.5*sin(时间), 1)

顶层流程
    Buffer A 当前帧 = f更新状态并绘制教程层(当前像素, 教程状态纹理_上一帧, 字体图集, 鼠标)
    [4] 预览框变换 = f读取当前帧教程层纹素(Buffer A 当前帧, (0,0))
    用户坐标 = 当前像素 * 预览框变换.zw - 预览框变换.xy
    用户颜色 = f执行默认用户图像(用户坐标, 屏幕尺寸, 时间)
    教程覆盖层 = f读取当前帧教程层纹素(Buffer A 当前帧, 当前像素)
    最终颜色 = mix(用户颜色, 教程覆盖层, 教程覆盖层.a)

关键子过程（教程目标代码，默认不执行）
    函数 f执行教程答案中的最小追踪器(像素坐标：二维位置<像素空间>) -> RGBA:
        相机位置, 射线方向 = f建立并旋转教程相机(像素坐标)
        [5] 最多循环 100 次:
            跳距 = f查询三个球并集距离(相机位置)
            如果 跳距 < 0.01: 标记命中并结束循环
            相机位置 += 射线方向 * 跳距
        如果命中: 用六次距离查询估计法线，再计算 Lambert 光、环境光与伽马
        返回 示例颜色
```

### 逻辑梳理

一句话心智模型：Buffer A 把页码与按钮状态藏在首行并绘制教程遮罩，Image 再从透明预览窗露出可编辑用户 Shader，而真正的 raymarch 答案默认只作为教材存在。

1. **恢复上一帧教程状态。** Buffer A 从自身上一帧的首行纹素读取预览框变换、上一帧鼠标、当前页与三个按钮计时器，输出本帧可更新的教程状态。这里反馈的是离散 UI 控制量，不是整幅画面的颜色历史。
2. **处理点击并写回状态。** 已有上一帧状态与当前鼠标后，三个按钮把“上一帧按下、本帧松开”识别为点击，并用计时器形成防抖；缩放按钮改变预览框，翻页按钮把页码限制在 0 到 8。更新结果写回当前帧首行，供下一帧继续读取。
3. **解码并绘制当前页。** 已有页码后，`pages[]` 选择行范围，`lines[]` 给出字符块、缩进和颜色，`text[]` 再解出四字符打包字节；字体 atlas 把字符编号变为字形 alpha。输出当前页文字颜色，压缩索引只服务教程内容，不影响用户 Shader。
4. **补充概念示意图。** 已有当前页教程层后，第 3 页叠加相机发射射线图，第 5 页叠加五个预设安全半径圆。后者是按时间揭示的教学常量，不会实时调用场景 SDF，输出仍属于同一 Buffer A 覆盖层。
5. **形成透明预览窗口。** 已有教程颜色与预览框变换后，Buffer A 将框内写为透明、边缘写为黑色、其余区域写为教程内容；首行少量纹素改为编码状态。输出纹理因此同时承担当前帧 UI 遮罩和下一帧状态寄存器两种职责。
6. **在 Image 中嵌入用户结果。** Image 从当前帧 Buffer A 的 `(0,0)` 读取预览框平移缩放，把像素反变换为用户坐标，并执行默认 `_mainImage()` 动态渐变。随后按 Buffer A alpha 混合用户颜色与教程覆盖层，透明窗准确露出缩放后的用户预览。
7. **区分运行代码与教程答案。** 当前默认路径至此已经输出最终颜色；三个球、100 步 sphere tracing、六次法线查询和 Lambert 光照只位于顶部注释及教程文本中。学习者逐页把它们写入 `_mainImage()` 后才会产生真正的 raymarch 预览，因此这些预算不能算作默认画面负载。

### 关键算法

**1. 首行纹素是 UI 状态，不是画面历史。** Buffer A 的 `iChannel0` 指向自身上一帧，`x=0` 保存 frame，`x=1` 保存鼠标与缩放计时，`x=2` 保存页码，后续分量保存按钮计时器。该协议属于[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，但本例只反馈离散控制量。每帧三个 `Button()` 都先读旧计时器；点击时归零，未点击时写回加一后的值，由 `>15` 形成防抖窗口。

**2. 三层索引把长教程压入 GLSL。** `pages[page]` 和 `pages[page+1]` 给出当前行范围；`lines[line]>>8` 给出字符块起点，低 4 位是缩进，中间 4 位是三位颜色；`text[charIndex/4]` 再按 `(charIndex&3)*8` 取一个字节。`WallOfText()` 每个覆盖层片元最多执行一次字体 atlas 采样，`smoothstep(.5+s,.5-s,alpha)` 用随分辨率变化的 `s` 做字形边缘软化。压缩节省源码结构，却让文案编辑必须同步维护三组数组。

**3. 示意图预先指定五个距离层，而非实时运行场景 SDF。** `SphereMarchDiagram()` 用 `p0...p4` 和半径 `0.495、0.235、0.175、0.055、0.015` 画五个圆，再用十段时间相位 `t[0...9]` 依次揭示圆、路线和终点。它表达“距离越接近表面越小”，但这些位置和半径是教学动画常量；删除这一函数后 raymarch 文字和用户预览仍在，只丢失第 5 页的几何解释图。

**4. 一行 wrapper 建立用户代码与教程 UI 的坐标协议。** 真实 `mainImage()` 先读 Buffer A 的 frame，再调用 `_mainImage(o, u*s.zw-s.xy)`；`s.xy` 是平移，`s.zw` 是缩放。随后同一像素再取一次 Buffer A，执行 `mix(user,tutorial,tutorial.a)`。因此 Image 每像素固定读取两次 Buffer A；教程透明窗决定哪里显示用户结果，用户函数本身不需要知道 UI 的存在。

**5. 注释中的目标代码是标准 sphere tracing，但默认不执行。** 它遵循[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)：`Scene()` 对三个球取最小距离，循环最多 100 次，以 `pos += ray*h` 前进，在 `h<0.01` 时停止。循环结束后再查询一次 `Scene(pos)` 判断命中，中心差分法线需要额外 6 次查询；最坏命中路径共 107 次 `Scene()`，每次又评估 3 个球，即最多 321 次球距离。这个数字描述教程答案，不能误写成当前渐变预览的运行成本。

### 难点效果怎样形成

- “文档中嵌着可编辑 Shader”来自透明预览窗、frame 坐标变换和 alpha 覆盖三者。去掉 wrapper 的坐标变换，用户结果仍会渲染，但会按全屏坐标计算后被窗口裁切，预览比例和构图都不再等同于独立 Shader。
- 教程的连续交互来自状态纹素与按钮防抖。删除首行状态写回后，文字页本身仍能绘制，但页码每帧回到初始值，翻页和缩放无法持续。
- 可读文字依赖压缩索引与外部 16×16 字体 atlas。替换为缺失或错误过滤的纹理后，灰色布局、按钮和预览窗仍存在，正文与按钮符号会变成空白或破碎字形。
- 这篇和普通 raymarch 场景的边界在于：默认运行内容是教程容器加渐变用户函数；真正的三个球、100 步追踪和光照是注释中的目标答案。删除顶部答案注释不会改变当前画面，却会让教程失去可直接对照的最终实现。

## 其他信息

### 可复用技巧

- 把教程 UI 做成 buffer overlay，Image pass 只保留可编辑练习代码，可以降低学习者认知负担。
- 用 `uint` 数组编码文本页和行索引，适合在 shader 内嵌长文档。
- 示例代码、最终答案和扩展建议可以放在注释中，运行时只绘制必要引导。
- 纯 shader 按钮状态可以存到 buffer 前几个像素，下一帧读取处理 click timing。

### 局限

- 真实交互依赖 Shadertoy editor 和鼠标点击，本地 viewer 只能预览教程默认页面。
- 文本和页面数据高度压缩，不适合手工维护。
- 字体依赖外部纹理，迁移时需要一起带上字体 atlas。

### 当前代码阅读

这是 buffer + image 的教程容器。Image pass 中用户可编辑的 `_mainImage()` 初始只输出渐变；真正教程 UI、文字、按钮、示意图和状态记录在 Buffer A 中。

关键路径：

- `image.glsl` 只有一个 `_mainImage()` 和不可改 wrapper。wrapper 从 `iChannel3` 读取教程 frame，把用户 shader 输出嵌入教程预览框，再混合 Buffer A 输出的 UI 覆盖层。
- Buffer A 顶部用注释保存最终 ray marcher 示例，包括 `Sphere()`、`Scene()`、`Rotate()`、ray marching loop、normal 差分和 lighting。
- `text[]`、`lines[]`、`pages[]` 把整篇英文教程压成 `uint` 数组，`WallOfText()` 用字体纹理绘制页面文字。
- `Button()` 负责上一页、下一页、缩放按钮，并把点击状态写回 buffer 的前几个像素。
- `SphereMarchDiagram()` 和 `RayLaunchDiagram()` 用 2D 图形绘制 sphere tracing 过程和 ray launch 示意图。
- Buffer A 末尾把 frame、mouse、page、button timing 写入 buffer，下一帧继续读取，实现纯 shader UI 状态。

这个样本的价值是“教学 shader 的包装方式”：它不仅展示 raymarching，还把教程文案、演示图、练习窗口和 UI 状态都内嵌进 Shadertoy。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

### 教学拆解建议

- 把它作为“shader 教程/交互文档”专题样本，不只归到 raymarching。
- 记录 Buffer UI overlay 的通用框架，未来可用于本地知识库内嵌教学卡。
- 对照最终示例代码，整理最小 ray marcher 教学路线。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。

学习说明：

交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 `_mainImage()`，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。

学习要点：
- 把教程 UI 做成 buffer overlay，Image pass 只保留可编辑练习代码，可以降低学习者认知负担。
- 用 uint 数组编码文本页和行索引，适合在 shader 内嵌长文档。
- 示例代码、最终答案和扩展建议可以放在注释中，运行时只绘制必要引导。
- 纯 shader 按钮状态可以存到 buffer 前几个像素，下一帧读取处理 click timing。

练习方向：
- 第一阶段完成最小 ray marcher。参考 Buffer A 顶部注释里的最终答案，手写 `Sphere()`、`Scene()`、相机 ray、march loop、差分法线和 Lambert 光照。
- 第二阶段理解 Image wrapper。分析用户 `_mainImage()` 如何被裁进教程预览框，如何与 Buffer A 的 UI overlay 混合，并显示预览区、遮罩区和用户输出区。
- 第三阶段解码教程文本系统。拆 `text[]`、`lines[]`、`pages[]` 的页面结构，理解长文档如何被压进 shader 并通过字体 atlas 绘制。
- 第四阶段复现纯 shader 状态机。用 buffer 前几个像素保存 page、mouse、button timing 和 zoom 状态，复现上一页、下一页、缩放按钮和 click debounce。
- 第五阶段拆教程容器与练习代码。把 raymarch 练习、UI overlay、文本页、按钮状态和答案注释分离，评估哪些部分适合迁移到本地前端。
- 第六阶段形成两张知识卡。一张是最小 SDF ray marcher 路线，另一张是“用 shader 做交互式教程容器”的工程结构；本地 viewer 只覆盖默认页面，完整交互另记。
- 给本地前端写迁移方案：教程分页、按钮、文本和答案提示放到 HTML/React 层，shader 只保留预览框和学生代码输出。这样更适合人类学习，也避免在 GLSL 里维护大段 UI 文本。
- 设置学生检查点：只显示球体、加入法线、加入 Lambert、加入阴影、加入组合 SDF、加入相机移动。每个检查点都配一张预期图，方便定位 raymarch 初学者最常见的错误。
- 做状态与调试覆盖层：显示当前 page、鼠标命中区、预览框边界、buffer state 像素和按钮 debounce 状态。这个 shader 的另一半价值是“shader 内部交互系统”，不能只当普通 SDF 教程读。

### 学习拆解与前端展示补充

- 这篇应拆成两个知识条目：最小 SDF ray marcher 学习路线，以及 shader 内交互教程容器。前端展示时两条线都要保留，不能只按最终教程页面归类。
- Raymarch 线应提供学生检查点：只显示球体、加入 march loop、加入法线、加入 Lambert、加入 ambient/gamma、加入组合 SDF、加入阴影。每个检查点配预期图和常见错误。
- 教程容器线应展示 Buffer A 的 packed text、pages、buttons、diagram、buffer state，以及 Image wrapper 如何把用户 `_mainImage` 裁进预览框并叠加 UI overlay。
- 如果迁移到本地前端，教程分页、按钮、文本、答案提示更适合放到 HTML/React 层，shader 只保留预览框和学生代码输出。前端文档应给出这条迁移建议。
- 前端展示建议：做成“交互 Raymarch 教程容器页”，包含最小 raymarch 课程、预览框 wrapper、Buffer UI overlay、packed text 解码、按钮状态像素、示意图页、字体 atlas 依赖和本地 viewer 交互边界。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“教程容器 shader”，不是单纯 raymarching demo。Image pass 故意只暴露一个可编辑 `_mainImage()`，Buffer A 则负责整套教程系统：最终答案注释、正文分页、按钮、示意图、预览框、鼠标状态和页面状态。

教学拆解建议按两条线讲：

- Raymarching 学习线：Buffer A 顶部注释给出最终代码，从 `Sphere()` 到 `Scene()`，再到相机 ray、100 步 sphere tracing、差分法线、Lambert 光照、环境光和 gamma。这个路线适合作为最小 SDF ray marcher 教程。
- 教程 UI 工程线：`text[]` 存压缩字符，`lines[]` 存每行字符范围/缩进/颜色，`pages[]` 存分页起止；`WallOfText()` 读取字体 atlas 绘字，`Button()` 处理翻页和缩放按钮，`RayLaunchDiagram()` / `SphereMarchDiagram()` 画概念示意。
- 状态存储线：Buffer A 的前几个像素保存 frame、last mouse、page number 和按钮 click times。Image pass wrapper 从 `iChannel3` 读取 frame，把用户 `_mainImage()` 输出裁进预览框，再把 Buffer A 的 UI alpha overlay 混上去。

源码复核补充：

- `mainImage(out vec4 o, vec2 u)` 这行 wrapper 是关键：`_mainImage(o, u*s.zw-s.xy)` 让用户 shader 在教程预览框坐标系中运行；`o=mix(o,t,t.a)` 让 UI 可以盖在用户结果上。
- `page += pageUpClickTime == 0. ? -1. : pageDownClickTime == 0. ? 1. : 0.` 说明翻页完全由 shader buffer 状态驱动，没有 DOM 或外部脚本。
- 第 3 页显示 `RayLaunchDiagram()`，第 5 页显示 `SphereMarchDiagram()`，教程不是纯文字，而是在 shader 内同步画概念图。
- 字体依赖外部 atlas，前端/本地 viewer 若缺这张纹理，会让教程主体不可读，即使用户预览框仍能显示。

学习定位：

- 适合放在“读 ShaderToy 工程、教程容器与最小 ray marcher”章节。
- 对 AI 检索很有价值的关键词是：interactive shader tutorial、editable mainImage wrapper、buffer UI overlay、packed text in uint arrays、page state buffer、sphere tracing diagram、minimal SDF ray marcher。
- 后续可以把它拆成两个知识条目：一条讲 ray marcher 学习路线，一条讲“如何在 shader 里做交互式教程界面”。

### 质量审计记录

审计结论：这是交互式 shader 教程容器与最小 ray marcher 学习路线的双重案例，源码没有明确统一许可证。它应作为“教程型 Shadertoy 工程”重点样本，而不是只归到 raymarching 效果。

教学拆解应分两条线：raymarch 线从 `Sphere/Scene`、相机 ray、sphere tracing loop、差分法线到 Lambert/ambient/gamma；教程容器线从 Buffer A 的 packed text、pages、buttons、diagram、buffer state，到 Image wrapper 将用户 `_mainImage` 裁进预览框并叠加 UI。两条线共同说明如何在 shader 内构建学习环境。

质量边界：本地 viewer 只能预览默认页面，完整交互依赖字体 atlas、鼠标和 Shadertoy editor；文本数据高度压缩，维护成本高。手册中应拆成“最小 ray marcher”与“shader 内交互教程 UI”两个知识条目。
