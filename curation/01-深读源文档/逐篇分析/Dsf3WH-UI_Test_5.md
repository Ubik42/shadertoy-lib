# UI Test 5

```yaml
id: Dsf3WH
name: UI Test 5
author: yasuo
source_url: https://www.shadertoy.com/view/Dsf3WH
local_folder: assets/love-top-1000/000247-Dsf3WH-UI_Test_5
render_sample: artifacts/render-samples/Dsf3WH-UI_Test_5.png
deep_status: reviewed_visual_and_code
```

## 简介

一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。

## 视觉理解

截图是黑底白线的科幻 HUD/UI 面板：左右有边框、箭头、圆形仪表、点阵背景，中间有一组半透明 3D 环/短条在旋转。它的主体不是游戏场景，而是 3D UI 组件和屏幕覆盖层的组合测试。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率

函数 f中心薄片距离(三维点, 时间):
    [1] 按30秒周期在 0.03 与 0.007 附近改变z厚度
    对 ring0 到 ring6 依次执行:
        把点移动到间隔0.2的z层
        薄片距离 = f交集(abs(z)-厚度, f二维环组件(xy))
        总距离 = f并集(总距离, 薄片距离)
    返回 总距离

函数 f发光步进(射线原点, 射线方向):
    t = 0; 发光累积 = 0
    循环 最多64次:
        点 = 原点 + t*方向
        距离 = f中心薄片距离(点, 时间)
        如果 t > 5: 停止
        [2] 发光累积 += 1 - smoothstep(0, 0.003, 距离)
        t += max(0.0001, abs(距离)*0.6)
    返回 1.5 * 发光累积 / 最后循环索引

函数 f输出HUD(像素坐标):
    uv = f屏幕中心等比坐标(像素坐标)
    如果 鼠标按下: 由鼠标旋转相机
    否则: [3] 按30秒周期在斜视与正视镜头间缓动
    中心发光 = f发光步进(相机, f看向原点射线(uv))
    颜色 = f程序点阵背景(uv)
    颜色 = f混合(颜色, 中心发光, 0.7)
    颜色 = f幂校正(颜色, 0.9545)
    [4] 覆盖 f二维组件总装(数字圆盘, 方块, 小圆, 图表, 箭头, 侧栏)
    输出 不透明颜色
```

### 逻辑梳理

1. 单 Image Pass 没有通道或资源，输入只有分辨率、时间与鼠标。
2. 二维层以 `B`、`Tri`、圆距离和 `DF` 极坐标折叠为基元，`seg0..seg9` 与小数点函数提供无纹理数字。
3. `ring0..ring6` 先在二维构造动态环，再由 `max(abs(z)-thickness, ringDistance)` 挤出薄片，并放到七个相隔 0.2 的 z 层。
4. `RayMarch` 固定上限 64 次，按 `0.6*abs(d)` 推进；它不以命中阈值停止，而是沿途累加接近薄片的 glow，越过 5 个单位才结束。
5. 相机按住鼠标时 orbit，未按时用 30 秒周期在倾斜和正面视图间转换；厚度也使用相同周期但单独计算。
6. 点阵背景先画，中心 glow 以 0.7 混入，最后 `overlayUI` 作为永远在屏幕最前面的白线层覆盖。

### 关键算法

**1. 二维环通过 z 交集变成七层三维薄片。** 本例对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)：二维环大量使用 `min/max/abs` 组合零等值线，`GetDist` 再以 `max(abs(p.z)-thickness,d2D)` 做挤出交集。每次距离评估固定调用 `ring0..ring6` 各一次，没有材质 ID。

**2. 步进器积累邻近度而非寻找首个表面。** 循环最多 64 次，唯一提前停止是检查时已有 `t>5`；步长下限 `0.0001`，否则取 `0.6*abs(d)`。每步都把 `1-smoothstep(0,0.003,d)` 加入 alpha，负距离也贡献 1，所以结果是穿越多层薄片的平均 glow，不是硬表面 sphere tracing。

**3. 镜头与厚度共享周期但使用不同阶段值。** `mod(iTime,30)` 的 0-10 秒保持斜视和厚层，10-20 秒在前 1.5 秒缓动到正视/薄层，20-30 秒在前 1.5 秒缓动回斜视/厚层。鼠标只覆盖相机，不会停止环本身动画和厚度周期。

**4. 屏幕 HUD 是独立的覆盖层。** `overlayUI` 每片元依次调用九类组件并取 `min`，再以约一像素宽 `S` 转覆盖率。它不参加三维遮挡；二维距离经局部缩放后未统一补偿，严格线宽会因组件尺度而异。

### 难点效果怎样形成

- 中央体积感来自同一二维环在七个 z 层重复，并用斜视相机暴露层间视差；正视时它们重新重合成平面仪表。
- 半透明亮度来自沿射线反复累计窄距离带，而非表面法线、灯光或 alpha 纹理。
- 背景、三维中心件、屏幕白线三层顺序保证外围 UI 始终清晰，中心件仍显得嵌在界面内部。
- 删除 `overlayUI` 后仍保留点阵与可旋转七层中心件，只失去屏幕边框、图表和数字；把 `RayMarch` 改为首次 `abs(d)<epsilon` 即停止，则中心件变成硬薄片轮廓，层叠 glow 会明显消失。

## 其他信息

### 可复用技巧

- 二维距离与 `abs(z)-thickness` 取 `max` 可快速构造界面薄片。
- 接近度累积适合全息 HUD 中心件，而非需要精确遮挡的硬表面。
- 三维场景层完成后再覆盖屏幕 SDF，可稳定保持 HUD 可读性。

### 局限

- `alpha /= steps` 使用最后循环索引而非实际样本数，属于近似归一化。
- 所有组件都是时间/鼠标驱动的视觉原型，没有业务数据状态。

### 当前代码阅读

代码分成两条线：一条是 `ring0` 到 `ring6` 这些 3D ring/segment 距离函数，通过 `RayMarch` 从相机看向中心，将若干灰白环状模块混合到画面中；另一条是 `drawFont`、`numberWithCIrcleUI`、`blockUI`、`smallCircleUI`、`rectUI`、`graphUI` 等 2D UI 函数，最后由 `overlayUI` 叠到屏幕坐标上。

`mainImage` 根据鼠标或 30 秒循环动画调整相机角度：未点击时自动在俯仰/绕行之间切换，点击时用鼠标控制视角。最终先画点阵背景和 raymarched 3D 组件，再用白色 SDF UI 线框覆盖，整体形成“3D 元件嵌在 HUD 里”的效果。

### 教学拆解建议

- 教学书中和 Smiley Tutorial、Bezier neon、debug overlay 分在 2D/interface 技法下。
- 可补一页“2D SDF HUD component -> z-thickened raymarch element”的对照。
- 前端标签建议补 shader-hud、sdf-ui-components、raymarched-interface。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching。难度 4，定位：参考样本。

学习说明：

一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。

学习要点：
- 这是 visual HUD prototype，不是完整 UI runtime；学习重点是 SDF HUD primitive 和 3D ring 元件的组合。
- 2D 层由数字笔画、圆形仪表、箭头、侧边框、图表、点阵背景等函数组成，最后集中到 `overlayUI` 合成。
- 3D 层把 `ring0` 到 `ring6` 的 2D 环形 SDF 加上 z 厚度，变成可 raymarch 的半透明界面薄片。
- `RayMarch` 累积接近距离形成 glow，适合 HUD 中心件这种发光半透明结构，而不是普通硬表面物体。
- 自动镜头和鼠标镜头共用相机逻辑，便于做演示循环；它缺少真实数据绑定、布局和事件状态。

练习方向：
- 先把它当成视觉 HUD 原型学习，而不是完整 UI runtime。实现一个数字笔画函数、线段函数、圆形仪表函数和基础 SDF mask，让数字、刻度、圆环都能以统一的距离场方式抗锯齿。
- 写一个 `overlayUI`，把侧边框、箭头、点阵、微型图表和文本占位按屏幕坐标组合起来。这个练习能帮助理解 shader 里做 HUD 的常见方法：所有元素都来自数学图形组合，而不是 DOM、组件状态或真实数据绑定。
- 把一个 2D ring SDF 加上 `abs(p.z)-thickness`，做成 3D 薄片并 raymarch，再加入少量 glow 累积。这样可以把“屏幕叠加线框”和“场景中真实存在的扫描环”区分开，学习两种 UI 语言的空间关系。
- 对比“先画 HUD 再画 3D”和“先画 3D 再覆盖 HUD”的遮挡、层级和可读性差异。前者更像场景内全息物，后者更像屏幕 UI；两者混用时要明确哪些元素应该被模型遮挡，哪些永远贴在屏幕上。
- 给中心 3D ring 做鼠标 orbit 和自动 30 秒循环两种相机模式，记录镜头运动如何影响 HUD 稳定性。鼠标模式适合调试空间结构，自动循环适合展示节奏，但都还没有真实业务数据、按钮状态或交互控件。
- 做数据绑定模拟。用几个 synthetic 数值驱动圆形仪表、图表高度、状态灯和中心 ring 速度，区分“视觉组件可响应参数”和“真实 UI runtime”。这能帮助前端学习如何把 shader HUD 接入业务数据。
- 做分辨率/安全区测试。宽屏、竖屏、小窗口下检查边框、文本和中心环是否重叠。HUD 原型如果要迁移，必须把布局规则从固定像素改成响应式安全区。
- 文档中明确它是 visual HUD prototype，不是 UI 框架；复用要确认授权，并补布局、事件、状态和数据语义。

### 学习拆解与前端展示补充

- 增加 HUD-component atlas。把数字笔画、矩形框、三角箭头、圆形仪表、点阵背景、侧边栏、图表条和静态装饰分别渲染成小图，标注对应函数入口。
- 做 2D-to-3D-ring conversion panel。展示同一 ring SDF 在屏幕空间、加入 `abs(p.z)-thickness` 后的薄片、raymarch 距离场和 glow 累积结果。
- 建 layering-order comparison。对比 background dots、raymarched center object、overlayUI white line mask 三层顺序，解释哪些元素属于场景内全息物，哪些属于屏幕覆盖 HUD。
- 做 camera-and-layout safety check。展示自动镜头、鼠标镜头、正面/斜视角和不同宽高比下 HUD 元素是否遮挡中心 ring。
- 前端展示建议：提供 HUD primitive gallery、overlay layer toggles、ring0-ring6 depth stack inspector、2D/3D SDF comparison、mouse/auto camera switch、synthetic data binding sliders、responsive safe-area preview、license-unknown badge 和“视觉 HUD 原型非完整 UI runtime”提示。

### 既有其他信息

### 可复用技巧

- HUD 可以拆成许多小型 SDF UI 函数，再由 overlay 函数统一合成。
- 3D UI 元件与 2D 线框叠加时，先渲染 raymarch 主体，再用屏幕空间 mask 覆盖最稳。
- 自动镜头和鼠标镜头共用一套相机逻辑，便于演示和交互调试。
- 点阵背景、仪表圆环和自定义数字字体是构建科幻界面的基础素材。

### 局限

- 代码更像 UI 组件库草图，缺少数据绑定或真实交互状态。
- 大量函数手写，复用时应拆成更清晰的模块。
- 未在源码中看到明确许可声明，公开复用前需要回到原页面确认。

### 二次复查记录

UI Test 5 是“屏幕空间 HUD + raymarched 3D UI 元件”的组件库式样本。它不是游戏 UI 系统，也没有真实数据输入；价值在于把一整套科幻界面常见元素拆成纯 shader 函数：数字、分段字形、圆形仪表、点阵背景、箭头、侧边框、图表条、旋转环和中心 3D 组件。

2D 部分的基础是 signed distance mask。宏 `B` 画矩形框，`Tri` 画三角箭头，`DF` 做径向重复；`seg0` 到 `seg9` 手写数字笔画，`drawFont` 通过 int 选择字形。`overlayUI` 把 `numberWithCIrcleUI`、`blockUI`、`smallCircleUI`、`rectUI`、`graphUI`、`staticUI`、`arrowUI`、`sideUI` 等函数按屏幕坐标叠加，最终用 `S(d,0.0)` 混成白线。它是典型“距离场组件拼装 HUD”的写法。

3D 部分则把同样的 2D ring SDF 扩展成有厚度的 z 层。`GetDist` 把 `ring0` 到 `ring6` 放在不同 z 深度，每层用 `max(abs(p.z)-thickness, ringD)` 形成薄片；`RayMarch` 不追求硬表面命中，而是沿射线累计 `1.0 - smoothstep(0.0, glowVal, d)`，得到中心环组的灰白半透明 glow。镜头在 30 秒周期内从倾斜视角切到正面，也可以由鼠标控制。

教学手册要把它拆成两个学习目标：一是 HUD primitive 的组织方式，二是 2D SDF 元件如何变成 3D 薄片和发光体。它没有数据绑定、布局系统、事件状态和可访问性，因此不等同于前端 UI 框架；但很适合做 shader HUD 视觉素材库的原型。源码未见明确许可证，公开复用需确认授权。

### 质量审计记录

审计结论：这篇应归入 shader HUD / SDF interface component reference。它不是可用的前端 UI 框架，也没有真实数据绑定，而是把科幻界面的图形语言拆成纯 fragment shader 组件。

教学手册中建议分两条线讲：2D 线框层由 `drawFont`、数字笔画、圆形仪表、箭头、侧边框、图表和点阵背景组成，最后集中在 `overlayUI` 中合成；3D 中心件由 `ring0` 到 `ring6` 的二维环形 SDF 经 `max(abs(p.z)-thickness, ringD)` 变成薄片，`RayMarch` 再累积接近距离形成半透明 glow。它是“2D UI primitive 如何升级成 3D HUD 元件”的好样本。

质量边界：源码未见明确许可证，公开复用需确认；功能层面缺少布局、事件、状态和数据语义。前端知识库应标为 visual HUD prototype，而不是 UI runtime。
