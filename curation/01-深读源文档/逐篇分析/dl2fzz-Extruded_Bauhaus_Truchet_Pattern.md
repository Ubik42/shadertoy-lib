# Extruded Bauhaus Truchet Pattern

```yaml
id: dl2fzz
name: Extruded Bauhaus Truchet Pattern
author: Shane
source_url: https://www.shadertoy.com/view/dl2fzz
local_folder: assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern
thumbnail: assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_truchet_brdf
```

## 简介

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

## 视觉理解

Extruded Bauhaus Truchet Pattern 是一个挤出的 Bauhaus/Truchet 拼贴材质场景。缩略图里是密集的橙、蓝、金、黑色几何瓷砖，有三角形、圆弧、圆孔和金属铆钉，表面有明显厚度、倒角、AO、金属/陶瓷反射和景深虚化。

原始标签包括：raymarch, truchet, brdf, cook, torrance, traversal, bdrf, bauhaus。

原始描述线索：作者说明这是带简化 Cook-Torrance diffuse/specular lighting 的 extruded Bauhaus Truchet pattern，用于产生硬陶瓷和金属 tile 的感觉。

`shader.json` 为 Buffer A 声明两张 Shadertoy 外部纹理，分别用于 tri-planar 表面纹理和划痕；当前本地归档没有落盘这两个媒体文件。Buffer A 还声明通道 0 指向自身，但 GLSL 从未采样该通道，实际没有帧间反馈；Image 只读取当帧 Buffer A 做 DOF 后处理。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f格内图案(平面点):
    [1] 格子编号, 局部点 = f滑动方格重复并随机旋转(平面点, 时间)
    按 格子哈希 选择 对角双三角 / 中央圆与方块 / 三段圆弧
    三个子形状距离, 三个子形状编号 = f构造所选二维距离与铆钉孔(局部点, 格子编号)
    返回 (局部点, 格子编号, 子形状距离, 子形状编号, 图案类型)

函数 f场景距离(世界点, 射线方向):
    背板距离 = -世界点.z
    图案 = f格内图案(世界点.xy)
    随机高度 = 0.25 * f三通道哈希(图案.格子编号) + 0.05
    [2] 瓷砖距离 = f最小值(f挤出并倒角(图案.子形状距离, 世界点.z, 随机高度))
    [3] 下一格距离 = f沿射线求方格边界距离(图案.局部点, 射线方向) + 0.0015
    返回 (f最小值(背板距离, 瓷砖距离), 最近对象编号, 下一格距离)

函数 f缓冲区A(像素坐标):
    射线起点, 射线方向 = f建立运动相机射线(像素坐标, 时间, 鼠标)
    行进距离 = f像素抖动初值(像素坐标, 时间)
    最多循环 96 次:
        距离估计, 对象编号, 下一格距离 = f场景距离(射线起点 + 射线方向 * 行进距离, 射线方向)
        如果 f绝对值(距离估计) < 0.001: 结束循环
        [4] 行进距离 += f最小值(0.9 * 距离估计, 下一格距离)
    命中点 = 射线起点 + 射线方向 * 行进距离
    法线 = f六点中心差分法线(命中点)
    阴影 = f最多32步格边界软阴影(命中点, 光位置, 法线)
    遮蔽 = f五层法线方向AO(命中点, 法线)
    [5] 材质 = f按子形状编号生成颜色金属度粗糙度与三平面纹理(命中点, 法线, 通道1, 通道2)
    [6] 线性颜色 = f简化GGX材质光照(材质, 法线, 光方向, 视线, 阴影, 遮蔽)
    输出缓冲 = (线性颜色, 行进距离)

函数 f图像输出(像素坐标):
    中心深度 = f读取缓冲A(像素坐标).a
    [7] 模糊量 = f钳制((f绝对值(中心深度 - 3.0) - 0.5) / 0.5, 0, 2)
    颜色 = f平均缓冲A的5乘5偏移采样(像素坐标, 模糊量, 固定800乘450尺度)
    返回 f伽马校正(颜色, 1 / 2.2)
```

### 逻辑梳理

1. Buffer A 生成几何、材质和线性光照，RGB 保存颜色，A 保存相机射线距离；Image 只读取该缓冲做景深与伽马。Buffer A 虽在 `shader.json` 声明通道 0 指向自身，但 GLSL 没有采样它，因此不存在反馈状态。
2. 每次场景查询把 XY 平面切成滑动方格，按格子哈希随机旋转并选择三角、圆形方块或三段圆弧，再用差集打出部分铆钉孔。
3. 三个子形状距离各自获得哈希高度，并沿 Z 方向挤出；背板平面与瓷砖取最近值，材质端再用同一格子和子形状编号重建属性。
4. 主射线最多 96 步，步长同时受当前距离估计和到下一方格边界的距离限制；命中后以 6 次场景查询求法线、32 步阴影和 5 层 AO。
5. 材质使用通道 1 的表面纹理与通道 2 的划痕纹理做三平面投影，格子哈希决定颜色、金属比例、粗糙度、边缘与孔洞表现。
6. 简化 GGX/Smith/Schlick BRDF 与经验环境光、阴影、AO、距离衰减合成线性颜色，并把行进距离写入 alpha。
7. Image 先读 1 次中心深度，再按深度决定采样间距并读取 25 次 RGB，形成失焦模糊，最后输出伽马校正后的瓷砖墙。

### 关键算法

**1. 方格语义与三类二维图案。** `tr()` 先让列按整数时间片交替上下滑动，再以格子哈希选择 90 度倍数旋转。`rnd2<0.3` 生成对角双三角，`rnd2<0.5` 生成中央圆与剩余方块，否则生成内四分之一圆、中间半圆带和外四分之一圆。距离数组 `d.xyz` 与 `id[0..2]` 让同格子里的子区域拥有独立高度和材质。铆钉孔使用 `max(d,-hole)`，对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)的差集符号逻辑。

**2. 二维距离挤出与经验倒角。** `opExtrusion()` 计算 `w=(d2D,abs(z)-height)+rounding`，再组合内外距离，把二维零等值线扩展成有厚度的三维体。每个子形状高度来自 `hm3(gIP)` 的三通道整数哈希；`bev=min(-d*6,0.2)*0.03` 又从挤出距离中减去一个靠近二维边界的偏移，增强顶面边缘反光。由于 `tr()` 内部已有非严格的 `max` 拼接、孔洞和倒角偏移，最终 `m()` 应视为距离估计而非严格 SDF。

**3. 到下一方格边界的方向距离。** `m()` 用局部格内点 `gP`、射线方向 `gRd` 和方向符号 `gDir=sign(ray)*0.5` 计算 `(gDir.xy*scale-gP)/gRd.xy`，取较小正值作为 `gCD`。它表示当前射线离开本方格还需前进多少，专门利用方格拓扑；对其他网格不能直接照搬。射线分量为零时会产生无穷候选，当前 `min` 逻辑依赖另一轴提供有限边界。

**4. 距离与格边界共同限制步长。** 主循环属于[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的变体，最多 96 轮，使用 `min(0.9*d,gCD)`；`0.9` 给近似距离留余量，`gCD` 防止一次跨过多个格子。阴影最多 32 轮，使用 `clamp(min(0.7*d,gCD),0.01,0.25)`，遇到负距离或到达光源即停。场景含无限背板，没有单独远平面分支。

**5. 命中后查询成本与三平面纹理。** 主追踪最多调用 96 次 `m()`，中心差分法线固定 6 次，阴影最多 32 次，AO 固定 5 次，共最多 139 次 `m()`；每次 `m()` 都调用一次 `tr()`，材质阶段还额外调用一次 `tr()`，所以最多 140 次格内图案评估。`tex3D()` 每次读取 YZ、ZX、XY 三个投影：通道 1 固定 3 次采样，瓷砖分支的通道 2 再增加 3 次。通道 2 只在当前材质路径用于划痕，注释掉的高度纹理路径不执行。两个媒体哈希只存在于 `shader.json`，本地目录和 `assets` 中没有对应文件，因此可核实采样协议与次数，不能从本地证据断言具体 texel 内容。

**6. ID 驱动的简化微表面材质。** 格子和子形状哈希先确定调色板，再以 `METAL_AMOUNT=0.35` 划分金属与介质。金属把底色作为 Fresnel `F0`、抑制漫反射并取较高粗糙度；介质使用标量反射率并保留漫反射。`D_GGX`、`G_Smith` 和 Schlick Fresnel 形成视觉近似 BRDF，但源码的镜面分母与最终组合并非完整标准 Cook-Torrance 能量模型，作者也明确把它定位为入门式实现。

**7. 深度驱动的固定核景深。** Buffer A 的 alpha 是射线行进距离。`DpthFld()` 实际计算 `abs(depth-2.5-0.5)-0.5`，所以零模糊区间约为深度 `[2.5,3.5]`，而非单一焦平面；区间外把模糊量钳制到 2。Image 每像素先读 1 次深度，再做 25 次颜色采样，共 26 次缓冲读取。偏移除数硬编码为 `800x450`，分辨率变化会改变实际模糊半径。

### 难点效果怎样形成

- 几何层次来自“二维子形状距离 + 独立哈希高度 + Z 向挤出 + 边缘倒角 + 随机孔洞”。删除 `opExtrusion()` 后，格子图案和 ID 仍可计算，但不再形成可受法线和光照影响的实体厚度。
- 陶瓷与金属差异由 ID 配色、三平面纹理、金属度/粗糙度和简化微表面光照共同形成。去掉通道 2 划痕纹理后，几何、配色和金属分类保留，粗糙度变化与细碎划痕感明显减弱。
- 景深完全是 Image Pass 对 Buffer A 深度的 25 点后处理，不改变 raymarch 几何。把 Image 改为单次读取 Buffer A 后，瓷砖、BRDF、阴影和 AO 都保留，前后景虚化消失。
- 源码接口有一个必须记录的边界：`tr(..., int oID)` 没有 `out/inout`，函数内赋值不会按标准 GLSL 回写调用者，而两个调用点又声明未初始化的 `oID` 后读取它。图案类型相关的第三子形状分支因此存在未定义行为；若移植，应先把参数改为 `out int oID`，再讨论三类图案的稳定结果。

## 其他信息

### 可复用技巧

- 先设计 2D SDF pattern，再用 `opExtrusion` 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。
- 对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。
- 每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。
- tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。
- Buffer A 把深度写到 alpha，Image pass 再做 DOF，是清晰的渲染/后处理分层。

### 局限

- Buffer A 非常大，教学时应按 `tr -> m -> raymarch -> material -> DOF` 分段读，不适合从头顺读。
- Cook-Torrance 实现是作者自称的简化版本，适合视觉参考，不应当当成严格 PBR 标准库。
- 依赖两张纹理；没有材质纹理时金属/陶瓷表面会失去细节。
- `gCD` cell boundary trick 与方格 Truchet 结构强绑定，迁移到其他拓扑需要重新推导。
- 源码体量较大，教学时应补几何层、材质层和重复结构示意图，方便区分 Truchet 构型与着色。

### 教学拆解建议

- 适合归入 patterns-geometry、lighting-materials、raymarching-sdf、postprocessing 和 texture-media 专题。
- 后续若做前端学习页，可给它画一张 `2D tile SDF -> extrusion -> BRDF -> DOF` 的流程图。
- 与 `tripney spears` 都是图案化/版画式重绘，但本篇是纯程序几何和材质，不依赖视频输入。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、PBR、BRDF、粗糙度与金属度、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

学习要点：
- 先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。
- 对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。
- 每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。
- tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。

练习方向：
- 第一阶段只做 2D 图案。写 `tr`：在 square cell 内生成三角形、中心圆形方块、三段圆弧三类 2D distance，并为每个子形状保留 ID。
- 第二阶段随机化 tile 布局。给 cell 加随机旋转、列滑动和局部子 ID，可视化每个 tile 的图案类型、方向和子形状编号，先确认 Bauhaus/Truchet 平面构图成立。
- 第三阶段挤出成 3D。用 `opExtrusion` 把 2D distance 挤出成带 bevel 的 tile，分别输出顶面、侧面、bevel 和孔洞 mask，确认图案真的变成可打光几何。
- 第四阶段让 ID 驱动材质。用子形状 ID 控制高度、颜色、metalness、roughness 和孔洞，比较统一材质与按 ID 分材质的可读性。
- 第五阶段加入 cell-aware traversal。在 raymarch 与 shadow ray 中加入到下一 cell boundary 的距离 `gCD`，比较普通步进和 cell-aware traversal 在密集网格中的采样成本。
- 第六阶段接完整材质与后处理。加入 tri-planar 纹理、简化 Cook-Torrance/GGX、划痕、铆钉孔和 Buffer A 深度 alpha，让 Image pass 做 DOF。
- 第七阶段画流程图。整理 `2D tile SDF -> extrusion -> material ID -> BRDF -> DOF`，说明它是图案到几何到材质的完整链，不只是 Truchet 公式。

### 学习拆解与前端展示补充

- 增加 `tr` 2D-pattern inspector。显示 square cell、随机旋转、列滑动、三角形/圆形方块/三段圆弧距离、子形状 ID 和局部 tile 类型。
- 做 extrusion pipeline panel。展示 2D distance、`opExtrusion` 顶面/侧面/bevel、随机高度 `hm3`、孔洞/铆钉和 z 向厚度。
- 建 cell-aware traversal debugger。输出 `gCD` 到下一 cell boundary 的距离、普通步进 vs `min(d*.9,gCD)`、shadow ray 中的边界步进和采样成本。
- 做 material-BRDF layer split。按 ID 展示 color、metalness、roughness、tri-planar texture、划痕、edge highlight、简化 GGX/Schlick BRDF 和 DOF alpha 深度。
- 前端展示建议：提供 `2D tile SDF -> extrusion -> material ID -> BRDF -> DOF` 流程图、tile-id debug、extrusion cross-section、cell-boundary traversal meter、triplanar texture tabs、DOF before/after、texture dependency badge 和“2D 图案挤出材质墙非单纯 Truchet/严格 PBR 标准库”提示。

### 二次复查记录

### 学习定位

这个 shader 应该放在“2D 图案挤出到 3D 材质 / Truchet 程序瓷砖”这一类。它不是单纯 Truchet pattern，也不是单纯 BRDF demo，而是完整展示了从平面图案生成、挤出几何、cell traversal、材质 ID、tri-planar 纹理、Cook-Torrance 近似到 DOF 后处理的整条链路。

### 源码确认

Buffer A 的 `tr` 是核心图案函数。它按 square cell 切分平面，让列随时间滑动，每个 cell 随机旋转，再用随机值选择三类图案：对角三角形、中心圆形方块、三段圆弧。`tr` 输出三个 2D distance 和对应 ID，后面用这些 ID 驱动高度、颜色和材质。

`m(p)` 调用 `tr` 得到 2D 距离后，用 `opExtrusion(d, p.z, h, sf)` 把图案挤出成 z 向 tile，并用 bevel 增强边缘反光。它还计算 `gCD`，也就是当前 ray 到下一个方格边界的距离；主 raymarch 用 `t += min(d*.9, gCD)`，shadow ray 也用类似逻辑，避免在大网格里盲目小步追踪。

### 材质与后处理

材质部分用 `tex3D` 做 tri-planar 纹理采样，再根据 tile ID 随机决定配色、金属或介质、roughness、划痕、边缘和铆钉孔。`BRDF` 里有 GGX 分布、Smith 几何项和 Schlick Fresnel，作者也明确这是视觉用简化实现。Buffer A 把线性颜色和深度写出，Image pass 的 `DpthFld` 读取 alpha 深度做景深，再 gamma 输出。

### 学习建议

这篇不适合从头顺读。建议按 `tr -> opExtrusion/m -> raymarch/gCD -> material ID -> BRDF -> DOF` 六段拆开。它尤其适合用流程图教学，因为每一层都把上一层的结果变成下一层的输入：2D distance 变几何，ID 变材质，深度变后处理。

### 质量审计记录

审计结论：这是 2D Bauhaus/Truchet SDF 图案挤出为 3D 材质墙，并接 tri-planar texture、BRDF 和 DOF 的完整案例，源码没有明确统一许可证且依赖两张纹理。它应放在 geometry.sdf-primitives-composition / 2D pattern extrusion 节点，并与 material.pbr-brdf 交叉引用。

教学拆解应严格分段：`tr` 在 square cell 内生成三类 Truchet/Bauhaus 2D distance 和子形状 ID；`m/opExtrusion` 把 2D 距离挤出成带 bevel 的 tile，并保留高度、材质、孔洞和边界信息；`gCD` 用到下一 cell boundary 的距离限制主 ray 和 shadow ray 步长；材质层用 ID 驱动颜色、metalness、roughness、划痕和铆钉孔；Image pass 读取 Buffer A 深度做 DOF。它是“图案 -> 几何 -> 材质 -> 后处理”的完整链。

质量边界：BRDF 是视觉简化，`gCD` 与方格拓扑强绑定，纹理缺失会削弱材质细节。手册中应画 `2D tile SDF -> extrusion -> material ID -> BRDF -> DOF` 流程图。
