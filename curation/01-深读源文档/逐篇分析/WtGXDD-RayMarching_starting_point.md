# RayMarching starting point

```yaml
id: WtGXDD
name: RayMarching starting point
author: BigWIngs
source_url: https://www.shadertoy.com/view/WtGXDD
local_folder: assets/love-top-1000/000131-WtGXDD-RayMarching_starting_point
thumbnail: assets/love-top-1000/000131-WtGXDD-RayMarching_starting_point/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_raymarch_template_mit
```

## 简介

一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。

## 视觉理解

画面是黑底上一个简单白色立方体，鼠标可绕物体旋转观察。它的视觉很朴素，重点是作为 raymarching 入门模板。

原始标签包括：raymarching, template, artofcode。原始描述直接说明它是 raymarching shader 的起始模板。源码内写明 MIT License。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f盒距离(世界点, 半尺寸):
    轴向超出量 = f绝对值(世界点) - 半尺寸
    [1] 返回 f长度(f最大值(轴向超出量, 0)) + f最小值(f最大分量(轴向超出量), 0)

函数 f追踪盒面(射线起点, 射线方向):
    行进距离 = 0
    [2] 对 步号 = 0..99:
        表面距离 = f盒距离(射线起点 + 射线方向 * 行进距离, (1, 1, 1))
        行进距离 += 表面距离
        如果 行进距离 > 100 或 f绝对值(表面距离) < 0.001: 中止循环
    返回 行进距离

函数 f估算法线(命中点):
    中心距离 = f盒距离(命中点, (1, 1, 1))
    [3] 梯度 = 中心距离 - (f盒距离(命中点-(0.001,0,0)), f盒距离(命中点-(0,0.001,0)), f盒距离(命中点-(0,0,0.001)))
    返回 f归一化(梯度)

函数 f生成观察射线(屏幕坐标, 相机起点, 观察点, 焦距):
    前方向 = f归一化(观察点 - 相机起点)
    右方向 = f归一化(f叉积((0,1,0), 前方向))
    上方向 = f叉积(前方向, 右方向)
    返回 f归一化(前方向 * 焦距 + 屏幕坐标.x * 右方向 + 屏幕坐标.y * 上方向)

函数 f主图像(像素坐标):
    屏幕坐标 = (像素坐标 - 0.5 * 分辨率) / 分辨率.y
    [4] 相机起点 = f按鼠标旋转((0,3,-3), 俯仰角, 方位角)
    射线方向 = f生成观察射线(屏幕坐标, 相机起点, (0,0,0), 1)
    命中距离 = f追踪盒面(相机起点, 射线方向)
    [5] 如果 命中距离 < 100: 命中点 = 相机起点 + 射线方向 * 命中距离; 颜色 = 0.5 * f点积(f估算法线(命中点), f归一化((1,2,3))) + 0.5
    否则: 颜色 = 0
    输出颜色 = f幂(颜色, 0.4545)
```

### 逻辑梳理

1. 单 Image Pass 把像素坐标归一化到以屏幕中心为原点、以画面高度为单位的相机窗口；没有纹理输入、反馈或多 Pass 数据。
2. 鼠标横纵坐标分别旋转相机的水平和俯仰平面，相机始终通过 look-at 基向量朝向世界原点。
3. 场景距离函数只有中心位于原点、半尺寸为 1 的严格盒 SDF。
4. 每条射线最多推进 100 轮，距离小于 `0.001` 或累计光程超过 100 时停止。
5. 只有命中像素才额外调用四次盒距离估算法线，再与固定光方向做半兰伯特点积。
6. 灰度结果经过 `pow(color,0.4545)` 近似伽马校正，形成黑底上的可旋转明暗立方体。

### 关键算法

**1. 盒体内外统一的严格 SDF。** `q=abs(p)-b` 把点折叠到第一卦限并减去半尺寸。`length(max(q,0))` 计算盒外到最近棱、角或面的欧氏距离，`min(max(q.x,max(q.y,q.z)),0)` 在盒内返回距最近面的负值。两项相加同时覆盖内外区域，比只取最大分量更适合安全 sphere tracing。

**2. 三个常量控制的最小步进器。** `RayMarch()` 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)：`MAX_STEPS=100` 是查询预算，`MAX_DIST=100` 是光程范围，`SURF_DIST=0.001` 是表面阈值。每轮固定调用一次 `GetDist()`，先执行 `dO += dS`，再检查超程或 `abs(dS)<SURF_DIST`；所以主追踪最多 100 次场景查询，且超程返回值可能略大于 100。

**3. 一次中心值加三次反向偏移的差分法线。** `GetNormal()` 使用 `d(p)-d(p-e_axis)` 近似三个偏导，一次命中固定调用 4 次 `GetDist()`。它比六点中心差分便宜，但误差具有单侧方向偏置；在轴对齐盒子的平面上足够稳定，在小尺度弯曲或高频位移表面上会更容易显出偏差。连同主追踪，命中像素的场景查询上限是 104 次。

**4. 鼠标轨道相机与 look-at 射线。** 初始相机 `(0,3,-3)` 先在 `yz`、`xz` 平面旋转；`GetRayDir()` 再由观察方向、世界上方向叉积得到右和上基。鼠标只改变相机位置，观察点始终为原点，因此旋转时盒体持续位于视野中心。

**5. 半兰伯特灰度而非完整光照。** `dot(n,light)*0.5+0.5` 把标准点积的 `[-1,1]` 映射到 `[0,1]`，背光面也保留灰度，不计算投影阴影、AO 或镜面。源码还计算了 `reflect(rd,n)` 并存进 `r`，但后续没有读取，它对当前画面和调用成本都没有贡献。

### 难点效果怎样形成

这篇比红球最小例多出的立体感只来自“差分法线 + 半兰伯特灰度”；几何轮廓仍完全由盒 SDF 和 sphere tracing 决定。鼠标轨道相机让同一套法线在不同视角下可检查，伽马校正则抬高暗部，但它们都没有增加新几何。

删除 `GetNormal()` 并给所有命中像素输出常量白色后，盒子的外轮廓和鼠标旋转仍存在，但正面、侧面之间的明暗分界消失，画面退化为平面剪影。删除未使用的 `reflect()` 变量则任何像素都不会变化。把严格盒 SDF 替换成只返回 `max(q.x,max(q.y,q.z))` 的近似式，轴对齐面仍大致正确，棱角外部的步长和法线质量会变差。

## 其他信息

### 可复用技巧

- 保持 `GetDist()` 独立，后续替换几何时不用动 march 和 shading。
- `MAX_STEPS / MAX_DIST / SURF_DIST` 是调试性能和质量的核心开关。
- 鼠标旋转相机可在模板阶段快速检查法线和 SDF 是否正确。
- 命中后再计算 normal，避免在空射线上浪费差分采样。

### 局限

- 只有单个 box，没有阴影、AO、材质、反射或复杂布尔操作。
- `GetNormal()` 采用偏简单的差分写法，复杂场景可能需要更稳定版本。
- 这是模板条目，知识库引用时应标为基础骨架而非完整视觉效果。

### 教学拆解建议

- 前端主题补充 `raymarch-template`, `mit`, `art-of-code`, `sdf-basics`。
- 与更复杂 SDF 条目建立“从模板到完整场景”的学习路径。
- 可在知识库中作为 AI 生成 raymarch shader 的基础上下文。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 1，定位：教程样本。

学习说明：

一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。

学习要点：
- 保持 GetDist() 独立，后续替换几何时不用动 march 和 shading。
- MAX_STEPS / MAX_DIST / SURF_DIST 是调试性能和质量的核心开关。
- 鼠标旋转相机可在模板阶段快速检查法线和 SDF 是否正确。
- 命中后再计算 normal，避免在空射线上浪费差分采样。

练习方向：
- 第一阶段保持函数边界。保留 `GetDist/RayMarch/GetNormal/GetRayDir/mainImage`，先把 box 替换成 sphere、torus、plane，确认几何替换不需要改 march 和 shading 主框架。
- 第二阶段调三项 march 常量。逐项改变 `MAX_STEPS`、`MAX_DIST`、`SURF_DIST`，记录预算、可见范围、命中精度、速度、边缘噪声和穿透问题。
- 第三阶段比较法线算法。把 `GetNormal` 改成中心差分和四面体差分版本，对比 box 边角、曲面、高频 SDF 上的稳定性和额外 `GetDist` 成本。
- 第四阶段加入最小扩展。按 union/subtraction、normal 可视化、object id、soft shadow、AO 的顺序递增，每一步只改一个模块，形成后续复杂 SDF 的骨架。
- 第五阶段保留相机检查。用鼠标旋转相机检查各个形体的法线、遮挡和 march 漏命中，为每个新增形体分配材质 id，避免模板很快变乱。
- 第六阶段做调试面板。给步数、命中距离、法线、材质 id、shadow 和 AO 分配快捷开关，让这个模板成为后续案例的排错基准。
- 第七阶段写学习定位。把它放在 SDF 学习路线第一页，强调它是 MIT 授权最小模板，不是完整作品；三项 march 常量要作为所有后续案例的基础词汇。
- 第八阶段做项目化分支。保留一个干净模板文件，再另开一个练习文件不断添加功能，避免入门模板被复杂作品污染。

### 二次复查记录

这个条目应作为 SDF/raymarch 教学书的第一页代码模板。它视觉朴素，但函数边界非常适合学习：`GetDist` 管几何，`RayMarch` 管步进，`GetNormal` 管法线，`GetRayDir` 管相机，`mainImage` 管组装和简单光照。对 AI 生成 shader 来说，这也是最稳定的基础上下文。

三组常量 `MAX_STEPS / MAX_DIST / SURF_DIST` 要作为调试旋钮讲清楚。`MAX_STEPS` 是预算，`MAX_DIST` 是可见范围，`SURF_DIST` 是命中精度。很多初学者一开始会把几何、步长、阴影混在一起调；这个模板的价值就是先把最小 raymarch 闭环拆干净。

它的 MIT 许可也让它适合作为本地示例和练习起点。手册里可以安排读者先把 box 换成 sphere，再加 ground plane、boolean union、normal 可视化、shadow 和 AO。每一步都不需要改相机和 march 框架，能建立正确的增量学习路径。

### 质量审计记录

审计结论：这是 MIT 授权的 SDF raymarch 入门骨架，应放在 geometry.raymarch-basics / minimal template 节点。它视觉朴素，但函数边界清晰，是后续 AI 生成和人工练习最可靠的基础上下文之一。

教学拆解应按最小闭环讲：`GetDist()` 只负责场景距离，当前是一个 box；`RayMarch()` 根据 `MAX_STEPS/MAX_DIST/SURF_DIST` 做 sphere tracing；`GetNormal()` 命中后才做差分；`GetRayDir()` 从相机、look-at 和焦距构造 ray；`mainImage()` 只负责相机旋转、命中判断和半兰伯特光照。这样读者可以逐步替换几何、加地面、加布尔、加阴影和 AO，而不破坏主框架。

质量边界：它不是完整作品，也没有复杂材质或阴影。手册中应把它放在 SDF 学习路线第一页，并明确三项 march 常量分别对应预算、距离范围和命中精度。
