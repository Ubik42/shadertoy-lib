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

## 视觉判断

截图是浅色建筑/画廊空间被 Droste 式扭曲后嵌入自身。画面中心像 Escher 画廊的拱廊结构，四周黑边来自当前变形/缩放阶段，整体强调画中画的无限递归感。

## 代码理解

单 Image pass，主题是把 SDF 建出来的画廊模型投到 Escher 的 `de prentententoonstelling` 复变换中。开头 `escherDeformation(uv)` 实现论文里的变形公式 `h(w)=w^((2*pi*i+log(scale))/(2*pi*i))`，用 `log(length(uv))`、角度 `atan` 和 `deformationScale` 把平面坐标扭成旋转缩放空间。`drosteTransformation` 再把坐标折回 `[1/256,1]` 的尺度范围，形成 Droste 缩放循环。

场景几何是常规 SDF CSG。`objPrentenTentoonstelling` 用 box、cylinder、triangular prism 和 repeat/mod 搭出主建筑、画廊、窗框、拱门、屋顶；`objB1`/`objB2` 是背景建筑。`map` 把地面、墙面、画框、主建筑和多组背景建筑合并，并给材质 id。

为了判断变形后的 uv 是否击中画廊中的“画面”，源码提供 `fastMap`/`fastCastRay`，只测试画框和 picture plane。`mainImage` 在变形和 Droste 后调用 `hitDrostePicture(uv)`；若当前 ray 真的打到画中画区域，就把 uv 再乘 256，最多做两次，显式进入更深一层画面。

`trace` 用 SDF raymarch 渲染变形后的 uv 对应视角，材质主要是浅灰建筑、蓝色地面/天空和白色画面区域。`init` 用 48 秒周期控制 `deformationScale` 与 `zoom` 的起伏，`WOBBLE` 让相机有轻微摆动。

## 重写简介

一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。

## 可复用技巧

- 复杂 2D 画中画递归可以通过 uv 域变形实现，不一定要递归渲染 3D 场景。
- 用简化 SDF fast pass 判断特殊区域，可避免完整 raymarch 被重复调用。
- Droste 缩放可用固定尺度折返，把过大/过小 uv 拉回可渲染范围。
- 论文公式适合先转成 log-polar 变量，再还原到笛卡尔坐标。

## 局限

- 递归层数在源码中手动限制为两次命中放大。
- 画廊模型为低多边形/SDF 近似，服务变形效果而非建筑细节。
- 作者注释里说源码较乱，后续维护成本偏高。

## 二次复查记录

这条应放进“空间变换与递归画中画：复平面 Droste、SDF 场景与 fast hit test”章节。它不是靠真实递归渲染完整 3D 场景，而是先用 `escherDeformation` 把屏幕 uv 转到 log-polar 风格的旋转缩放域，再用 `drosteTransformation` 把尺度折回固定范围，形成可循环的 Droste 映射。

3D 部分是一个用于承载变形的 SDF 画廊：`objPrentenTentoonstelling`、`objB1`、`objB2` 组合出主画廊、背景建筑和画框。真正的“递归进入画中画”由 `hitDrostePicture` 控制，它使用 `fastMap/fastCastRay` 只测试 picture plane 和画框区域；命中后把 uv 乘以 256，源码显式最多执行两次。

教学上应强调这是“域变形驱动的递归错觉”。SDF 场景负责提供画廊内容，Droste/Escher 公式负责把画面嵌入自身，fast pass 负责判断是否进入更深层。它适合作为复变换和画中画系统案例，不适合作为结构清晰的通用场景框架。

## 后续复查重点

- 标签建议：Droste effect、complex plane deformation、Escher、SDF gallery、fast hit test、limited recursion。
- 手册中建议画出 `uv -> escherDeformation -> drosteTransformation -> hit picture -> uv*=256`。
- 可和 Alexander horned sphere 区分：本条递归在 uv/画面域，horned sphere 递归在几何层级。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 授权的 Escher/Droste 递归画中画案例。它的重点不是 SDF 建筑本身，而是复平面变形、尺度折返和 fast hit test 共同制造递归错觉。

教学拆解应围绕 uv 域管线：`escherDeformation` 把平面坐标转入 log-polar 风格的旋转缩放空间，`drosteTransformation` 把尺度折回固定范围，`hitDrostePicture` 用轻量 SDF hit test 判断是否进入画中画区域，命中后 `uv *= 256` 进入更深层。3D SDF 画廊只是承载这个映射的内容。

质量边界：递归层数手写限制，画廊模型为服务效果的近似；源码维护性不高。手册中应把它与 Alexander horned sphere 区分为“画面域递归”而非“几何层级递归”。
