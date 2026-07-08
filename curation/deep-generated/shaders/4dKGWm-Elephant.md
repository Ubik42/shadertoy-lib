# Elephant

```yaml
id: 4dKGWm
name: Elephant
author: iq
source_url: https://www.shadertoy.com/view/4dKGWm
local_folder: assets/love-top-1000/000153-4dKGWm-Elephant
thumbnail: assets/love-top-1000/000153-4dKGWm-Elephant/thumbnail.jpg
render_sample: artifacts/render-samples/4dKGWm-Elephant.png
deep_status: reviewed_visual_and_code_elephant_sdf_restricted_runtime_issue
```

## 视觉判断

本地截图几乎全黑，只在底部能看到渲染标签，不适合作为视觉成功样本。源码和 metadata 指向的是一组 procedural elephant：前景精细大象、背景/地形/植被、景深和重投影累积。此条按源码深读整理，并标记本地预览问题。

## 代码理解

这是四 pass 作品。Common 提供 IQ 常见 SDF 工具：smooth min/max、segment、ellipsoid、Bezier 距离、三平面采样、hash、球面采样、camera basis 等。Common 顶部是 MIT 工具代码，但 Buffer A、Buffer B 和 Image 顶部都有更严格的教育展示/不可分发限制，Image 还明确禁止用于训练 AI 模型。

Buffer A 是背景和预累积 pass。它用简化大象 SDF 参与阴影/AO，同时渲染地面、灌木、树、远山和天空。`USE_REPROJECTION` 开启后，Buffer A 在左下角几个像素写入上一帧相机矩阵，再把当前帧世界点重投影到上一帧做 temporal averaging。

Image pass 负责高细节前景象。`mapElephant` 和 `mapSmallElephant` 用 ellipsoid、Bezier trunk/tusk、segment legs、ear cut、eye cut 和 smooth union 组合象体。`matInfo` 同时记录鼻子位置、耳朵位置和材质局部参数。着色时按材质 id 分 body、teeth、eyeball，用三平面纹理、ray differentials、AO、软阴影、树叶 dapples、Fresnel/SSS/specular 做近景材质。

Buffer B 是景深 gather。它从 Buffer A/Image 合成结果读取颜色和深度，围绕当前像素采样 11x11 邻域，根据与 `focus=7.0` 的深度差计算 circle of confusion，只累积落在半径内的样本。

## 重写简介

一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differentials 和多种光照项完成写实渲染。

## 可复用技巧

- 复杂角色 SDF 可以按解剖部件拆成 ellipsoid、Bezier 管、segment limb 和 thin shell，再用 smooth boolean 统一。
- `matInfo` 在 distance 函数中顺手输出局部坐标，可用于鼻纹、耳朵渐变、牙齿渐变等材质。
- 前景高细节和背景简化体分 pass 渲染，能控制编译压力和局部质量。
- 在 buffer 角落写相机矩阵是 Shadertoy 中做重投影累积的实用技巧。

## 局限

- 本地 renderer 对这个受限多 pass/纹理/景深链路的预览不完整，当前截图不能反映原始作品。
- 源码授权限制很强，只适合作为教育阅读和链接引用，不能纳入训练素材或复用代码。
- 场景是按固定相机构图优化的，换视角会暴露简化 bounding 和层级拆分假设。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 local preview issue、multi-pass feedback、top-200 审核和 restricted source 风险；静态 capability 为 `complete`，但历史截图黑屏仍需要重跑。
- Pass / 输入：Common + Buffer A + Buffer B + Image。Image 读三张 texture 和 Buffer A；Buffer A 读三张 texture 并 self-feedback；Buffer B 读 Buffer A 做景深 gather。未发现 mesh/model 资源。
- 源码确认：Buffer A 用简化象、地形、树、远山和天空构成背景，并在左下角写相机矩阵做重投影累积；Image 用 `mapElephant` / `mapSmallElephant` 组合 ellipsoid、Bezier trunk/tusk、segment legs、耳朵薄壳和眼部 cut；Buffer B 以 `focus=7.0` 和 11x11 gather 计算景深。
- 复用边界：这条只作为教育阅读、链接引用和结构分析；知识库可以记录“复杂角色 SDF 拆层、重投影、DOF gather”这些架构经验，但不抽取原源码作为训练或可复用片段。
- 后续动作：重渲染时分别查看 Buffer A、Image、Buffer B，先确认 Buffer A 是否有背景/深度，再看 Image 前景象是否命中，最后看景深 pass 是否把画面冲黑。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与视觉质量审计，可作为“大型程序角色 SDF + 分层场景渲染 + temporal reprojection + DOF gather”的 capstone 案例进入教学手册；本地 render sample 黑屏问题保留为 runtime 待修项。
- 视觉定位：源站缩略图是写实大象亲子场景，主体应归入动物/程序角色，而不是地形。地面、灌木和远山是环境衬托，教学重点仍是 `mapElephant` / `mapSmallElephant` 的解剖式 SDF 建模。
- 技术定位：Image pass 负责高细节前景象，Buffer A 负责背景、简化象和重投影累积，Buffer B 负责 11x11 景深 gather；这是典型的复杂 Shadertoy 多 pass 生产结构。
- 复用边界：源码包含强限制声明和禁止训练用途提示，只能作为教育阅读、结构分析和链接引用。前端应保留 rights-risk 标记。
- 渲染排查：先单独显示 Buffer A，确认相机矩阵角落写入和背景色；再禁用 Buffer B 景深，确认 Image 前景象命中；最后恢复 DOF 检查是否因深度/CoC 把画面冲黑。
