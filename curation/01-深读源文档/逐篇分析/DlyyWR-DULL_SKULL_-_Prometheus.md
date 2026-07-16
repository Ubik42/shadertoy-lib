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

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒，驱动相机和骨骼局部摆动
    帧号：非负整数，仅用于四面体法线循环的常量化起点
    环境立方体贴图：RGB cubemap 采样器，通道0；以世界空间反射方向采样
输出
    最终颜色：RGBA，显示空间，A 固定为 1
核心数据
    骨骼距离：带符号距离估计，世界单位；含平滑布尔、椭球与局部变形，不保证严格保守
    观察射线、反射方向：单位方向，世界空间
    累计距离：沿观察射线的标量距离，世界单位；没有独立命中状态
    命中点：三维位置，世界空间
    表面法线：单位方向，世界空间，由四面体差分重建
    环境遮蔽、镜面项、方向补光：标量权重，当前金色分支消费
    当前颜色：RGB 颜色，由金色材质、cubemap、遮蔽、黑雾与伽马依次改写

Pass/模块依赖
    Common：声明距离阈值、64步/12单位边界、SDF 基元、平滑布尔、极坐标重复、旋转和相机射线函数；不写纹理
    Image：读取 Common 与当前帧 cubemap 通道0，执行骨骼追踪和 SHADE==4 着色，直接写最终颜色；无历史缓冲或反馈

顶层流程
    [1] 上身距离函数 = f在摆动镜像局部空间装配脊柱锁骨与双臂(世界点, 时间)
        五个椭球形成脊柱；左右侧镜像后以胶囊骨骼和局部旋转形成锁骨、上臂与前臂
    [2] 手部距离函数 = f沿局部轴生成递减指骨链(手部点, 时间)
        四指各从首段骨骼继续迭代3次，拇指继续迭代2次；长度与半径逐节递减
    [3] 骨骼查询函数 = f雕刻颅骨颌骨牙齿并合并全身(世界点, 时间, 上身距离函数, 手部距离函数)
        椭球头颅经平滑差集切出底部、额头、眼窝和颞部，再接入颧骨、上下颌与鼻骨
        上下牙各在极坐标中重复28份；最终与上身、手和手指取最近距离

    屏幕坐标 = (当前像素 - 0.5 * 屏幕尺寸) / 屏幕尺寸.y
    相机位置 = f建立时间摆动远景相机(时间)
    观察射线 = f生成看向原点的世界射线(屏幕坐标, 相机位置, 焦距=2)
    [4] 累计距离 = f按骨骼距离整步追踪(相机位置, 观察射线, 骨骼查询函数, 最多64步, 命中阈值=0.001, 远界=12)
        每轮先累加当前骨骼距离，再判断累计距离>12或abs(骨骼距离)<0.001
        若64步耗尽但累计距离仍小于12，后续仍会把结果当成命中

    当前颜色 = (0, 0, 0)
    如果 累计距离 < 12:
        命中点 = 相机位置 + 累计距离 * 观察射线
        [5] 表面法线 = f用四面体差分重建骨骼法线(命中点, 骨骼查询函数, 查询次数=4, 帧号)
        环境遮蔽 = f沿法线查询八层遮蔽(命中点, 表面法线)
        反射方向 = reflect(观察射线, 表面法线)
        环境反射颜色 = f采样环境立方体贴图(环境立方体贴图, 反射方向)
        镜面项 = f计算八次幂半程高光(观察射线, 表面法线)
        方向补光 = clamp(-表面法线.x, 0, 1)
        同时计算最多32步软阴影得到漫反射项，并计算菲涅尔项；SHADE==4 不消费二者
        [6] 当前颜色 = 金色 * (32 * 镜面项 + 方向补光) * 环境反射颜色 * 环境遮蔽

    雾权重 = clamp(0.086 * 累计距离, 0, 1)
    当前颜色 = mix(当前颜色, (0, 0, 0), 雾权重)
    最终颜色 = (pow(当前颜色, 0.4545), 1)
```

### 逻辑梳理

一句话心智模型：先在大量动画局部空间中拼出完整骨架并追踪表面，再用法线反射采样 cubemap，最后只按当前金色分支接入镜面、方向补光和 AO。

1. **接通 Common 与环境输入。** Common 向 Image 提供 SDF 基元、平滑布尔、极坐标重复、旋转和相机工具；Image 额外读取通道0 cubemap，并用当前像素、时间与帧号直接输出本帧颜色。没有历史缓冲，骨骼和相机运动每帧都由时间重新计算。
2. **在局部空间装配上身骨架。** 世界点先随时间移动到脊柱空间，五个椭球形成椎骨；左右侧经 `abs(x)` 镜像复用，再通过多级局部旋转查询锁骨、上臂和双骨前臂。该步骤产出上身距离估计，并把不同频率摆动写进几何而非屏幕坐标。
3. **程序化生成手指与头骨细节。** 每根手指从首段骨骼开始，四指继续迭代三段、拇指继续两段，长度和半径逐节递减；头颅则从椭球大形切出眼窝、颞部、鼻腔和口腔，再接入颧骨、上下颌与 28 份极坐标牙齿。各部分最终取最近值，产出全身骨骼距离估计供追踪查询。
4. **按经验距离整步寻找表面。** 时间摆动相机生成观察射线，`March()` 最多执行 64 次，每轮先累加场值，再以 `abs(d)<0.001` 或累计距离超过 12 停止。由于平滑布尔和局部变形破坏严格距离性质，薄骨片存在漏步风险；若预算耗尽但距离仍小于 12，源码还会产生假命中。
5. **从命中点重建反射数据。** 累计距离小于 12 时，命中点通过四次骨骼查询得到四面体法线，沿法线八次查询得到 AO，法线反射方向再采样通道0 cubemap。该步骤产出表面朝向、环境可见性和环境反射颜色，供当前材质分支合成。
6. **只按 SHADE==4 闭合金色材质。** 金色常量乘以“32倍八次幂镜面项加负 x 法线方向补光”，再乘 cubemap 反射与 AO；源码同时计算的软阴影漫反射和 Fresnel 在该分支没有消费者。最后按累计距离混入黑雾并做 0.4545 幂次伽马，形成金色骨架从黑背景中显现的最终 RGBA。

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
