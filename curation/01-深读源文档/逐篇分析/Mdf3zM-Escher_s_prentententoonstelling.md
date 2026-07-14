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

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::粗代理筛选后的局部高精度距离查询
函数 f埃舍尔复变形(画面坐标, 变形尺度):
    对数半径 = f对数(f长度(画面坐标)); 极角 = f反正切(画面坐标.y, 画面坐标.x) + 0.4*变形尺度/256
    旋缩率 = -f对数(变形尺度) / (2*圆周率)
    [1] 新半径 = f指数(对数半径 - 极角*旋缩率); 新角度 = 旋缩率*对数半径 + 极角
    返回 新半径 * (f余弦(新角度), f正弦(新角度))
函数 f尺度折返(画面坐标):
    重复 2 次:
        [2] 如果 任一分量绝对值>1: 画面坐标 /= 256
        如果 所有分量绝对值<1/256: 画面坐标 *= 256
    返回 画面坐标
函数 f画廊场景查询(世界点):
    重复点 = f镜像并模重复(世界点, 画廊与背景建筑周期)
    返回 f合并带材质编号的平面盒体圆柱三棱柱(重复点)
函数 f主图像(像素坐标):
    时间相位, 变形尺度, 相机缩放 = f四十八秒周期参数(时间)
    画面坐标 = f宽高比归一化(像素坐标); 黑边标记 = |画面坐标.x|>1; 画面坐标.x *= 0.7
    画面坐标 = f埃舍尔复变形(画面坐标, 变形尺度)
    画面坐标 = f尺度折返(画面坐标)
    重复 2 次:
        [3] 画面命中 = f快速画框步进(画面坐标, 60, 0.001, 200)
        如果 画面命中: 画面坐标 *= 256
    相机射线 = f摆动相机射线(画面坐标, 相机缩放)
    [4] 场景命中 = f光线步进命中(相机位置, 相机射线, f画廊场景查询, 60, 0.001, 400)
    如果 场景命中.有效: 法线 = f六查询中心差分法线(场景命中.位置); 颜色 = f按材质编号环境漫反射着色(场景命中, 法线)
    否则: 颜色 = f天空渐变(相机射线)
    如果 黑边标记: 颜色 = f按时间相位渐黑(颜色)
    输出颜色 = f钳制(颜色)
```

### 逻辑梳理

1. 单一 Image pass 用 48 秒周期生成 `deformationScale` 和相机 `zoom`，并把屏幕坐标压窄到原 X 的 0.7 以贴近原画比例。
2. 坐标先进入复平面的对数极坐标旋转缩放，再用 256 倍尺度折返拉回可渲染范围。
3. 变形后的坐标最多做两次画框专用 raymarch；每次确实命中材质 2 的 picture plane 才乘 256 进入下一层。
4. 最终坐标构造三维相机射线，完整 `map` 用模重复和 SDF CSG 组合主画廊、画框、地面及多组背景建筑。
5. 完整 raymarch 命中后以六点差分法线和材质编号计算环境光、漫反射与浅色建筑配色；未命中显示天空。
6. 原始屏幕横向超出中心带的区域按时间渐黑，形成样张两侧黑带并强调中心 Droste 画廊。

### 关键算法

**1. 复幂的 log-polar 展开。** `escherDeformation` 对应 `h(w)=w^((2πi+log(scale))/(2πi))`。代码令 `lnr=log|w|`、`θ=arg(w)+0.4*scale/256`、`s=-log(scale)/(2π)`，再输出 `exp(lnr-θs)·(cos(s·lnr+θ),sin(...))`。半径的对数同时进入新半径和新角度，所以一次缩放伴随旋转；`scale` 从 1 到 256 周期变化时，画面连续穿过 Escher 式扭曲。

**2. 256 倍尺度折返。** `drosteTransformation` 固定循环两次：任一坐标分量越过 1 就除以 256，两个分量都小于 `1/256` 就乘 256。它只把坐标搬回有限尺度带，不检查是否真的进入画中画，也没有 orbit trap 或距离导数；画面域“递归状态”只是当前 UV 和随后最多两次的放大次数，终止条件是固定两轮。

**3. 画框代理命中与显式递归。** `hitDrostePicture` 为当前 UV 构造相机射线，`fastCastRay` 最多 60 步，只查询画框细杆和 picture plane 的 `fastMap`；在 `abs(h)<0.001` 或 `t>200` 时停止，只有材质编号 2 才执行 `uv*=256`。这借用了[粗代理筛选后的局部高精度距离查询](../公共逻辑/粗代理筛选后的局部高精度距离查询.md)的“廉价查询先决定是否进入昂贵阶段”思想，但代理不是完整场景的保守包围体，只是专用语义命中器，不能代替最终几何。

**4. 完整 SDF 步进、差分与真实成本。** 最终 `castRay` 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，最多 60 次完整 `map`，以 `abs(h)<0.001` 命中或 `t>400` 逃逸；命中后 `calcNormal` 用 `normalize(map(p+ex)-map(p-ex), map(p+ey)-map(p-ey), map(p+ez)-map(p-ez))` 再做 6 次 `map`。两个 `hitDrostePicture` 在源码中无条件各调用一次，因此每像素结构上限为 120 次 `fastMap` 加 66 次完整 `map`。`SHADOW` 未定义，32 步 `softshadow` 实际调用次数为 0；单 Pass 无通道、纹理资源、反馈或帧间收敛。

### 难点效果怎样形成

递归错觉有三层：复变形让缩放同时旋转，尺度折返维持连续可见范围，画框专用命中则只在射线真正进入画中画平面时追加 256 倍。三维 SDF 画廊只是被这套画面域映射反复观察的内容，不是递归几何本身；建筑的 `mod` 重复负责扩展城市环境，也不等于 Droste 递归。

把两次 `hitDrostePicture` 都替换为不放大，完整画廊、复平面扭曲、动画 zoom、材质和黑边仍保留，但“进入画中画”的层级跳转消失；保留命中放大而把 `escherDeformation` 替换为恒等映射，仍能看到最多两层 256 倍嵌套，原画特有的旋转拉伸连续性会退化为生硬跳变。若只删除背景建筑，画框递归和主画廊仍成立，外围城市密度与空间参照会明显变空。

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

### 二次复查记录

这条应放进“空间变换与递归画中画：复平面 Droste、SDF 场景与 fast hit test”章节。它不是靠真实递归渲染完整 3D 场景，而是先用 `escherDeformation` 把屏幕 uv 转到 log-polar 风格的旋转缩放域，再用 `drosteTransformation` 把尺度折回固定范围，形成可循环的 Droste 映射。

3D 部分是一个用于承载变形的 SDF 画廊：`objPrentenTentoonstelling`、`objB1`、`objB2` 组合出主画廊、背景建筑和画框。真正的“递归进入画中画”由 `hitDrostePicture` 控制，它使用 `fastMap/fastCastRay` 只测试 picture plane 和画框区域；命中后把 uv 乘以 256，源码显式最多执行两次。

教学上应强调这是“域变形驱动的递归错觉”。SDF 场景负责提供画廊内容，Droste/Escher 公式负责把画面嵌入自身，fast pass 负责判断是否进入更深层。它适合作为复变换和画中画系统案例，不适合作为结构清晰的通用场景框架。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 授权的 Escher/Droste 递归画中画案例。它的重点不是 SDF 建筑本身，而是复平面变形、尺度折返和 fast hit test 共同制造递归错觉。

教学拆解应围绕 uv 域管线：`escherDeformation` 把平面坐标转入 log-polar 风格的旋转缩放空间，`drosteTransformation` 把尺度折回固定范围，`hitDrostePicture` 用轻量 SDF hit test 判断是否进入画中画区域，命中后 `uv *= 256` 进入更深层。3D SDF 画廊只是承载这个映射的内容。

质量边界：递归层数手写限制，画廊模型为服务效果的近似；源码维护性不高。手册中应把它与 Alexander horned sphere 区分为“画面域递归”而非“几何层级递归”。
