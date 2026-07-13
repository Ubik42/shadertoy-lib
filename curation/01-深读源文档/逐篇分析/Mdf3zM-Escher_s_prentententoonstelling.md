# Escher's prentententoonstelling

```yaml
id: Mdf3zM
name: "Escher's prentententoonstelling"
author: reinder
source_url: https://www.shadertoy.com/view/Mdf3zM
local_folder: assets/love-top-1000/000158-Mdf3zM-Escher_s_prentententoonstelling
render_sample: artifacts/render-samples/Mdf3zM-Escher_s_prentententoonstelling.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_4
```

## 简介

一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。

## 视觉理解

截图是浅色建筑/画廊空间被 Droste 式扭曲后嵌入自身。画面中心像 Escher 画廊的拱廊结构，四周黑边来自当前变形/缩放阶段，整体强调画中画的无限递归感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，主题是把 SDF 建出来的画廊模型投到 Escher 的 `de prentententoonstelling` 复变换中。开头 `escherDeformation(uv)` 实现论文里的变形公式 `h(w)=w^((2*pi*i+log(scale))/(2*pi*i))`，用 `log(length(uv))`、角度 `atan` 和 `deformationScale` 把平面坐标扭成旋转缩放空间。`drosteTransformation` 再把坐标折回 `[1/256,1]` 的尺度范围，形成 Droste 缩放循环。

场景几何是常规 SDF CSG。`objPrentenTentoonstelling` 用 box、cylinder、triangular prism 和 repeat/mod 搭出主建筑、画廊、窗框、拱门、屋顶；`objB1`/`objB2` 是背景建筑。`map` 把地面、墙面、画框、主建筑和多组背景建筑合并，并给材质 id。

为了判断变形后的 uv 是否击中画廊中的“画面”，源码提供 `fastMap`/`fastCastRay`，只测试画框和 picture plane。`mainImage` 在变形和 Droste 后调用 `hitDrostePicture(uv)`；若当前 ray 真的打到画中画区域，就把 uv 再乘 256，最多做两次，显式进入更深一层画面。

`trace` 用 SDF raymarch 渲染变形后的 uv 对应视角，材质主要是浅灰建筑、蓝色地面/天空和白色画面区域。`init` 用 48 秒周期控制 `deformationScale` 与 `zoom` 的起伏，`WOBBLE` 让相机有轻微摆动。

### 教学拆解建议

- 标签建议：Droste effect、complex plane deformation、Escher、SDF gallery、fast hit test、limited recursion。
- 手册中建议画出 `uv -> escherDeformation -> drosteTransformation -> hit picture -> uv*=256`。
- 可和 Alexander horned sphere 区分：本条递归在 uv/画面域，horned sphere 递归在几何层级。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：复刻、致敬、完整 demo 与工程案例、SDF 基元、布尔组合与 Raymarching、坐标系统、时间驱动与调色。难度 5，定位：进阶样本。

学习说明：

一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。

学习要点：
- 这篇是画面域递归，不是几何层级递归；Droste/Escher 错觉主要发生在 uv 变形里。
- `escherDeformation` 把平面坐标转入 log-polar 风格的旋转缩放空间，再还原到笛卡尔坐标。
- `drosteTransformation` 用固定尺度折返，把过大/过小 uv 拉回可渲染范围，形成可循环缩放。
- SDF 画廊提供被递归映射的内容，建筑本身只是服务画中画效果的低多边形近似。
- `hitDrostePicture` 用 `fastMap/fastCastRay` 轻量检测 picture plane 和画框，避免每层都完整 raymarch。
- 命中画中画区域后 `uv *= 256` 手动进入更深层，递归次数显式限制。
- 这条应和 Alexander horned sphere 区分：前者递归在屏幕/画面域，后者递归在几何层级状态。

练习方向：
- 先实现纯 2D Droste：`uv -> log -> fract scale -> exp`，不接 3D 场景；显示 log-polar 坐标、scale 折返前后和旋转量，先理解画面域递归。
- 加一个简单 SDF 画框/平面，用 fast hit test 判断当前 uv 是否进入画中画区域；调试输出画框距离、picture plane 命中和被跳过的普通区域。
- 命中后手动放大 `uv`，做 1 层、2 层、3 层递归对比，记录层数、失真、抗锯齿和性能关系；明确源码里的递归深度是显式限制，不是无限真实递归。
- 再把画框内容替换成简化 3D 画廊 raymarch，验证域变形和内容渲染可以分离；先让低多边形画廊服务画中画效果，而不是追求建筑细节。
- 画一张流程图：`uv -> escherDeformation -> drosteTransformation -> hitPicture -> uv*=256 -> trace`，并在每个节点附一张调试图，方便读者把论文公式和 shader 代码对应起来。
- 教学上和几何递归案例区分：本条递归发生在屏幕/画面域，Alexander horned sphere 这类递归发生在几何层级；二者的学习重点完全不同。
- 增加抗锯齿与采样练习。放大递归画框边缘，比较无 AA、基于 fwidth 的边缘软化和后处理 AA 对画中画细线的影响；递归缩放会迅速放大采样问题。
- 做内容替换练习。把 3D 画廊换成棋盘、照片、纯 2D 图案和简单房间，观察 Droste 结构是否仍成立，区分“递归映射技术”和“Escher 画廊题材”。

### 学习拆解与前端展示补充

- 这篇应作为画面域递归与 Droste/Escher 复变换案例。前端要把 `uv -> escherDeformation -> drosteTransformation -> hitPicture -> uv*=256 -> trace` 做成流程图，并给每一步一张调试图。
- 递归边界要讲清：它不是无限递归渲染完整 3D 场景，而是在命中画中画区域后手动放大 uv，显式限制层数。前端可提供 0/1/2/3 层对照。
- fast hit test 是工程重点：`fastMap/fastCastRay` 只测试 picture plane 和画框区域，避免每层都完整 raymarch。前端应显示画框 distance、picture hit mask 和被跳过区域。
- SDF 画廊只是内容载体。前端可以把画廊替换为棋盘、照片、简单房间，展示递归映射技术与 Escher 题材本身的分离。
- 前端展示建议：做成“Escher Droste 画面域递归实验台”，包含 log-polar 变形、尺度折返、picture hit mask、递归层数、内容替换、AA 对照和 CC BY-NC-SA 4.0 授权提示。

## 其他信息

### 可复用技巧

- 复杂 2D 画中画递归可以通过 uv 域变形实现，不一定要递归渲染 3D 场景。
- 用简化 SDF fast pass 判断特殊区域，可避免完整 raymarch 被重复调用。
- Droste 缩放可用固定尺度折返，把过大/过小 uv 拉回可渲染范围。
- 论文公式适合先转成 log-polar 变量，再还原到笛卡尔坐标。

### 局限

- 递归层数在源码中手动限制为两次命中放大。
- 画廊模型为低多边形/SDF 近似，服务变形效果而非建筑细节。
- 作者注释里说源码较乱，后续维护成本偏高。

### 二次复查记录

这条应放进“空间变换与递归画中画：复平面 Droste、SDF 场景与 fast hit test”章节。它不是靠真实递归渲染完整 3D 场景，而是先用 `escherDeformation` 把屏幕 uv 转到 log-polar 风格的旋转缩放域，再用 `drosteTransformation` 把尺度折回固定范围，形成可循环的 Droste 映射。

3D 部分是一个用于承载变形的 SDF 画廊：`objPrentenTentoonstelling`、`objB1`、`objB2` 组合出主画廊、背景建筑和画框。真正的“递归进入画中画”由 `hitDrostePicture` 控制，它使用 `fastMap/fastCastRay` 只测试 picture plane 和画框区域；命中后把 uv 乘以 256，源码显式最多执行两次。

教学上应强调这是“域变形驱动的递归错觉”。SDF 场景负责提供画廊内容，Droste/Escher 公式负责把画面嵌入自身，fast pass 负责判断是否进入更深层。它适合作为复变换和画中画系统案例，不适合作为结构清晰的通用场景框架。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 授权的 Escher/Droste 递归画中画案例。它的重点不是 SDF 建筑本身，而是复平面变形、尺度折返和 fast hit test 共同制造递归错觉。

教学拆解应围绕 uv 域管线：`escherDeformation` 把平面坐标转入 log-polar 风格的旋转缩放空间，`drosteTransformation` 把尺度折回固定范围，`hitDrostePicture` 用轻量 SDF hit test 判断是否进入画中画区域，命中后 `uv *= 256` 进入更深层。3D SDF 画廊只是承载这个映射的内容。

质量边界：递归层数手写限制，画廊模型为服务效果的近似；源码维护性不高。手册中应把它与 Alexander horned sphere 区分为“画面域递归”而非“几何层级递归”。
