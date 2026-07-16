# 2D Vector Graphics Library

```yaml
id: lslXW8
name: 2D Vector Graphics Library
author: paniq
source_url: https://www.shadertoy.com/view/lslXW8
local_folder: assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library
thumbnail: assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library/thumbnail.jpg
render_sample: artifacts/render-samples/lslXW8-2D_Vector_Graphics_Library.png
deep_status: reviewed_visual_and_code_public_domain
```

## 简介

Cairo 风格 GLSL 2D 矢量绘图库。它在 fragment shader 中维护绘图上下文、路径距离场、渐变/纹理 source、抗锯齿 stroke/fill、变换栈和查询接口，用一个 demo 展示图表、文字、圆角矩形、曲线和发光形状。

## 视觉理解

本地截图是一个 2D 矢量绘图库 demo：蓝色网格背景上有曲线图、文字字母、渐变椭圆、圆环、发光五边形、半透明圆角矩形和盾牌贝塞尔曲线。它不是三维程序几何，而是 shader 内实现的 Cairo 风格 2D path drawing API。

应归入 shader-fundamentals、patterns-geometry、interaction-game-ui、texture-media 和 visual-composition。它对“怎么在 GLSL 里画 UI/图表/矢量形状”很有参考价值。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维查询位置，像素空间
    填充纹理：采样器，iChannel0，repeat/mipmap/vflip
    字体图集：采样器，iChannel1，repeat/mipmap/vflip
输出
    最终颜色：RGBA，由线性累计色做1/2.2幂编码
核心数据
    绘图上下文：状态，当前像素调用内；含坐标、路径、颜色源、线宽与变换
    距离对：二维标量；x为当前像素距离，y为鼠标查询点距离
    路径距离：带符号或近似距离，局部绘图空间；多个命令硬并集
    累计颜色：线性RGB，按演示绘制顺序持续混合

关键子过程
函数 f初始化绘图上下文(像素坐标, 鼠标坐标, 分辨率) -> 绘图上下文：
    [1] 屏幕高 = min(分辨率.x, 分辨率.y); 像素半宽倒数 = 2 / 屏幕高
    当前像素与查询点 = f转到按宽高比修正的中心坐标(像素坐标, 鼠标坐标)
    上下文 = f写入默认路径距离、颜色源、线宽、模糊、深度与单位变换()
    返回 上下文
函数 f加入路径距离(像素距离, 查询距离)：
    [2] 上下文.形状距离 = min(上下文.形状距离, (像素距离, 查询距离))
函数 f构造路径(形状命令) -> 更新后的上下文路径：
    对每个圆、椭圆、圆角矩形、网格、线段或二次Bezier命令:
        局部像素, 局部查询点 = f应用当前逆变换(当前像素, 查询点)
        距离对 = f解析距离或最近点距离(局部像素, 局部查询点, 命令参数)
        f加入路径距离(距离对.x, 距离对.y)
函数 f绘制并决定是否清路径(绘制模式, 是否保留) -> 更新后的累计颜色与上下文：
    [3] 若 绘制模式是填充: 边界量 = 上下文.形状距离.x
    否则: 边界量 = abs(上下文.形状距离.x) - 上下文.线宽 / 上下文.缩放
    [4] 覆盖率 = f抗锯齿与模糊核(边界量, 屏幕高, 上下文.缩放, 上下文.模糊)
    f按普通或预乘Alpha及可选深度测试混合(上下文.颜色源, 覆盖率)
    如果 非保留: f清空路径距离与裁剪状态()
函数 f设置颜色源(类型, 参数) -> RGBA颜色源：
    [5] 颜色源 = f计算纯色、线性渐变、径向渐变或纹理采样(局部像素, 参数)
    上下文.颜色源 = f按Replace、Alpha或Multiply更新(旧颜色源, 颜色源)

顶层流程
    上下文 = f初始化绘图上下文(当前像素, 鼠标, 屏幕尺寸)
    f渐变清屏(); f绘制网格与一维/二维函数图()
    f绘制椭圆和移动圆并用查询点改变配色()
    [6] f保存上下文(); f局部平移缩放旋转(); 循环5次加入二次Bezier边; f恢复上下文()
    f以填充、模糊预乘描边和细描边三层绘制发光五边形()
    f用填充纹理乘渐变填充旋转圆角矩形(); f绘制两个Bezier盾牌()
    [7] 循环26次平移并从字体图集采样字形距离; f描边并填充()
    最终颜色 = f将线性累计色做1/2.2幂编码()
```

### 逻辑梳理

一句话心智模型：Common 用一份双槽距离路径同时服务像素绘制和鼠标查询，Image 再复用保存、变换、颜色源与 preserve 语义画出整张矢量 API 演示。

1. **接好库模块与纹理。** Common 作为函数库编译进唯一的 Image Pass，Image 同时消费 repeat+mipmap+vflip 的填充纹理和字体图集，产出整张演示画面；两张纹理没有反馈或跨帧状态。
2. **初始化绘制与查询坐标。** `init` 把当前像素和鼠标一起转换到按画面高归一化的中心坐标，产出 `Context.position.xy/zw` 两个并行位置；后续每条形状命令因此能同时计算覆盖距离与 hover 查询距离。
3. **在逆变换空间累计路径。** `transform` 消费仿射矩阵并立即用其逆矩阵改写两个位置，形状函数再产出距离对，以 `min` 合入 `shape`；线段和 Bezier 还写入有符号 `clip`，供封闭填充继续使用。
4. **保存状态但保留已建路径。** `save/restore` 恢复坐标、尺度和绘制设置，却保留当前 `shape/clip/source`，因此局部变换生成的五条 Bezier 边能回到外层尺度后统一填充和描边；只有 `new_path` 会真正清空距离状态。
5. **让填充与描边复用覆盖核。** `fill_preserve` 消费带符号形状距离，`stroke_preserve` 消费 `abs(distance)-lineWidth`，二者都进入固定 AA 与 blur 核；非 preserve 版本随后清路径，产出的覆盖率再驱动普通或预乘 alpha 混合。
6. **分离几何与颜色来源。** 纯色、线性/径向渐变和 `iChannel0` 纹理先产出颜色源，再按 Replace、Alpha 或 Multiply 写回上下文；同一路径因此可连续叠加填色、宽模糊描边和细实线，而无需重建几何。
7. **按顺序完成演示。** `paint` 依次生成网格、函数图、椭圆/圆、五段 Bezier 五边形、纹理圆角矩形、两个盾牌和 26 个字母；字体循环固定读取图集 26 次，最后 `blit` 把累计线性 RGB 做 `1/2.2` 幂编码输出。

### 关键算法

**1. 一次初始化同时建立绘制与查询坐标。** `init` 令 `position=(2*((fragCoord-.5)/resolution)-1)*aspect`，鼠标也使用同一变换；`AA=0.5*min(resolution)`、`AAINV=1/AA`。这使一个归一化距离单位对应固定屏幕高度，`in_fill/in_stroke` 无需再次跑一遍 API。鼠标未按下时源码没有默认查询点，直接使用 `iMouse.xy`。

**2. 路径是两个并行距离槽的硬并集。** `add_field(vec2 d)` 先除以当前逆变换尺度，再执行 `shape=min(shape,d)`，对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)的并集骨架；`.x` 服务当前像素，`.y` 服务查询点。圆、圆角矩形和椭圆提供带符号距离，线段加入无符号最近距离并把叉积符号写进 `clip`，Bezier 则解三次方程得到最多三个候选参数后取最近距离。非均匀缩放只逐轴除尺度，复杂组合不保证仍是严格欧氏 SDF。

**3. 填充与描边共享距离但消费规则不同。** `fill_preserve` 直接把 `shape.x` 交给覆盖核；`stroke_shape` 使用 `abs(shape)-line_width/scale` 得到内外对称描边。`fill/stroke` 随后调用 `new_path`，而 preserve 版本留下路径供下一层复用。`in_fill` 和 `in_stroke` 只测试 `.y<=0`，查询结果不包含抗锯齿覆盖率。

**4. 抗锯齿和模糊是两个钳制核的乘积。** `calc_aa_blur(w)` 先减模糊半径，再算 `clamp(-w*AA*uniform_scale_for_aa,0,1)` 与 `clamp(-w/blur.x+blur.y,0,1)` 的乘积。模糊为零时第二项恒为 1；这不是 `smoothstep/fwidth`，而是按屏幕高和上下文尺度估计的一像素线性过渡。`set_line_width_px` 也通过 `AAINV` 把像素线宽换回局部距离。

**5. 几何与颜色源解耦。** `set_source_rgba` 先逐分量平方，把输入近似转入线性空间，再按 Replace、Alpha、Multiply 更新上下文；线性/径向渐变每像素解析求参数，`set_source(iChannel0)` 每次调用只采样一次纹理。最终 `write_color` 根据覆盖率、普通或预乘 alpha 以及可选深度测试混色，`blit` 再做 `pow(rgb,1/2.2)`。

**6. 五边形实际由五条二次 Bezier 构成。** `for(i=1;i<6;i++)` 恰好调用 5 次 `curve_to`，每次对当前像素和查询点各调用一次 `bezier`；每次 `bezier` 解一组三次方程并评估三个夹到 `[0,1]` 的根。`restore(ctx)` 不清路径，所以变换后的曲线距离被保留，随后依次执行一次填充、两次 preserve 描边和一次最终描边。

**7. 字母循环有固定 26 次纹理查询。** 每次 `letter(iChannel1,48+i,0)` 平移 0.4，按 16×16 图集定位并调用一次 `texture`，其 `.gba-0.5` 中蓝分量作为距离；26 个字形距离以 `min` 合并后统一黑色描边、白色填充。通道 1 不参与其他图元，通道 0 只在圆角矩形内部条件分支中采样一次。

### 难点效果怎样形成

这个 demo 的丰富感不是许多互不相关的绘制公式，而是四层状态复用：解析距离把所有图元并入同一路径，preserve 让同一路径可被多次填充/描边，source 系统把纯色、渐变和纹理从几何中拆开，局部逆变换与查询槽再提供动画和 hover。发光五边形尤其依靠半透明填充、预乘 alpha 的宽模糊描边和最后的 1.2 像素实线三层叠加。

删层结果可直接验证：删除五边形的模糊 `stroke_preserve` 后，曲线轮廓、填色、旋转和鼠标变色全部保留，只失去外扩光晕；把 `fill_preserve/stroke_preserve` 都换成会清路径的版本，则后续描边拿到默认大距离，椭圆/圆、五边形和圆角矩形的多层叠画会依次断掉。去掉通道 0 采样仅使粉色圆角矩形退化为纯渐变，其他矢量图元不受影响。

## 其他信息

### 可复用技巧

- 用 SDF/path distance 统一表示 fill、stroke、blur 和 hover 查询。
- 把绘制状态集中到 Context，GLSL 里也能模拟 retained drawing API。
- `save(ctx)` / `restore(ctx)` 宏能让局部变换不污染后续图形。
- 图表可以通过函数值和数值梯度转成距离场后直接 stroke/fill。
- 字体可作为纹理 atlas 输入，和矢量形状共用同一套 source/blend 管线。

### 局限

- 库作者声明主体发布到 public domain，但源码也说明部分 estimator 来自其他 shader，具体片段仍需按注释核对。
- 这是 immediate-style fragment 绘制库，不适合大量独立对象的复杂 UI 状态管理。
- 字体和纹理填充依赖外部 texture 输入。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/lslXW8-2D_Vector_Graphics_Library.png`
- 本地源码：`assets/love-top-1000/000150-lslXW8-2D_Vector_Graphics_Library/common.glsl`、`image.glsl`
- 输入资源：`texture` x2，本地预览可加载。

### 二次复查记录

这篇应放在“shader 内 2D 绘图 API/工具库”章节。它不是一个单一效果，而是在 fragment shader 中模拟 Cairo 式 immediate drawing：有 Context，有 source，有 path，有 fill/stroke，有变换栈，有 blur、depth test、premultiplied alpha 和查询接口。学习价值在于 API 设计，而不是某个图形本身。

库内部用距离场统一 path 表达。`circle`、`ellipse`、`rounded_rectangle`、`line_to`、`curve_to` 等函数都把当前像素到形状的距离写入上下文，`fill` 和 `stroke` 再用距离、线宽和 AA 宽度产生覆盖率。`in_fill`、`in_stroke` 让 shader 可以根据当前 query point 做 hover 式反馈，这对 UI 原型和交互图表很有启发。

这篇也提醒我们，ShaderToy 知识库不能只按“像什么”分类。它看起来是一张 demo 面板，但本质是一个 2D 绘图库和 API 样例。前端索引最好能突出 Common tab 中的库函数，否则用户只看缩略图很难知道它能解决 UI/图表/路径绘制问题。

### 质量审计记录

审计结论：这是 shader 内 2D 矢量绘图 API/工具库案例，主体声明 public domain。它应按“可复用库”索引，重点是 Common 中的绘图上下文、path distance、source、fill/stroke 与变换栈。

教学拆解应先读 Common API：状态设置、形状/path 构造、fill/stroke、save/restore、transform、query 接口。再看 Image demo 如何用同一套 API 绘制网格、图表、椭圆、发光五边形、圆角矩形、Bezier 盾牌和字体纹理。这样能避免把它误读成普通 demo 面板。

质量边界：这是 immediate-style fragment 绘制库，不适合复杂 UI 状态管理；纹理/字体依赖外部输入，部分 estimator 来源需按注释核对。前端应突出“函数库/工具库”标记。
