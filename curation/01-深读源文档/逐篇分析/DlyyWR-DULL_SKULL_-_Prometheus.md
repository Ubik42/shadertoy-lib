# DULL SKULL - Prometheus

```yaml
id: DlyyWR
name: DULL SKULL - Prometheus
author: Katur
source_url: https://www.shadertoy.com/view/DlyyWR
local_folder: assets/love-top-1000/000180-DlyyWR-DULL_SKULL_-_Prometheus
render_sample: artifacts/render-samples/DlyyWR-DULL_SKULL_-_Prometheus.png
deep_status: reviewed_code_preview_limited
```

## 简介

一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电影感材质。

## 视觉理解

历史本地截图几乎全白，左上只有一个很小的异常标记，和源码描述的骷髅/骨架场景不一致。该 shader 依赖 cubemap；当前索引层能识别 cubemap 输入，但旧截图仍不可用，因此按源码整理并需要重渲染验证。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f骨骼场(世界点) -> 距离估计:
    [1] 躯干点 = f时间摆动并镜像左右侧(世界点)
    脊柱 = f合并5个椭球椎骨(躯干点)
    锁骨与双臂 = f胶囊骨骼和时间旋转(躯干点)
    对 五根手指:
        [2] 指骨 = f沿局部轴迭代连接(手指点, 指节数2或3)
        手部 = f最小值(手部, 指骨)
    [3] 颅骨 = f椭球大形与平滑差集(头部点, 眼窝, 颞部, 鼻腔, 口腔)
    颧骨与上下颌 = f胶囊空心球与圆环组合(头部点)
    上牙, 下牙 = f极坐标重复28份椭球牙齿(头部点)
    返回 f最小值(脊柱, 锁骨与双臂, 手部, 颅骨, 颧骨与上下颌, 上牙, 下牙)
函数 f主图像(像素坐标) -> 输出颜色:
    相机位置 = f时间轨道相机(时间)
    相机射线 = f观察目标射线(像素坐标, 相机位置)
    行进距离 = 0
    [4] 最多循环 64 次:
        表面距离 = f骨骼场(相机位置 + 行进距离 * 相机射线)
        行进距离 += 表面距离
        如果 行进距离 > 12 或 f绝对值(表面距离) < 0.001: 结束循环
    如果 行进距离 < 12:
        命中点 = 相机位置 + 行进距离 * 相机射线
        [5] 法线 = f四面体法线(命中点, 4次场查询)
        环境遮蔽 = f八层法线方向采样(命中点)
        反射颜色 = f立方体贴图(f反射(相机射线, 法线))
        [6] 输出颜色 = 金色 * (32 * 镜面项 + 负X环境项) * 反射颜色 * 环境遮蔽
    否则: 输出颜色 = 黑色
    输出颜色 = f距离雾与伽马(输出颜色, 行进距离)
```

### 逻辑梳理

1. Common Pass 只提供 SDF 基元、平滑布尔、极坐标重复和相机工具，不写纹理；Image 是唯一绘制 Pass，并读取 `iChannel0` cubemap。
2. `map()` 先在各部件局部空间做镜像、平移和时间旋转，再用椭球、胶囊、圆角盒、空心球和截断圆环搭出骨架大形。
3. 手指以 2 或 3 个后续指节循环生成，牙齿用 28 份极坐标重复；眼窝、鼻腔和口腔主要由平滑差集从头骨大形中切出。
4. 主射线按场值整步推进，最多 64 轮，以 `abs(distance)<0.001` 或总距离超过 12 停止；平滑布尔、手调形变和非均匀椭球使它是距离估计而非严格 SDF。
5. 命中后用四次场查询重建法线、八次查询估计 AO，并沿反射方向采样 cubemap。
6. 当前编译分支 `SHADE==4` 只把金色、镜面、负 x 法线环境项、cubemap 反射与 AO 相乘，最后用行进距离压入黑雾并做伽马。

### 关键算法

**1. 局部坐标串联的骨骼姿态。** `map()` 不移动最终顶点，而是把查询点依次变换到脊柱、锁骨、上臂、前臂、手和头骨局部空间。`abs(x)` 复用左右骨骼，`RotSin(a,b,c)=Rot(sin(a)*b+c)` 给颈部、手臂和手掌加入低幅摆动。局部变换后再查询基元，能用同一世界射线直接得到动画几何；但多次扭曲会破坏严格距离性质。

**2. 递减长度的程序指骨。** `Finger()` 先生成第一节 `Bone()`，随后在通常非负的 Shadertoy 时间下循环 `iter` 次，每轮把端点沿 z 推进、缩短 `dist` 和半径，并围绕 yz 旋转查询点。四指各执行 3 轮，拇指 2 轮，加上每指初始骨段，共形成 19 次 `Bone()` 评估。它是固定链条的程序装配，不会根据碰撞或目标自动求解姿态。

**3. 大形并集与孔洞差集的头骨雕刻。** 头颅从椭球开始，以 `sMax(cut,d,k)` 做平滑交/差集切掉底部、前额、眼窝和颞部，再用胶囊、空心球与 capped torus 补颧弓、上下颌。牙齿先 `pModPolar(...,28)` 折叠到单个角扇区，只计算一个椭球再由距离场重复。`sMin/sMax` 的平滑半径让切口不呈机械硬边，也意味着返回值只是可 march 的距离估计。

**4. 整距 sphere tracing 与停止边界。** `March()` 最多调用 `map()` 64 次，每轮先执行 `h += d`，再检查 `h>12` 或 `abs(d)<0.001`。由于检查发生在累加之后，命中距离是已经走过当前估计值的位置；若距离估计局部高估，整距推进存在跨过薄骨片的风险。函数只返回累计距离，没有单独返回命中标记；若 64 轮耗尽时 `h` 仍小于 12，主函数也会把它当成命中，这是明确的假命中边界。通用流程参见[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。

**5. 四面体法线与 AO 成本。** `CalcNormal()` 通过运行 4 次循环而非写 4 个内联表达式，在四面体方向各查询一次 `map()`；`CalcAO()` 再沿法线查询 8 层。当前金色分支的有效命中路径因此最多是 `64+4+8=76` 次场查询。源码还无条件写出一次最多 32 步的 `CalcSoftshadow()` 调用来计算 `dif`，但 `dif` 在 `SHADE==4` 中未使用，正常优化器可删除；若编译器不做死代码消除，源码级上界是 108 次。

**6. 当前金色反射分支。** `SHADE==4` 的实际公式是 `gold * (32*spe+amb) * cubemap(reflect(rd,n)) * ao`。`spe` 是半程向量八次幂高光，`amb=clamp(-n.x,0,1)` 是方向性补光而非物理环境光。虽然源码计算了 Fresnel 和软阴影，它们不进入当前分支的最终颜色；把本例概括成“Fresnel 金属”会误读实际接线。

### 难点效果怎样形成

- 骷髅可读性来自“椭球头颅大形 + 平滑孔洞差集 + 颧骨/颌骨加法 + 极坐标牙齿”，不是单靠高光。删除眼窝、鼻腔和口腔差集后，四肢仍在，头部会退化成实心椭球，失去骷髅识别点。
- 活体般微动来自每个部件不同频率的 `RotSin`，而非全模型刚体旋转。把这些局部旋转固定后雕刻细节全部保留，只会失去颈、臂、手指和下颌之间的错相运动。
- 金色质感由反射 cubemap、镜面峰值、方向补光和 AO 相乘形成。去掉 cubemap 采样后轮廓与明暗仍存在，但表面会变成近乎纯色黄铜，历史白屏问题也应先用这种方式隔离资源路径。

## 其他信息

### 可复用技巧

- 复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。
- 手指、牙齿等重复细节适合写成小函数并配合 polar repetition。
- 四面体法线采样能减少复杂 `map` 的调用次数。
- 多风格 shader 可用 `SHADE` 宏保留材质实验路径，文档里记录当前启用分支。

### 局限

- 历史本地截图不可用，无法验证最终金色反射外观；当前需要重跑 cubemap 路径。
- `map` 几百行手工雕刻，参数与角色强绑定，复用需要先拆模块。
- 复杂 CSG 加动画会让 normal、AO 和 soft shadow 对小参数变化很敏感。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电影感材质。

学习要点：
- 复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。
- 手指、牙齿等重复细节适合写成小函数并配合 polar repetition。
- 四面体法线采样能减少复杂 map 的调用次数。
- 多风格 shader 可用 SHADE 宏保留材质实验路径，文档里记录当前启用分支。

练习方向：
- 第一阶段建立 primitive 词典。从 Common 中抽出 capsule、ellipsoid、rounded box、hollow sphere、capped torus、polar repetition 和 smooth boolean，做一页可独立调试的骨骼 primitive 参考。
- 第二阶段写骨架雕刻清单。脊柱、手臂、手指、颅骨、眼窝、鼻孔、上下颌和牙齿分别用这些 primitive 组合，不急着做完整材质。
- 第三阶段练面部软切割。用 smooth subtraction 和 hollow/capped 结构切出眼窝、鼻孔、口腔和牙齿间隙，重点观察软切割如何避免骷髅面部变成硬盒子。
- 第四阶段处理重复细节。用 polar repetition 或小函数生成牙齿、手指和脊椎节段，输出重复索引和局部坐标，避免每个细节手写一遍。
- 第五阶段加入微动画。给颈部、手臂、手指和下颌加入 `RotSin` 式微动画，观察 animated CSG 对法线、AO 和 soft shadow 的影响。
- 第六阶段排查材质分支。保留 `SHADE` 风格开关，至少输出 diffuse、normal debug 和 cubemap gold reflection 三版，用来排查预览白屏、cubemap 和 gamma/fog 问题。
- 第七阶段写授权边界。源码标注 CC BY-NC 4.0 且依赖 cubemap；学习重点是复杂 CSG 角色雕刻和材质排查，不把预览受限误判为源码不可用。

### 学习拆解与前端展示补充

- 增加 skeleton-sculpting part checklist。按脊柱、手臂、手指、颅骨、眼窝、鼻孔、上下颌、牙齿输出 primitive、smooth boolean、局部坐标和材质贡献。
- 做 SHADE-branch diagnostic panel。对比 diffuse、normal/debug、gold cubemap reflection、fog/gamma 后的输出，用于排查历史白屏预览。
- 建 animated-CSG debugger。显示 `RotSin` 驱动的颈部、手臂、手指、下颌微动画，以及动画前后法线、AO、soft shadow 的变化。
- 做 cubemap-material teardown。分层输出 cubemap 反射、gold material、specular、AO、Fresnel、fog 和预览受限时的资源/渲染链路检查项。
- 前端展示建议：提供 primitive dictionary, skull part toggles、SHADE branch switcher、cubemap status indicator、normal/AO/shadow debug、animation scrubber、preview-white-screen troubleshooting 和“复杂 SDF 骷髅雕刻 + cubemap 金色材质非预览白屏失败”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧预览受限和 volumetric/fog/scattering 主题；实际输入是 cubemap，静态能力为 `complete`。
- Pass / 输入：Common + Image。Image 的 `iChannel0` 是 cubemap，用于 `SHADE==4` 的 golden reflection；没有 video、sound、volume 或 mesh/model 资源。
- 源码确认：`map()` 用 capsule、ellipsoid、rounded box、hollow sphere、polar repetition 和 `sMin/sMax` 手工雕刻脊柱、手臂、手指、颅骨、眼窝、鼻孔、上下颌和牙齿；`RotSin()` 驱动颈部、手臂、手指和下颌微动画；`March()` 64 步；`CalcNormal/CalcAO/CalcSoftshadow` 是 iq 风格辅助。
- 预览判断：全白更像 cubemap 路径、gamma/fog 或 shader 初始化问题，不像 SDF 本体完全缺失。排查应先把 `SHADE` 临时切到 diffuse/normal 分支确认 geometry。
- 教学补充：重渲染时导出 `SHADE==0/1/4` 三个分支对比；知识库可拆“SDF skull sculpting checklist”“animated CSG character”“cubemap golden reflection material”。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC SDF character sculpting / animated CSG skeleton / cubemap golden reflection material。它是复杂角色雕刻案例，当前预览受 cubemap/渲染链路限制，不能按白屏判失败。

教学手册中建议按雕刻清单讲：Common 提供基础 primitive 和 smooth boolean，Image 的 `map` 用 ellipsoid、capsule、rounded box、hollow sphere、capped torus、polar repetition 逐段雕刻脊柱、手臂、手指、颅骨、眼窝、鼻孔、上下颌和牙齿；`RotSin` 给颈部、手臂、手指、下颌加微动画。渲染上应记录当前 `SHADE==4`，其核心是 cubemap 反射、gold material、specular、AO、Fresnel 和 fog。

质量边界：源码标注 CC BY-NC 4.0，非商业署名条件；依赖 cubemap 输入。旧截图全白时，排查顺序应先切 `SHADE==0/1` 确认几何与法线，再看 cubemap/gamma/fog；不要把“预览受限”写成“骷髅源码不可用”。
