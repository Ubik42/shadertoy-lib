# Random Subdivision Traversal

```yaml
id: W3VXWc
name: Random Subdivision Traversal
author: Shane
source_url: https://www.shadertoy.com/view/W3VXWc
local_folder: assets/love-top-1000/000149-W3VXWc-Random_Subdivision_Traversal
thumbnail: assets/love-top-1000/000149-W3VXWc-Random_Subdivision_Traversal/thumbnail.jpg
render_sample: artifacts/render-samples/W3VXWc-Random_Subdivision_Traversal.png
deep_status: reviewed_visual_and_code
```

## 简介

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

## 视觉理解

本地截图是一片带鱼眼透视的彩色立方体街区，橙色、粉色、紫色方块在曲面般的地表上密集排列，部分方块顶部有凹槽。远处有高亮天空和柔和雾化，材质表面有塑料/糖果质感，边缘透出类似次表面散射的暖色。

原始标签包括：raymarching、sss、random、scattering、subsurface、brdf、tessellation、subdivision、traversal。描述说明它是在随机细分方格上 traversal，然后叠加 BRDF 和 faux subsurface scattering。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::查询式递归格元与边界感知推进

函数 f细分格场景查询(世界点, 射线方向):
    交错大格编号, 格内点 = f映射到三单位宽交错格(世界点.xz)
    左边界, 右边界 = -格尺寸 / 2, 格尺寸 / 2
    [1] 重复 3 次:
        分割比例 = f正弦随机分割(大格编号, 子格编号, 层号, 时间)
        分割线 = f线性插值(左边界, 右边界, 分割比例)
        子格编号, 左边界, 右边界 = f保留格内点所在的二维象限(...)
    局部尺寸, 局部中心 = 右边界 - 左边界, (左边界 + 右边界) / 2
    高度 = 1.4 * f程序高度(大格编号 + 局部中心) + 0.1
    [2] 方块距离 = f圆角二维盒挤出(局部点, 局部尺寸, 高度)
    方块距离 = f加入圆顶并按随机位删除三个方向的孔洞(方块距离)
    地面距离 = 世界点.y + 1
    命中载荷 = (方块距离, 子格编号, 高度, 局部点, 局部尺寸)
    [3] 格边界距离 = f沿射线求当前细分格的最近出界参数(局部点, 局部尺寸, 射线方向)
    返回 (f最小值(方块距离, 地面距离), 格边界距离, 命中载荷)

函数 f边界约束步进(射线起点, 射线方向):
    行进距离 = 0
    最多循环 96 次:
        场距离, 格边界距离, 命中载荷 = f细分格场景查询(射线起点 + 行进距离 * 射线方向, 射线方向)
        如果 f绝对值(场距离) < 0.001 或 行进距离 > 15: 结束循环
        行进距离 += f最小值(场距离, 格边界距离)
    返回 (f最小值(行进距离, 15), 命中载荷)

函数 f主图像(输出颜色, 像素坐标):
    屏幕坐标 = f鱼眼校正((像素坐标 - 分辨率 / 2) / 分辨率.y)
    相机, 观察点 = f沿程序路径移动(时间)
    [4] 命中 = f边界约束步进(相机, f构造相机射线(屏幕坐标, 相机, 观察点))
    如果 命中.距离 < 15:
        法线 = f六次距离查询法线(命中点)
        光照数据 = f计算双软阴影各48步_遮蔽6点_次表面10点(命中点, 法线)
        [5] 表面颜色 = f共享微表面反射模型(命中.载荷, 法线, 光照数据, 粗糙度0.35)
    否则: 表面颜色 = f天空(射线方向)
    [6] 输出颜色 = f地平雾_太阳散射_反正切映射_伽马校正(表面颜色)
```

### 逻辑梳理

1. `Common` 只向 `Image` 提供 BRDF 函数，不产生纹理；`Image` 是唯一输出 Pass，没有输入通道和帧间反馈。
2. 世界点先落入宽度为 3 的交错 XZ 大格，随后每层同时沿 X、Z 各切一次，连续 3 层只保留包含当前点的子矩形。
3. 子矩形尺寸、中心和编号决定方块的局部坐标与程序高度，再由圆角挤出、圆顶修整和随机孔洞得到糖果块；地面作为第二个对象取最小距离。
4. 每次 `map()` 还计算射线到当前子格边界的参数，主追踪用距离场步长和边界步长中较小者推进，确保跨格后重新构造正确的随机细分。
5. 命中后保存的子格编号、高度、局部点和尺寸进入颜色分支；法线、两条软阴影、AO 和十点厚度近似则重新采样同一场景。
6. `Common` 中的 Schlick Fresnel、GGX 分布和 Smith 几何项塑造塑料高光，暖色子格色、背光、假 SSS 与软反射共同形成半透明糖果感。
7. 地平雾把远处混回天空，太阳方向散射、`atan` 色调映射和 2.2 伽马校正完成输出。

### 关键算法

**1. 只遍历当前分支的随机细分。** `map()` 不生成完整四叉树。它从 `left=-dim/2`、`right=dim/2` 开始，每轮用时间变化的二维正弦值确定 X、Z 分割线，再由 `step(0,q-split)` 选择当前点所在侧并更新边界。三轮后理论上形成 `2^(2*3)=64` 个叶格，但单次查询只访问一条三层路径，因此细分成本固定。`idd` 按层累加二进制式权重，后续既参与孔洞随机，也成为颜色载荷。

**2. 从叶格构造带孔挤出体。** 叶格中心把 XZ 坐标归零，`hf()` 用编号生成高度；`sBox()` 给出二维圆角盒，`opExtrusion()` 把它沿 Y 挤出。随后 `smax` 与球面项修圆顶部，并按 `hash33(idd)` 在 XY/XZ/YZ 三个方向做差集。平滑最大值和多重差集意味着结果应视为距离估计。命中载荷通过全局 `gVal/gP/gDim` 暂存，属于[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)所述的全局副作用做法；主追踪结束后立即复制这些值，避免后续法线和阴影查询覆盖它们。

**3. 格边界约束不是更大的加速步。** 本例采用[查询式递归格元与边界感知推进](../公共逻辑/查询式递归格元与边界感知推进.md)中的限制型协议。`gCD=min(abs((gDir.xz*dim-q)/gRd.xz))+.0001` 求当前射线离开叶格所需的射线参数，`trace()` 使用 `t += min(d,gCD)`。它的作用是把步长限制在当前格有效范围内：若直接使用当前格的 `d` 穿过边界，下一格可能有更近的不同几何。这个变体接续[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，最多 96 轮，以 `abs(d)<.001` 或 `t>15` 停止；接近轴平行时除法会产生很大值，另一轴通常决定出界距离。

**4. 命中后的完整查询预算。** 默认开启 `SOFT_RELECTIONS` 且 `SUB==0`。成功像素最坏包含主追踪 96 次、中心差分法线 6 次、直射与反射方向软阴影各 48 次、AO 6 次、SSS 10 次，共 214 次 `map()`。每个 `map()` 都执行 3 层细分；软阴影也使用 `min(d,gCD)` 并钳制到 `[.005,.25]`。SSS 只沿光方向取 10 个递增随机样本并平均 `clamp(map/d,0,1)`，不是随机游走或体积积分。

**5. 共享代码中的微表面 BRDF。** `Common` 的 `getSpec()` 使用 `D*G*F/(4*NdotV)`：`F` 是 Schlick Fresnel，`D=alpha/(pi*b^2)` 且 `alpha=rough^4`，`G` 是观察与光照两侧 Schlick 几何项乘积。`rough=.35` 让高光集中但不尖锐；`type=0` 保留介电漫反射，`f0=.16*fresRef^2` 在 `fresRef=.7` 时约为 0.0784。反射方向软阴影 `shR` 只是环境反射可见性的近似，并没有发射第二条反射求交射线。

**6. 颜色与远景收束。** 子格随机数驱动橙粉色余弦色板，地面单独压成深灰；直射漫反射、背光、SSS、天空环境项和 BRDF 高光先在线性空间相加。`smoothstep(.4,1,t/FAR)` 只在远距离混入天空，随后太阳方向八次幂形成亮斑，`atan(col*2)` 压缩亮部，再做 `1/2.2` 幂输出。

### 难点效果怎样形成

- **不规则街区 = 交错大格 + 三层二维随机切分 + 编号高度。** 删除三层切分、直接使用初始 3×3 格后，相机和材质仍工作，但所有方块会变成同尺寸规则街区，随机密度层次消失。
- **可靠穿格 = 当前叶格距离 + 射线到叶格边界距离。** 把 `t += min(d,gCD)` 替换为 `t += d` 后，格内方块公式仍存在，但射线可能用旧格的距离跨过边界并漏掉新格的小块或孔洞，边界闪烁和穿透风险上升。
- **糖果质感 = 暖色编号 + GGX 高光 + 假 SSS + 反射方向遮蔽。** 删除十点 `subsurface()` 后几何、颜色和镜面仍保留，但逆光边缘的暖透感消失；删除 `shR` 后仍有高光，却失去反射在遮挡区的软变化。
- **洞口细节 = 三方向随机差集 + 圆顶修整。** 关闭 `DISPLAY_HOLES` 后细分尺度和高度完全保留，方块会退化为完整圆角实体，画面复杂度明显下降但追踪更稳定。

## 其他信息

### 可复用技巧

- 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。
- 把 BRDF 函数放在 `common.glsl`，能让主图像 pass 更集中在几何 traversal。
- 顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 `sBox()` 差集即可。
- 假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。
- 与 `Cubic Dispersal` 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

### 局限

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 `DISPLAY_HOLES`、`SOFT_RELECTIONS`、`SUB` 的不同组合做截图对比。

### 教学拆解建议

- 提炼 `map()` 中随机 split traversal 的伪代码，写入 subdivision 知识页。
- 把 `fldXWS` 和本条建立成互相关联的学习路径。
- 检查 soft reflections 对性能和视觉的具体影响。
- 教学书中补充 `t += min(d, gCD)` 的意义：结合 SDF 距离与 cell 边界距离。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：PBR、BRDF、粗糙度与金属度、半透明、次表面散射与有机材质、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

学习要点：
- 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。
- 把 BRDF 函数放在 common.glsl，能让主图像 pass 更集中在几何 traversal。
- 顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 sBox() 差集即可。
- 假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。

练习方向：
- 第一阶段只做随机 split。先在一个 offset grid cell 中实现递归细分，只输出 cell id、局部尺寸 `gDim`、局部坐标 `gP`、分割方向和层级，确认空间层级真的被切出来。
- 第二阶段挤出几何。把每个细分 cell 挤出成圆角方块，再逐步加入高度差和顶部挖槽；这一阶段只用普通漫反射，避免材质掩盖 traversal 问题。
- 第三阶段记录 cell wall distance。显示 `gCD`、到当前 cell 边界的距离和真实 SDF 距离，帮助理解为什么随机 subdivision 可以把空间信息带进 raymarch。
- 第四阶段比较步进策略。在同一几何上对比普通 `t += d`、`t += min(d,gCD)` 和过度保守步进，记录 traversal-aware 步进如何减少穿越空街区的采样浪费以及何时会变慢。
- 第五阶段恢复材质层。逐项开启 Common 中的 GGX/Schlick/Smith、soft shadow、AO、soft reflection 和 fake SSS，看 PBR 近似如何把抽象细分块变成实体材料。
- 第六阶段拆来源贡献。只保留 fake SSS、只保留几何 traversal、只保留 soft reflection 三版对照，判断“糖果半透明感”来自材质层，街区尺度、重复节奏和挖槽来自空间细分层。
- 第七阶段写学习路径。把它和 `Cubic Dispersal` 成对学习：一个看细分造型，一个看 cell 边界辅助 traversal 和完整材质整合。

### 二次复查记录

Random Subdivision Traversal 应作为“程序细分结构 + traversal-aware raymarch”的高级案例。它不是在规则格子里简单放 box，而是在每个 offset grid cell 内做多轮随机 split，得到不同尺寸的 subdivision cell，再把这些 cell 挤出成 rounded box。真正的学习点是：raymarch 时不只看 SDF 距离，还利用 cell wall distance 加速穿越。

`map` 会维护 `left/right/dim/idd` 等局部细分状态，最终得到当前点所在 subdivision cell 的局部位置 `gP`、尺寸 `gDim` 和 cell id。`DISPLAY_HOLES` 下会在顶部或侧面挖槽。`trace` 中每步调用 `map` 后，不是直接 `t += d`，而是 `t += min(d, gCD)`；`gCD` 是到当前 cell 边界的距离。这能避免在空旷区域被局部小几何的保守距离拖慢。

材质部分也值得拆：Common 里放 GGX/Schlick/Smith 相关函数，Image 里叠加 soft shadow、AO、soft reflection 和假 subsurface scattering。SSS 不是物理体积积分，而是沿方向采样少量距离场，让糖果色方块边缘有半透明暖光。教学上可把它写成“空间细分算法 + 近似材质摄影”的组合，而不是只归为 SDF box。

### 质量审计记录

审计结论：这是随机细分结构与 traversal-aware raymarch 的高级案例，源码没有明确统一许可证。它应与 `Cubic Dispersal` 成对放在 subdivision 学习路径里，本篇更强调 cell 边界辅助步进和材质整合。

教学拆解应围绕 `map` 与 `trace`：`map` 在 offset grid cell 内多轮随机 split，得到当前 subdivision cell 的局部坐标、尺寸、id 和到 cell wall 的距离；`trace` 每步用 `t += min(d, gCD)` 结合 SDF 距离和 cell 边界距离。Common 中的 GGX/Schlick/Smith、软阴影、AO、soft reflection 和假 SSS 再把方块场景包装成糖果色材质。

质量边界：代码宏和开关多，假 SSS 不是物理体积散射；宏组合还缺截图对照。手册中应提炼随机 split 伪代码，并说明 `gCD` 对 traversal 的意义。
