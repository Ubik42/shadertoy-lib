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

## 简介

一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differentials 和多种光照项完成写实渲染。

## 视觉理解

本地截图几乎全黑，只在底部能看到渲染标签，不适合作为视觉成功样本。源码和 metadata 指向的是一组 procedural elephant：前景精细大象、背景/地形/植被、景深和重投影累积。此条按源码深读整理，并标记本地预览问题。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::粗代理筛选后的局部高精度距离查询
引用 公共逻辑::距离场几何与材质载荷同步合并
函数 f渲染背景层(像素):
    抖动当前像素并构造固定构图相机射线
    [1] 最多 110 步追踪地面、灌木、树和叶片；超过上下界或 100 距离停止
    对阴影/AO 查询额外并入两只简化大象
    另用最多 100 步追踪远山
    输出 背景颜色和最近深度

函数 f重投影背景(当前颜色, 当前深度):
    从上一帧 Buffer A 的前三个像素读取相机矩阵
    由当前命中点投影到上一帧屏幕
    [2] 排除状态像素后，以 0.13 当前帧权重混合历史颜色
    把当前相机矩阵写回前三个像素
    输出 稳定背景

函数 f景深背景(像素, 背景):
    [3] 遍历 11x11 邻域
    对每个样本计算 coc=max(0.001,0.005*abs(depth-7)/depth)
    如果偏移落在该样本 CoC 内: 以 1/coc² 累加
    输出 景深背景和中心深度

函数 f渲染前景大象(像素, 景深背景):
    读取景深背景颜色和深度上限
    构造主射线及 x/y 相邻射线微分
    [4] 先与相机定制的 Y 轴包围圆柱求交；不相交则返回背景
    从 max(4,圆柱近端) 开始，最多 128 步且不超过 min(背景深度,10)
    每步查询大象详细距离、材质编号和 matInfo
    命中后计算四点法线、32 步阴影、32 点 AO、ray differential 纹理和光照
    输出 前景覆盖后的最终画面

函数 f查询详细大象(世界点):
    [5] 始终计算大象的椭球、Bezier 鼻/牙、分段腿、耳壳与眼部
    如果进入小象包围球: 再计算小象详细场
    返回 最近距离、body/teeth/eye 编号和对应局部载荷
```

### 逻辑梳理

1. `Common` 只提供 smooth min/max、segment、ellipsoid、Bezier、三平面采样、hash、球面采样和相机基底；三张纹理分别被不同几何/材质路径采样。
2. `Buffer A` 自反馈渲染背景。主 `map` 包含地面、两组叶片、网格灌木和两棵远树；简化大象不直接成为主命中，只进入 `mapWithElephants`，供阴影和 AO 遮挡。
3. `Buffer A` 把相机矩阵写进 `(0..2,0)`，每帧把当前世界命中点重投影后按 `mix(old,current,0.13)` 累积。
4. `Buffer B` 只读取 `Buffer A`，对背景做固定 `focus=7` 的 121 样本 gather；它不读取 Image，也不模糊前景详细大象。
5. `Image.iChannel3` 读取 `Buffer B` 作为背景与深度上限，再对同一固定相机追加大象细节；详细大象因此保持清晰，而背景已经景深化。
6. 前景追踪最多 128 步，阈值为 `distance < 0.0001*t`，起点至少为 4，最远为 `min(backgroundDepth,10)`；相机定制包围圆柱只给起点，不启用远端裁剪。
7. 命中后 `matInfo` 与材质编号驱动 body、teeth、eyeball 分支；最终加太阳盘、gamma、轻微红色偏置和暗角。

### 关键算法

**1. 背景层把昂贵角色降级为遮挡代理。** `raycast` 的 110 步只查询自然场景；`calcSoftShadow` 最多 24 步、`calcAO` 8 点才调用 `mapWithElephants`，并使用简化大小象。这样角色能在背景地面留下遮挡关系，却不会让背景主追踪承担完整解剖成本。

**2. 重投影是带状态像素的时间平均。** 前三 texel 保存 `ca` 三列及 `-dot(axis,ro)`，下一帧由世界点反投影取旧色；第一帧以当前色代替历史。它没有深度一致性检查，固定镜头小幅运动可稳定噪声，快速换镜则会拖影。

**3. Buffer B 是散射半径反向 gather。** 对 121 个邻域样本读取其深度并计算 CoC，只有当前偏移落入样本圆盘才累加，权重为 \(1/coc^2\)。删除此 Pass 后自然背景更锐利，前景大象几何不变；深度接近零时公式存在放大边界。

**4. 包围圆柱先拒绝昂贵前景。** `iCylinderY` 未命中立即返回；命中后把详细 march 起点推到圆柱近端，符合[粗代理筛选后的局部高精度距离查询](../公共逻辑/粗代理筛选后的局部高精度距离查询.md)。源码明确该圆柱只包前半身，依赖当前相机投影遮住背侧，换相机并不保守。

**5. 几何选择与局部载荷同步。** `mapElephant/mapSmallElephant` 返回 `(distance,material)`，并在鼻子、耳朵或牙齿候选获胜时同步更新 `matInfo`；小象代理内的结果也连同 `mi2` 整体替换。这对应[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)。若只更新距离，鼻纹、耳缘或牙齿渐变会落到错误部件。

### 难点效果怎样形成

- **解剖体块**：椭球建立头身，segment/Bezier 建腿、鼻和牙，薄耳壳与眼部负形切出识别特征。删鼻子或耳朵比删皮肤纹理更先破坏“大象”辨识。
- **尺度分层**：背景自然场、简化遮挡象、前景详细象分开求值。把详细象塞入 Buffer A 的所有阴影/AO 查询会显著放大成本。
- **皮肤与部件**：ray differentials 驱动三平面纹理，`matInfo` 调整鼻部与耳部，body/teeth/eye 使用不同反射参数。关闭纹理后轮廓仍成立，但皮肤厚重感消失。
- **林下光照**：软阴影、32 点 AO、解析椭球遮挡与叶片 dapples 共同制造斑驳光。删除 dapples 后材质仍写实，却失去林下环境线索。
- **摄影层**：背景先重投影再 11×11 景深，前景最后覆盖。若把前景也送进 Buffer B，大象轮廓会按深度一起散焦，改变原作的清晰主体构图。
## 其他信息

### 可复用技巧

- 复杂角色 SDF 可以按解剖部件拆成 ellipsoid、Bezier 管、segment limb 和 thin shell，再用 smooth boolean 统一。
- `matInfo` 在 distance 函数中顺手输出局部坐标，可用于鼻纹、耳朵渐变、牙齿渐变等材质。
- 前景高细节和背景简化体分 pass 渲染，能控制编译压力和局部质量。
- 在 buffer 角落写相机矩阵是 Shadertoy 中做重投影累积的实用技巧。

### 局限

- 本地 renderer 对这个受限多 pass/纹理/景深链路的预览不完整，当前截图不能反映原始作品。
- 源码授权限制很强，只适合作为教育阅读和链接引用，不能纳入训练素材或复用代码。
- 场景是按固定相机构图优化的，换视角会暴露简化 bounding 和层级拆分假设。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧本地预览受限、多 pass 反馈、Top 200 深读和受限源码风险；静态能力为 `complete`，但历史截图黑屏仍需要重跑。
- Pass / 输入：Common + Buffer A + Buffer B + Image。Image 的通道 0..2 读三张 texture、通道 3 读 Buffer B；Buffer A 的通道 0 self-feedback、通道 1..3 读三张 texture；Buffer B 的通道 0 读 Buffer A 做景深 gather。未发现 mesh/model 资源。
- 源码确认：Buffer A 用简化象、地形、树、远山和天空构成背景，并在左下角写相机矩阵做重投影累积；Image 用 `mapElephant` / `mapSmallElephant` 组合 ellipsoid、Bezier trunk/tusk、segment legs、耳朵薄壳和眼部 cut；Buffer B 以 `focus=7.0` 和 11x11 gather 计算景深。
- 复用边界：这条只作为教育阅读、链接引用和结构分析；知识库可以记录“复杂角色 SDF 拆层、重投影、DOF gather”这些架构经验，但不抽取原源码作为训练或可复用片段。
- 教学补充：重渲染时分别查看 Buffer A、Image、Buffer B，先确认 Buffer A 是否有背景/深度，再看 Image 前景象是否命中，最后看景深 pass 是否把画面冲黑。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与视觉质量审计，可作为“大型程序角色 SDF + 分层场景渲染 + temporal reprojection + DOF gather”的 capstone 案例进入教学手册；当前本地样张黑屏，前端应标记为运行链路受限，并优先展示缩略图与源码分析。
- 视觉定位：源站缩略图是写实大象亲子场景，主体应归入动物/程序角色，而不是地形。地面、灌木和远山是环境衬托，教学重点仍是 `mapElephant` / `mapSmallElephant` 的解剖式 SDF 建模。
- 技术定位：Image pass 负责高细节前景象，Buffer A 负责背景、简化象和重投影累积，Buffer B 负责 11x11 景深 gather；这是典型的复杂 Shadertoy 多 pass 生产结构。
- 复用边界：源码包含强限制声明和禁止训练用途提示，只能作为教育阅读、结构分析和链接引用。前端应保留 rights-risk 标记。
- 渲染排查：先单独显示 Buffer A，确认相机矩阵角落写入和背景色；再禁用 Buffer B 景深，确认 Image 前景象命中；最后恢复 DOF 检查是否因深度/CoC 把画面冲黑。
