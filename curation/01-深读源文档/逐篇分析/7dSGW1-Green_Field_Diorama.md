# Green Field Diorama

```yaml
id: 7dSGW1
name: Green Field Diorama
author: Gallo
source_url: https://www.shadertoy.com/view/7dSGW1
local_folder: assets/love-top-1000/000183-7dSGW1-Green_Field_Diorama
render_sample: artifacts/render-samples/7dSGW1-Green_Field_Diorama.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。

## 视觉理解

截图是一个低多边形/黏土质感的绿色地块 diorama：方形土块上有草地、圆冠树、石头和一小块蓝色水体，背景是干净的灰蓝色。材质柔和、边缘圆润，整体像玩具模型或 stylized clay render。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒，驱动相机与水面
    鼠标：交互状态，控制环绕相机
    当前帧 Buffer A：采样器，RGBA；RGB=线性主图，A=不透明命中距离或天空标记
    Buffer B 上一帧：采样器，RGBA；五块区域保存历史平滑的多LOD bloom图集
输出
    最终颜色：RGBA，显示空间
核心数据
    不透明场记录：记录；近似带符号距离与材质编号，覆盖地块、水下底面、草、树干、树冠和石头
    相机射线：记录；世界空间起点与单位方向
    不透明命中：记录；世界空间位置、行进距离与材质编号
    水面命中：瞬时记录；独立水场的世界空间位置、单位法线与0..1命中权重
    bloom图集：跨帧状态，Buffer B 读取上一帧并写回当前帧

Pass / 模块依赖
    Common：声明共享SDF、材质、主追踪、水体与光照函数，不产生纹理
    Buffer A：读取时间和鼠标；渲染当前帧不透明场及独立水面，输出主颜色与不透明深度
    Buffer B：读取当前帧 Buffer A 和自身上一帧；生成五级bloom图集并以0.2权重更新历史
    Image：读取当前帧 Buffer A 与 Buffer B；合成bloom并执行ACES显示变换

关键子过程
引用 公共逻辑::距离场几何与材质载荷同步合并
函数 f查询不透明小景场(世界点: 三维位置<世界空间>) -> 不透明场记录:
    当前记录 = f以圆角差集从土块挖出水坑(世界点, 地面材质)
    [1] 当前记录 = f按最小距离同步合并几何与材质(当前记录, 水下底面、草层、树干、树冠、石头)
    返回 当前记录

函数 f渲染不透明场并叠加水面(
    相机射线: 记录<世界空间>,
    时间: 标量<秒>
) -> (线性主颜色: RGB, 不透明深度: 距离):
    [2] 不透明命中 = f步进不透明小景场(相机射线, 起始距离=1, 最大距离=20, 最大步数=120, 相对阈值=0.0001)
    如果 不透明命中有效:
        表面法线 = f以四次场查询估计法线(不透明命中.位置)
        环境遮蔽 = f沿法线做五点场查询(不透明命中.位置)
        软阴影 = f沿主光最多步进22次(不透明命中.位置)
        线性主颜色 = f按材质编号着色(不透明命中, 表面法线, 环境遮蔽, 软阴影)
        不透明深度 = 不透明命中.行进距离
    否则:
        线性主颜色 = f计算天空颜色(相机射线.方向)
        不透明深度 = 无穷远
    [3] 线性主颜色 = f在不透明层前二次追踪并后混合水面(相机射线, 不透明深度, 线性主颜色, 时间, 最大步数=70)
    返回 线性主颜色, 不透明深度

顶层流程
    Buffer A:
        相机 = f建立随时间环绕并响应鼠标的相机(时间, 鼠标)
        相机射线 = f由像素和相机标架建立世界射线(当前像素, 屏幕尺寸, 相机)
        线性主颜色, 不透明深度 = f渲染不透明场并叠加水面(相机射线, 时间)
        当前帧 Buffer A = (线性主颜色, 不透明深度或天空标记)
    Buffer B:
        历史bloom = f读取上一帧BufferB同像素(Buffer B 上一帧)
        当前bloom图集 = 0
        对 LOD 2、3、4、5、6:
            [4] 当前bloom图集 += f在对应图集区块做6x6阈值卷积(当前帧 Buffer A, LOD, 阈值=1.01)
        当前帧 Buffer B = mix(历史bloom, 当前bloom图集, 0.2)
    Image:
        线性主颜色 = f读取当前帧BufferA颜色(当前像素)
        [5] bloom颜色 = f从当前帧BufferB五个图集区块采样并按LOD增权(当前像素)
        最终颜色 = (f执行ACES矩阵曲线与伽马(线性主颜色 + 0.3 * bloom颜色), 1)
```

### 逻辑梳理

一句话心智模型：先把土块、植物和石头渲染成带深度的黏土小景，再独立追踪水面覆盖其上，最后用跨帧bloom图集和ACES完成柔和玩具质感。

1. **理清多 Pass 数据流。** Common 只提供共享函数；Buffer A 生成当前主图与不透明深度，Buffer B 读取主图和自身上一帧生成历史平滑bloom，Image 再读取两者合成。只有 Buffer B 的bloom图集跨帧保存状态。
2. **用材质记录组装不透明小景。** `map` 从圆角土块与水坑差集开始，再让水下底面、草、树干、树冠和石头的距离与材质编号同步竞争。该记录给主追踪同时提供几何步长和命中后的着色分支。
3. **追踪并着色不透明层。** 环绕相机受时间和鼠标控制，中心射线最多步进120次，最大距离20。命中后以4次场查询求法线、5次求环境遮蔽、最多22次求软阴影，输出线性颜色与不透明深度；源码计算的相邻射线 `rdx/rdy` 没有被消费。
4. **在主层前单独寻找水面。** 已有不透明颜色和深度后，`applyWaterVolume` 最多对独立水场查询70次，并在命中水面、即将越过不透明层、超过20或预算耗尽时停止。它输出蓝色、Fresnel、阴影和高光的后混合结果，不是真正按厚度积分的体积透明。
5. **生成五级历史bloom。** Buffer B 对LOD 2到6各执行一次6x6阈值卷积，总计180次当前 Buffer A 读取，并把五级结果写进不同图集区块。当前结果只以0.2权重混入上一帧，因此静止亮区逐帧收敛，运动时会短暂拖尾。
6. **重组bloom图集。** Image 已有当前主图后，从 Buffer B 的五个区块各读取一次，并按更高LOD给予更大权重。该步骤输出单个bloom颜色，不再消费 Buffer A 的深度通道。
7. **映射成最终玩具画面。** 主颜色加上 `0.3*bloom` 后进入ACES输入矩阵、分式曲线、输出矩阵与gamma，最终alpha固定为1。圆润SDF、材质ID光照、独立水面和柔化亮边在这里闭合成绿色diorama。

### 关键算法

**1. 距离与材质编号同步获胜。** 复用[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)。`opMin(v,m)` 只有在候选距离更小时才把 `res` 整体替换为 `(v,m)`；地面、水下底面、草、木、叶和石头因此能在命中后稳定进入 `calcColor`。水下分支用 `underWater=max(res.x,waterCavity-0.03)` 与 `res.x+0.0001` 的偏置比较，故意让水坑底材质覆盖接近的土块表面；果实函数始终返回 `1e10`，是当前无贡献分支。

**2. 不透明主 marcher 及命中后成本。** `castRay` 从 1 开始，最多 120 轮调用 `map`；`abs(h.x)<0.0001*t` 立即返回，循环条件 `t<20` 是距离停止条件。命中判定在 `render` 又放宽为 `res.y<0.002`。之后法线固定 4 次 `map`、AO 固定 5 次、阴影最多 22 次，因此一个命中像素最坏是 `120+4+5+22=151` 次不透明场查询；水体阶段还会额外调用一次 `map(pos)` 估计邻近表面。

**3. 水体是二次表面查询，不是体积积分。** `applyWaterVolume` 从 `t=1` 最多推进 70 次 `mapWaterVolume`，以 `t+=h` 行进；命中阈值为 `abs(h)<0.0001*t`，另在即将越过不透明深度时退出。`hit` 只在首次近表面时置 1 并立即 break，`distInsideWater += h` 只累加近零命中值，真正按厚度消光的代码被注释掉。因此蓝色混合、中心距离、最近不透明表面、Fresnel 与高光是艺术化后层，不能称为前到后 alpha 体积合成。水面法线固定 4 次水场查询，水面阴影最多再做 22 次不透明场查询。

**4. 图集式多 LOD bloom 与帧反馈。** `makeBloom` 对每个 LOD 固定遍历 `i,j=-3..2`，即 36 次 `textureLod(iChannel1, ..., lod)`；五级合计 180 次 Buffer A 读取。只有任一 RGB 分量超过 `1.01` 的样本才以 `BLOOM_SIZE=0.5` 进入卷积。Buffer B 最后 `mix(previous, currentBloom, 0.2)`，意味着静止亮区约按指数响应收敛而非单帧完成；初始化或镜头运动时会留下短暂历史拖尾。

**5. 最终五块读取与 ACES。** Image 的 `getBloom` 从 Buffer B 图集的五个偏移各读取一次，分别乘 1、1.3、1.6、1.9、2.2，再整体乘 `BLOOM_RANGE=0.3`。主图只读取一次，然后相加后进入 ACES 输入矩阵、分式曲线、输出矩阵和 `1/2.2` gamma。Buffer A 的 alpha 是不透明命中距离，但 Buffer B 的历史混合和 Image 最终输出都只把它当普通附带通道，不再用于水体或景深。

### 难点效果怎样形成

玩具模型感由三组层次形成：圆角盒/差集和低复杂度树石保证剪影干净，材质 ID 配合 AO、软阴影、天空反照和手调色让部件像统一 clay 材质，独立水面高光与跨帧 bloom 再给湿润亮点和柔和亮边。水体后层不要求把透明材质塞进主 SDF，因而保留了水下不透明表面。

具体删层验证：删除 `applyWaterVolume` 后，土块、水坑凹槽、树、草、石头、主光照和 bloom 都仍存在，但坑中只显示 `MAT_UNDERWATER` 的黄褐底面，蓝色水面、高光和 Fresnel 全部消失。把 Buffer B 的历史混合替换为直接输出当前 bloom，亮区位置不变，但启动与运动时不再有 0.2 系数形成的时间平滑。

## 其他信息

### 可复用技巧

- 小型场景可以用材质 id 贯穿 `map -> shade`，避免每个物体单独渲染。
- Diorama 地块适合用 box 减去 ellipsoid 水坑，再用 rounded difference 做软边。
- 水体可独立于主 SDF marching，作为体积/透明层后混合。
- Bloom 单独放 Buffer B，Image pass 只负责合成和 tonemap，结构清晰。

### 局限

- 代码量较大，树、草、水和后期强耦合在同一 Common 文件里。
- stylized 材质依赖手调颜色，不是可复用 PBR 材质库。
- 自动截图只覆盖一个相机时刻，不能展示水面动画和鼠标视角控制。

### 当前代码阅读

三类 pass：Common 放 SDF、材质、raymarch 与水体逻辑；Buffer A 是主渲染；Buffer B 生成金字塔 bloom；Image pass 读取主图和 bloom 后做 ACES tonemap。

Common 中 `map` 用材质 id 组合地块、挖出的水坑、草层、树干、树叶、石头等。树干由 cone、ellipsoid root 和噪声位移构成；树叶用 polar repetition 生成三个圆冠；地块和水坑用 rounded boolean 操作。`mapWaterVolume` 单独描述可动画水体，`applyWaterVolume` 沿视线检查水体并混入蓝色吸收、高光和 fresnel。主 shading 由 `calcAO`、`calcSoftshadow`、`calcColor` 和 sky color 组成。

### 教学拆解建议

- 标签建议：multi-pass、SDF diorama、材质 ID、stylized clay、水体体积层、bloom、ACES。
- 手册中应画 pass graph：Common -> Buffer A 主渲染 -> Buffer B bloom -> Image tonemap。
- 可单独提炼“水体后混合”模式，与不透明 SDF boolean 区分。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。

学习要点：
- Common 是完整场景系统：`map` 用材质 ID 组织地块、水坑、草、树干、叶冠、石头，Buffer A 只负责相机和主渲染调用。
- Diorama 地块的玩具感来自 rounded boolean：盒体、挖出的水坑、草层和软边共同建立“可摆放模型”语义。
- 水体不是普通不透明 SDF，`mapWaterVolume/applyWaterVolume` 在主渲染后沿视线再次处理蓝色吸收、高光和 Fresnel。
- Stylized clay 材质依赖手调色、AO、软阴影、sky 混合和低复杂度形体，不需要追求 PBR。
- Buffer B 生成 bloom 金字塔，Image pass 合成主图、bloom 和 ACES tonemap，是小场景多 pass 后期的清晰范例。

练习方向：
- 第一阶段画出 Common、Buffer A、Buffer B、Image 的 pass graph，标明主图、bloom 金字塔、tonemap 和最终合成的数据流；先弄清小场景为什么要拆 pass。
- 第二阶段做一个 rounded box 地块，再用 ellipsoid/box difference 挖出水坑，比较硬边、软边和过度 smooth 的玩具模型读感。
- 第三阶段逐个添加草、树干、树冠、石头和水坑边缘，保持每次只新增一种 primitive。Diorama 的完整感来自少量对象的清晰语义，而不是无限堆细节。
- 第四阶段输出地块、草、树干、树冠、石头、水体的 material id、AO 和 shadow 调试色，确认 `map -> shade` 的语义贯穿，而不是每个物体单独手绘。
- 第五阶段先主渲染不透明场景，再用单独水体 pass 后混合吸收、Fresnel、蓝色体积感和水面高光；对比把水当普通不透明 SDF 的差异。
- 第六阶段关闭/开启 Buffer B bloom、ACES 和背景 sky 混合，记录 stylized 小场景里 bloom 对玩具感、柔和边缘和色彩统一的贡献。
- 第七阶段做三套色彩风格：黏土模型、低多边形游戏、湿润童话草地。保持几何不变，只调材质和后期，观察 stylized diorama 的风格可迁移性。
- 第八阶段教学中把它作为“SDF diorama + material id + 水体后混合 + bloom”组合案例；stylized clay 色彩是手调美术，不是 PBR 材质库。

### 学习拆解与前端展示补充

- 增加 diorama pass graph。显示 Common 场景系统、Buffer A 主渲染、Buffer B bloom 金字塔、Image 合成/ACES tonemap 的数据流。
- 做 material-id scene inspector。输出地块、水坑、草、树干、树冠、果实、石头、水体的 ID、距离、法线、AO、soft shadow 和最终 stylized 色彩。
- 建 water-post-volume panel。单独展示 `mapWaterVolume`、主 SDF 命中后水体再检测、蓝色吸收、Fresnel、高光和与普通 opaque 水面的对照。
- 做 rounded-diorama builder。逐步开关 rounded box 地块、ellipsoid 水坑差集、草层软边、树/石头 primitive 和玩具感色彩。
- 前端展示建议：提供 Common/BufferA/BufferB/Image graph、material-id debug tabs、water volume overlay、bloom/ACES toggles、rounded boolean controls、stylized palette presets、license-unknown badge 和“多 pass SDF diorama 小场景非单一 primitive”提示。

### 二次复查记录

这条应作为“多 pass stylized SDF 小场景”重点案例。Common 承担真正的场景系统：`map` 组合地块、水坑、草、树干、叶冠、果实、石头等材质 ID；`calcColor` 根据 ID 输出手调 clay/stylized 色彩；`render` 负责 raymarch、法线、AO、软阴影、Fresnel 和 sky 混合。Buffer A 只设置相机并调用 `render` 得到主图。

水体是单独链路，不是普通透明材质。`mapWaterVolume` 定义带动画扰动的水体距离，`applyWaterVolume` 在主 SDF 渲染后沿视线再次检查水体命中，并混入蓝色吸收、高光和 Fresnel；这让水坑作为透明体积层覆盖在地块里，而不是被合并成普通不透明 primitive。

后期结构也值得保留：Buffer B 对主图做 downsample/blur 生成 bloom 金字塔，Image pass 从主图和 bloom 读取，再做 ACES tonemap。教学上它可以展示一个 Shadertoy 小场景如何从 Common 场景定义、Buffer A 主渲染、Buffer B 后期、Image 合成拆成清晰 pass，而不是把所有东西塞进一个 fragment。

### 质量审计记录

审计结论：这篇应归入 multi-pass stylized SDF scene / material-id scene organization / water post-volume and bloom pipeline。它是完整小场景组织参考，不只是单个 SDF primitive 展示。

教学手册中建议按 pass graph 讲：Common 是场景系统，`map` 用材质 ID 组织地块、水坑、草、树干、叶冠、石头等；Buffer A 设置相机并调用 `render` 做 raymarch、法线、AO、软阴影、材质着色和 sky；Buffer B 做 pyramid bloom；Image 合成主图与 bloom 并 ACES tonemap。水体应单独成节：`mapWaterVolume/applyWaterVolume` 在主不透明渲染后沿视线再次检查水体，混入蓝色吸收、高光和 Fresnel，而不是把水并进普通 opaque SDF。

质量边界：源码未见明确许可证，Buffer B bloom 引用 Pyramid Bloom 示例。代码体量大且 Common 强耦合，不适合直接抽成通用库；它的价值在结构教学，尤其是材质 ID、后混合水体、bloom/tonemap 多 pass 分工。
