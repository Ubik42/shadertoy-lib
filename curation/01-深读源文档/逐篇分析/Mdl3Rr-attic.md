# attic

```yaml
id: Mdl3Rr
name: attic
author: robertcupisz
source_url: https://www.shadertoy.com/view/Mdl3Rr
local_folder: assets/love-top-1000/000239-Mdl3Rr-attic
render_sample: artifacts/render-samples/Mdl3Rr-attic.png
deep_status: reviewed_visual_and_code
```

## 简介

一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。

## 视觉理解

截图是一个暗紫色阁楼/房间，顶部天窗射入强烈白光，椅子、墙体、灯和黑色框架形成高反差剪影。画面最显著的是天窗下的体积光柱和尘埃感。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::多频信号叠加

函数 f触手求交(射线):
    入口 = f盒求交(平移后的射线, 触手包围盒)
    如果未命中包围盒: 返回无穷远
    从 max(入口,0) 开始；局部距离=0；最后近表面距离=-1
    [1] 固定循环 24 次:
        场值 = f动画触手SDF(入口点 + 局部距离*方向)
        如果 场值 < 1e-5: 最后近表面距离 = 局部距离
        局部距离 += 场值
    如果记录过近表面距离则返回 入口+记录值，否则返回无穷远

函数 f场景最近距离(射线):
    最近距离=无穷远
    [2] 依次以 min 合并：f触手求交、飞船两球、三个杂物基元、带窗梁屋顶、怪物盒两盒、地板平面
    返回最近距离

函数 f尘埃粒子(点):
    [3] 三层 value-noise fBM 随时间向 y 漂移，取五次方阈值
    乘另一组亮度噪声并放大90倍后返回

函数 f有界体积光(相机射线, 光空间射线, 光方向, 表面距离, 像素):
    用光空间 AABB 求光柱入口和出口
    如果未命中光柱 或 表面距离<入口: 返回黑色
    积分长度=min(表面距离,出口)-入口；步向量=方向*积分长度/30
    点=入口世界点 + 方向*f噪声(像素)*0.1；累计光=0
    [4] 固定循环 30 次:
        可见性 = f场景最近距离(点,光方向) 为无穷远 ? 1 : 0
        权重 = 可见性 * exp(0.4*点.y)
        累计光 += 权重 + f尘埃粒子(点)*权重
        点 += 步向量
    返回 0.6 * 累计光 * 积分长度/30

函数 f表面子样本(像素, 相机, 相机基, 光参数):
    构造世界射线；表面距离=f场景最近距离(相机射线)
    如果未命中: 返回白色天窗
    命中点=相机+表面距离*方向
    [5] 若从命中点沿光方向无场景遮挡，直接光=0.9，否则为0
    直接光 += f有界体积光(...)
    返回分通道 smoothstep 调色结果

函数 f主图像(像素):
    由鼠标或时间构造绕场相机；固定构造天窗光方向
    [6] 以偏移 {-0.5,-0.25,0,0.25}^2 固定调用 f表面子样本 16 次并取平均
    输出平均RGB，Alpha=0
```

### 逻辑梳理

1. 这是无纹理通道、无 Buffer、无历史依赖的单 Image Pass；程序 value noise 同时服务体积首样本抖动和尘埃。
2. 默认 `BRUTE_FORCE_AA=1`，每像素固定渲染 4×4 个子样本；相机由鼠标 x 控制，未按鼠标时缓慢自动摆动。
3. 每个子样本先调用统一 `intersect()`，用解析盒、球、平面和屋顶逻辑竞争最近距离，触手是唯一 SDF 子物体。
4. 触手包围盒只负责拒绝未进入射线并给出起点；24 步 SDF 没有 break，也没有使用盒子的 far 根限制局部行进。
5. 命中表面后再发一条直接光阴影射线；随后把相机射线变换到光空间，与有限 AABB 光柱求交。
6. 光柱内固定 30 步，每步再调用完整场景求交得到二值可见性，同时采样高度权重和程序尘埃。
7. 16 个子样本平均后输出，场景没有法线/材质 ID 着色，室内形体主要依靠统一明暗剪影、体积光和最终通道调色识别。

### 关键算法

**1. 触手是包围盒门控后的固定预算 SDF。** `sdTentacle()` 组合圆锥、两个平面裁切和球端，并先做弯曲、波纹、whiplash 动画。包围盒命中后始终执行 24 次，靠 `t+=h` 推进；`h<1e-5` 时不停止而是持续覆盖 `hit`，所以最终返回最后一次近表面记录。函数声明了 `far` 却调用不带 far 输出的盒重载，SDF 行进也不检查出口，因此“只在局部盒内追踪”并非严格事实。

**2. 统一最近距离协议混合解析基元与 SDF。** 房间路径符合[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)：`HIT(x)` 仅执行 `hit=min(hit,x)`，候选来自触手、两球飞船、盒/球杂物、程序窗梁屋顶、双盒怪物箱和地板。它只返回距离，不同步材质、法线或对象 ID；所有直接受光表面因此使用同一灰白颜色。

**3. 尘埃使用三层 fBM 加独立亮度噪声。** 它匹配[多频信号叠加](../公共逻辑/多频信号叠加.md)的层叠骨架：权重 `0.5/0.25/0.125`，坐标经矩阵 `m` 与约 2 倍频率变换；第四层已注释。每次 `particles()` 调用 4 次 value noise，每次 value noise 展开 8 次标量 hash。`pow(fbm,5)` 与 smoothstep 只留下稀疏亮尘。

**4. 体积光是有界视线采样加逐点硬阴影。** 光空间盒只给 `[near,far]`，世界空间沿相机方向均匀走 30 步；每步完整调用 `intersect(pos,lightDir)`，无遮挡为1、有遮挡为0。`exp(0.4*p.y)` 没有钳到 `[0,1]`，在 y>0 时可大于1，所以名为 `transmittance` 但并非物理透射率；累计结果最后统一乘 `distance/30`，没有前到后吸收或提前结束。

**5. 每个命中子样本最多调用 32 次完整场景求交。** 分别是 1 次主射线、1 次直接光阴影和 30 次体积阴影；4×4 AA 后最多 512 次 `intersect()`。每次 `intersect()` 都会测试约 10 个解析候选，并可能触发触手 24 步。若每个子样本都进入光柱，体积部分另有 30 次 `particles()` 加 1 次首样本噪声，即全像素最多 1936 次 value noise、15488 次标量 hash。

**6. 4×4 AA 与体积步数联动降低单射线质量。** 开启 AA 时 `INSCATTER_STEPS=30`、抖动幅度 `0.1`；关闭 AA 的备选分支是单样本 50 步、幅度 `0.05`。当前子像素偏移为 `-0.5,-0.25,0,0.25`，均值相对像素中心偏 `-0.125`；最终 Alpha 明确写为0，不承载覆盖率。

### 难点效果怎样形成

- 解析房间先产生清楚的窗梁和家具剪影，局部触手只补充有机运动。删除触手求交后体积光和阁楼主体仍成立，只少一个局部动态遮挡物；把全场改为 SDF 则会无必要地放大每条阴影射线成本。
- 有限光空间 AABB 把积分限制成天窗下的光柱；删除盒裁剪并沿整条相机射线采样，会让整个房间出现均匀灰雾，积分长度和曝光也失去边界。
- 每个体积样本的硬阴影使梁柱遮挡延伸进空气。把 `intersect(pos,lightDir)` 替换为常量1后，尘埃与高度衰减仍在，但光柱会穿过屋顶和物体，失去清晰遮挡层次。
- 首样本程序噪声与16次子像素平均共同打散30层采样条带。删除噪声后静止画面会出现更规则的分层；只保留一个 AA 子样本则求交成本大降，但剪影和颗粒噪声明显变粗。

## 其他信息

### 可复用技巧

- 混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。
- 对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。
- 体积光可用“视线步进 + 每步 shadow ray”获得可信遮挡。
- 给体积采样起点加噪声可以减轻条带。

### 局限

- 源码标注 CC BY-SA 3.0，并说明包含 IQ、Simon Green 等片段。
- 画面为此镜头构图调参，换相机后很多硬编码位置需要重调。
- 触手部分在当前截图不显眼，后续可用交互相机单独复查。

### 二次复查记录

attic 是“解析 raycast 房间 + 局部 SDF 触手 + 体积光散射”的经典混合渲染样本。它的画面重点是天窗体积光和室内剪影，不是纯 SDF 全场景。教学时应放在 volumetric lighting / hybrid raycast，而不是普通 raymarch 物体。

场景求交由 `intersect` 汇总，绝大多数物件用解析交：box、sphere、floor、roof、monsterBox、ship。触手才进入局部 SDF：`tentacle` 先用 `box` 和包围盒求 near/far，若射线不进包围盒直接跳过；进入后只做 24 步 `sdTentacle`。`sdTentacle` 用 cone、plane clip、sphere tip 和 `animateTentacle` 的弯曲、ripples、whiplash 做出有机动作。这种“复杂子物体局部 raymarch”比全场 SDF 更划算。

体积光是核心技术。`inscatter` 先把视线变换到光源空间，用一个大 box 限定可见体积；如果视线命中场景前没有进入光体积就返回 0。否则沿视线分 `INSCATTER_STEPS` 采样，每一步调用 `intersect(pos, lightDir)` 判断到天窗方向是否被遮挡，再乘 `transmittance(pos)` 和 `particles(pos)` 累积光。起点加噪声减少 banding，AA 配置下减少步数但增大噪声幅度。

`surface` 先求主场景命中和直接光，再把 `inscatter` 加上去，并用 Sherlock 风格的 smoothstep 做色彩校正。这个 shader 很适合解释体积光的成本：每个像素不只是一次相机射线，还要每个体积步发一条 shadow ray，所以画面可信但开销高。源码 CC BY-SA 3.0，并声明包含 IQ、Simon Green 等片段，复用需要保留同协议与来源。

### 质量审计记录

审计结论：这篇应归入 hybrid raycast + local SDF + volumetric inscatter。它的视觉主体是天窗体积光与室内遮挡剪影，触手只是一个局部 SDF 子物体，不应把整篇误归成“触手 raymarcher”。

教学手册中建议拆成两条管线：`intersect` 用解析 box/sphere/roof/ship 处理房间和物件，`tentacle` 先做包围盒相交后只在局部区域 24 步追踪 `sdTentacle`；`inscatter` 在有界光体积内沿相机射线步进，每步调用 `intersect(pos, lightDir)` 发 shadow ray，再乘 `transmittance` 和 `particles` 累积尘埃光柱。这样能清楚说明可信体积光的成本来自“每个体积步再求遮挡”。

质量边界：源码为 CC BY-SA 3.0，并声明包含 IQ、Simon Green 等片段，复用需要保留同协议与来源。画面为单镜头强调参，换相机或改变房间结构时硬编码会明显暴露。

### 旧版教学材料（迁移保留）

#### 教学拆解建议

- 教学书中和 Storm 的密度积分对照：attic 是有界体积光，Storm 是云密度场。
- 可补“camera ray steps + shadow ray per step”的体积光流程图。
- 前端标签建议补 hybrid-raycast-sdf、volumetric-inscatter、cc-by-sa-reference。

#### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。

学习要点：
- 混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。
- 对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。
- 体积光可用“视线步进 + 每步 shadow ray”获得可信遮挡。
- 给体积采样起点加噪声可以减轻条带。
- `inscatter` 的成本来自每个体积步都要向光源方向再调用一次场景相交。
- 它的主角是天窗体积光与室内遮挡剪影，触手只是局部 SDF 子物体。

练习方向：
- 第一阶段写解析 raycast 房间。地板、墙、屋顶斜面、box、sphere、家具和飞船等物件都用统一 `intersect` 汇总，输出命中物体 id、深度、法线和材质色。先把室内剪影和天窗方向建立起来。
- 第二阶段加入局部 SDF 触手。触手先做包围盒 near/far 相交，射线不进盒子就跳过；进入后只在局部做固定步数 `sdTentacle` raymarch。对比全场 SDF 和局部 SDF 的步数成本，理解混合渲染为什么实用。
- 第三阶段先完成 surface。关闭体积光，只做直接光、阴影、材质、触手动画、暗部颜色和 Sherlock 风格调色，确认房间本身在无雾状态下也能读出遮挡和构图。
- 第四阶段实现有界 `inscatter`。把视线变换到光源空间，在光体积内沿相机 ray 步进；每一步朝天窗方向发 shadow ray，并输出 transmittance、particles、shadow mask 和单步贡献。这个阶段要看清体积光成本来自“每步再求遮挡”。
- 第五阶段处理采样质量。给体积采样起点加噪声，比较无噪声条带、加噪声颗粒、AA 下减少步数、不同 `INSCATTER_STEPS` 和不同 shadow ray 成本下的光柱质量。保留截图说明 banding/noise 的取舍。
- 第六阶段写授权和适用边界。把它定位为 hybrid raycast + local SDF + volumetric inscatter，不是全场 SDF 触手 demo；源码 CC BY-SA 3.0 且含多个来源片段，复用需要保留同协议与来源。
- 增加 hybrid intersection tree。把 floor、roof、box、ship、monsterBox、tentacle bbox、local SDF 分成解析求交与局部 raymarch 两组，显示每条 ray 的最近命中来源。
- 做触手局部追踪面板。包围盒 near/far、局部坐标、`sdTentacle` 步数、cone/sphere/plane clip、动画弯曲和跳过条件逐项显示。
- 建 `inscatter` 光柱 debugger。相机 ray 采样点、向天窗 shadow ray、transmittance、particles、shadow mask、单步贡献和累计体积光曲线同屏显示。
- 做采样质量矩阵。INSCATTER_STEPS、起点噪声、AA 模式、shadow ray 开关、banding/noise 和耗时估计并排比较。
- 前端展示建议：提供 hybrid-raycast/SDF callgraph、tentacle-bbox stepper、volumetric-inscatter path viewer、sampling-quality matrix、CC BY-SA provenance badge 和“阁楼体积光为主/触手为局部子物体”提示。
