# Wolfenstein 3D

```yaml
id: 4sfGWX
name: Wolfenstein 3D
author: reinder
source_url: https://www.shadertoy.com/view/4sfGWX
local_folder: assets/love-top-1000/000239-4sfGWX-Wolfenstein_3D
render_sample: artifacts/render-samples/4sfGWX-Wolfenstein_3D.png
deep_status: reviewed_visual_and_code
```

## 简介

一个纯程序贴图的 Wolfenstein 3D raycaster。它在 2D 网格里行进射线，命中墙、门或 sprite 后用手写图形函数实时生成低分辨率材质，复现经典 FPS 走廊、门板、木墙和旗帜效果。

## 视觉理解

截图是经典 Wolfenstein 3D 风格走廊：低分辨率蓝色门、木墙、灰地面和红旗贴图都由程序生成，视觉上非常接近早期 FPS 的 raycaster。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::规则网格DDA与体素边界遍历
引用 公共逻辑::网格遍历与单元内局部几何求交
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
输出
    最终颜色：RGBA，显示空间，alpha=1
核心数据
    相机位置：三维位置，世界空间
    相机前向：单位方向，世界空间；同时控制对象billboard朝向
    观察射线：单位方向，世界空间
    当前地图格：二维整数位置，世界XZ网格
    DDA边界参数：二维距离，分别到下一X/Z格线的射线参数
    候选格标识：布尔量，只表示格内可能有墙或对象
    局部命中：记录，包含射线参数、图元类型、局部二维坐标与RGB材质

函数 f查询程序地图候选(
    地图格：二维整数位置<世界XZ网格>
) -> 候选格标识

函数 f在候选格内求墙门或灯命中(
    射线起点：三维位置<世界空间>,
    观察射线：单位方向<世界空间>,
    地图格：二维整数位置<世界XZ网格>,
    进入面法线：单位方向<世界空间>
) -> 局部命中或未命中

关键子过程
    f查询程序地图候选:
        [1] 返回 f判断周期房间墙格(地图格) 或 f按格哈希判断稀疏对象(地图格)

    f在候选格内求墙门或灯命中:
        如果 当前格是门:
            门板交点 = f求观察射线与格内门线段交点(射线起点.xz, 观察射线.xz, 当前地图格)
            如果 交点有效且未被距离开门裁切: 返回 f生成程序门材质(门板交点)
            返回未命中
        如果 当前格是墙:
            墙面交点 = f求射线进入当前格边界的位置(射线起点, 观察射线, 当前地图格)
            墙面坐标 = f展开墙面切线与竖直坐标(墙面交点, 进入面法线)
            [2] 如果 0 <= 墙面交点.y <= 1: 材质颜色 = f生成64像素程序墙材质(墙面坐标, 当前地图格)
            否则: 材质颜色 = 背景颜色
            返回有效局部命中
        灯线段 = f按相机前向建立billboard线段(当前地图格, 相机前向)
        灯交点 = f求观察射线与灯线段交点(射线起点.xz, 观察射线.xz, 灯线段)
        如果 灯交点有效且程序灯图案覆盖该点: 返回灯材质命中
        返回未命中

    f投射二维房间网格:
        当前地图格 = floor(相机位置.xz)
        [3] DDA边界参数 = f求到下一X或Z格线的射线参数(相机位置.xz, 观察射线.xz, 当前地图格)
        命中 = 假；最终颜色 = 背景颜色
        最多循环17次:
            如果 命中: 继续
            [4] 跨越轴 = f选择较近XZ格线(DDA边界参数)
            推进DDA边界参数与当前地图格
            候选格标识 = f查询程序地图候选(当前地图格)
            如果 候选格标识:
                进入面法线 = f由跨越轴和射线符号得到格面法线(跨越轴, 观察射线)
                [5] 局部命中 = f在候选格内求墙门或灯命中(相机位置, 观察射线, 当前地图格, 进入面法线)
                如果 局部命中有效: 命中 = 真；最终颜色 = 局部命中.材质颜色
        返回最终颜色

顶层流程
    屏幕坐标 = f把像素转换为中心坐标(当前像素, 屏幕尺寸)
    [6] 相机位置, 相机前向 = f由房间折线路径建立摇摆相机(时间)
    观察射线 = f由相机标架生成世界射线(屏幕坐标, 相机前向)
    背景颜色 = 观察射线.y > 0 ? 深灰 : 浅灰
    最终颜色 = f投射二维房间网格(相机位置, 观察射线, 背景颜色)
    返回 (最终颜色, 1)
```

### 逻辑梳理

一句话心智模型：先沿二维房间网格找候选格，再在格内精确测试墙面、门板或朝向相机的灯，最后用程序像素图案直接着色。

1. **建立纯程序场景输入。** 单一Image Pass只消费像素、屏幕尺寸和时间，没有纹理、模型或反馈；路径函数给出相机位置和稍后一点。两点产出世界空间前向，既用于生成每像素射线，也写入全局状态供灯billboard朝向使用。
2. **把世界平面离散成房间格。** 相机XZ位置落到整数地图格，二维程序地图只回答当前格是否可能有周期墙或稀疏对象。输出是广相候选标识，不是连续距离；它让后续局部测试只发生在少量格子。
3. **维护到下一格线的参数。** 已有相机位置和射线XZ方向后，DDA记录到下一条X、Z格线的射线参数，每轮选择较小者并进入相邻格。输出按前后顺序排列的候选格；Y状态虽存在于源码向量中，但不参与地图查询。
4. **区分候选格和真实命中。** 新格被标为候选后，墙使用格边界入射点，门和灯则求射线与格内二维线段的交点。它产出具体图元与局部坐标；格被占用并不保证可见图元覆盖射线，因此局部失败时DDA继续前进。
5. **让开门与透明像素保留视线。** 门板交点还按相机距离裁掉局部横向区段，形成动态开口；灯只有程序图案覆盖交点时才接受。这个布尔结果交回遍历器，保证视线能穿过门洞和透明billboard，而不是被整个候选cell挡住。
6. **从命中坐标生成低分辨率材质。** 墙面切线坐标、门板坐标或灯坐标进入64像素程序绘制，矩形、圆、线段、倒角与哈希生成砖墙、木门、旗帜和灯，最后量化为32级RGB。若墙交点高度不在0..1，几何仍命中但保留背景底色，这是源码的可见边界。
7. **用固定格预算完成输出。** 遍历最多检查17个新格，首次局部命中后不再查询地图，但余下循环仍以`continue`空转；没有命中就保留按射线俯仰选择的灰色天空或地面。最终Image直接输出程序材质，主要成本取决于候选格内局部绘制次数。

### 关键算法

**1. 二维程序地图只回答“这个格是否值得做局部求交”。** `isWall(vos)` 用房间尺度 `ROOM_SIZE=10` 的周期边界和 `vos.y` 范围构造墙网；这里 `vos` 实际来自世界格 `pos.xz`，所以第二分量是世界 Z，不是竖直 Y。`isObject(vos)` 用 `hash(vos*10)>0.95` 稀疏放置对象，`map` 返回二者的逻辑或。它不是连续距离，也不提供“还能走多远”，因此不能用于 sphere tracing。

**2. 命中面局部坐标驱动无纹理材质。** 墙面坐标为 `mpos=(dot((-n.z,0,n.x),p),-p.y)`：第一维沿墙切线展开，第二维取竖直高度，再乘 64 进入整数像素图案。只有 `0<=p.y<=1` 才生成墙材质；范围外仍把该墙格记为命中，但保留天空/地面底色。`getMaterialColor` 只调用 `onRect/onCircle/onLine/addBevel/addKnob` 和哈希，没有任何 `texture()`；最后 `floor((col+抖动)*32)/32` 同时制造低色阶和棋盘抖动。墙或门材质一旦接受就只执行一次，但透明灯格的 `getObjectColor` 可能生成图案后返回失败，最坏会随候选格重复执行。

**3. DDA 状态保存到下一格边界的射线参数。** 这一骨架复用[规则网格 DDA 与体素边界遍历](../公共逻辑/规则网格DDA与体素边界遍历.md)的二维版本。初始化式 `dis=(floor(ro)-ro+0.5+0.5*sign(rd))/rd` 分别给出射线到正向或负向整数边界的参数距离。源码把状态放在 `vec3`，但判定只比较 X/Z；`mm=step(dis.xyz,dis.zyx)` 的 Y 分量恒为 1，随后增长的 `pos.y` 不参与 `map(pos.xz)`，是三维写法留下的无效通道。真正的空间遍历仍是 XZ 二维 DDA。

**4. 跨格只更新首先到达的 X 或 Z 轴。** `mm.x` 在 `dis.x<=dis.z` 时为 1，`mm.z` 在反向条件成立时为 1；非平局时二者只有一个有效。更新 `dis += mm*rs*ri` 等价于给获胜轴加一个格宽对应的参数增量，`pos += mm*rs` 进入相邻格。源码先跨边再调用 `map`，因此不查询相机所在起始格。边角完全平局时 X/Z 可同时跨越，可能跳过只与角点接触的邻格，这是经典 DDA 的边界约定而非连续碰撞。

**5. 格边界与格内可见物是两级测试。** 这部分接入[网格遍历与单元内局部几何求交](../公共逻辑/网格遍历与单元内局部几何求交.md)：DDA 先给候选格，墙、门与灯再决定局部命中。墙面距离取当前格近侧 X/Z 平面的较大进入参数；门和灯调用 `intersectSegment`，用二维叉积解 `ro+t*rd=a+u(b-a)`，要求 `t>=0` 且 `0<=u<=1`。门被开口裁掉或灯的透明像素未覆盖时返回 `false`，同一条射线继续访问后续格；因此“格被占用”不等于“局部图元已经命中”。墙柱填满格边界，而门板与 billboard 是格内线段，这正是本例区别于纯占据体素的接线差异。

**6. 固定路径同时控制镜头和 billboard。** `path` 每 3 秒跨一个房间，以八段夹紧正弦/余弦拼出直行和转弯；主函数用 `path(t+0.1)-path(t)` 求前向，再加入 `0.3*cos(0.75t)` 摇摆。这个方向写入全局 `rdcenter`，对象线段据此面向镜头。该全局副作用只在每像素的主函数先写后读，若把对象求交移到写入之前会得到未定义朝向。

调用预算方面，单像素只调用一次 `castRay`，循环固定上限 17；最坏会做 17 次 `map` 和 17 次候选局部测试，但一旦 `hit=true`，剩余轮次只 `continue`。源码没有最大距离判断，`castRay` 的布尔返回值又被主函数忽略，所以超过 17 格的墙与真正空场景都表现为保留背景色。

### 难点效果怎样形成

复古走廊不是一张现成贴图，而是“二维墙格 DDA + 门/精灵局部线段求交 + 64 像素程序图案 + 32 级量化”的四层组合。DDA 给出稳定的正交走廊和遮挡顺序；局部求交让门洞与 billboard 能在一个候选格里继续透射；程序图形制造可识别的砖、木、金属和旗帜；最后的量化与棋盘偏移才把平滑浮点颜色压回复古显示质感。

删除 `getMaterialColor` 中的装饰分支、只返回材质底色后，墙格、门洞、遮挡和相机运动全部保留，但旗帜、牢门、砖缝与木纹会消失，画面退化成纯色迷宫。反过来保留程序材质、把 DDA 替换为固定小步采样，会继续看到同类图案，却容易穿过薄门板、重复测试同一格并失去稳定的格边界法线，说明几何遍历和复古材质是两个独立层。

## 其他信息

### 可复用技巧

- 早期 raycaster 可用 2D 网格 DDA + 局部 uv 材质函数实现。
- 低分辨率纹理可以完全由 `onRect/onLine/onCircle` 等屏幕图形函数生成。
- sprite 物体可用 billboard 线段相交，不必建模。
- 最后做量化/抖动能强化 8-bit/早期 3D 风格。

### 局限

- 源码标注 CC BY-NC-SA 4.0。
- Wolfenstein 3D 属于 id Software 既有游戏 IP，公开复用画面元素需注意。
- 适合复古 raycaster 学习，不是现代 3D 场景管线。

### 教学拆解建议

- 教学书中和 Doom/raycasting、voxel traversal、2D map game shader 对照。
- 可补“DDA 网格穿越”小图，说明 dis/ri/rs/mm 的含义。
- 前端标签建议补 grid-raycaster、procedural-retro-textures、billboard-sprite、noncommercial-license。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿。难度 3，定位：核心样本。

学习说明：

一个纯程序贴图的 Wolfenstein 3D raycaster。它在 2D 网格里行进射线，命中墙、门或 sprite 后用手写图形函数实时生成低分辨率材质，复现经典 FPS 走廊、门板、木墙和旗帜效果。

学习要点：
- 这篇是 2.5D grid raycaster 和程序复古贴图的教学案例，不是 SDF 或 mesh rasterization。
- `castRay` 在 xz 平面做 DDA：`ri/rs/dis` 记录到下一个网格面的距离，`step` 选择跨轴。
- 命中墙、门或对象后，用局部命中坐标生成 uv，再交给程序材质函数绘制墙面/门板/旗帜。
- `getMaterialColor` 用 `onRect/onCircle/onLine/addBevel/addKnob` 直接画低分辨率贴图，不依赖外部 texture。
- `intersectSprite` 把 lamp 等对象作为 billboard 线段相交处理，符合早期 FPS 的 2.5D 管线。
- 32 级量化和棋盘抖动不是附属效果，它们强化了早期 3D/8-bit 风格。
- 视觉主题涉及 Wolfenstein 既有 IP，公开复用时应替换符号与美术主题。

练习方向：
- 第一阶段实现 2D grid raycaster。只用纯色墙面显示 DDA 命中距离、命中 cell、跨轴方向和法线，把 `ri/rs/dis/mm` 的中间值画成调试色。
- 第二阶段检查 DDA 穿格。用俯视小地图显示 ray 穿过的 cell 序列、跨 x/z 轴次数和最终命中格，确认网格穿越逻辑正确。
- 第三阶段加入局部 UV。命中墙、门或对象后生成局部 uv，先画 64x64 棋盘格，确认不同朝向墙面的 uv 不翻转错乱。
- 第四阶段程序绘制复古材质。画砖墙、门板、金属门框和旗帜的程序图形版本，不使用贴图采样，再加 bevel、线条、圆形和矩形组合。
- 第五阶段加入 billboard sprite。先画 lamp，再扩展到门、道具或敌人占位图，对比墙体 DDA 命中和 sprite 线段相交的命中顺序。
- 第六阶段加入复古显示链。加色阶量化、棋盘抖动、固定低分辨率采样和轻微雾化，对比现代平滑着色与早期 raycaster 外观。
- 第七阶段做原创主题替换。保留 grid raycaster、程序贴图、billboard 技术，替换为原创走廊、门和标识。
- 第八阶段写许可和 IP 边界。文档中保留 CC BY-NC-SA 和 Wolfenstein 视觉元素的既有 IP 风险说明。
- 第九阶段做鱼眼修正对照。用原始 ray distance 和投影面 corrected distance 分别渲染墙高，观察早期 raycaster 为什么需要按视线角修正投影距离。
- 第十阶段做门/动态格子。让一个门 cell 从关闭到打开，检查 DDA、局部 UV 和 sprite 命中排序如何变化，作为 2.5D 关卡交互入门。
- 第十一阶段整理学习路线。把它和 Doom sector engine 分开：本例是格子 DDA raycaster，Doom 是 sector/portal 拓扑，两者都复古但数据结构完全不同。
- 增加 grid-raycaster DDA viewer。显示俯视地图、当前 cell、`ri/rs/dis/mm`、跨轴顺序、命中墙/门/sprite、hit distance 和鱼眼修正前后距离。
- 做 procedural texture atlas 面板。分别展示砖墙、蓝门、木墙、门框、旗帜、灯 sprite 的 `onRect/onLine/onCircle` 图形层和 64x64 量化 UV。
- 建 billboard sprite 调试。显示 sprite 线段、相机朝向、相交距离、局部 uv、遮挡排序和 lamp/door 等对象的命中优先级。
- 做复古显示链路。对比原始颜色、32 级量化、棋盘抖动、低分辨率采样、雾化和最终早期 FPS 风格。
- 前端展示建议：提供 top-down DDA stepper、wall-UV/material generator、billboard-intersection debugger、fisheye-correction compare、retro-display pipeline toggles、CC BY-NC-SA/IP-risk badge 和“2.5D grid raycaster 非 SDF/现代 3D 管线”提示。

### 二次复查记录

Wolfenstein 3D 是“2.5D grid raycaster + 程序贴图”的强教学条目。它不是 SDF，也不是三角网格 rasterization，而是早期 FPS 常用的二维网格穿越：相机在 xz 平面中移动，每个像素发一条射线，逐格寻找墙、门或 billboard sprite，再用命中面局部 uv 画出材质。

`castRay` 是 DDA 风格核心。它从 `floor(ro)` 得到当前 cell，`ri=1.0/rd` 与 `rs=sign(rd)` 算出到下一个 x/z 网格面的距离 `dis`；循环里用 `mm=step(dis.xyz, dis.zyx)` 选择先跨过的轴，推进 `pos`。一旦 `map(pos.xz)` 判断该格有墙或对象，就计算命中距离 `t` 和法线 `-mm*sign(rd)`，交给 `getColorForPosition` 生成颜色。

材质是第二个重点。`getMaterialColor` 没有纹理采样，而是把 uv 量化到 64x64 像素，用 `onRect/onCircle/onLine/addBevel/addKnob` 画砖墙、蓝门、木墙、门框、旗帜和牢门，再用 32 级量化/棋盘抖动强化复古 palette。`getObjectColor` 用同样方法画 lamp sprite；`intersectSprite` 把 sprite 当作面向相机的线段 billboard。

路径 `path(time)` 按房间节奏移动，相机 look-at 取未来一点，`rdcenter` 还加入轻微 roll。教学手册应把它作为“现代 shader 复刻早期渲染管线”的案例：核心不是美术复杂度，而是 DDA、局部 uv、程序贴图和 billboard 的组合。源码 CC BY-NC-SA 4.0，且 Wolfenstein 视觉元素涉及既有 IP，公开复用需要特别注意。

### 质量审计记录

审计结论：这篇应作为 2.5D grid raycaster / procedural retro texture 的教学案例。它复刻的是早期 FPS 的二维网格射线穿越和局部 UV 贴图思路，不是 SDF、mesh rasterization 或现代 deferred 管线。

教学手册中建议把 `castRay` 单独图解：从 `floor(ro)` 找当前格，`ri/rs/dis` 记录到下一个网格面的距离，循环中用 `step(dis.xyz, dis.zyx)` 选择跨轴，命中 `isWall/isDoor/isObject` 后用局部命中坐标生成材质。`getMaterialColor` 的 `onRect/onCircle/onLine/addBevel` 展示了如何不用贴图画出蓝门、木墙、旗帜、门框和低色阶抖动；`intersectSprite` 则处理 lamp/door 这类 billboard。

质量边界：源码为 CC BY-NC-SA 4.0，且 Wolfenstein 3D 视觉元素涉及 id Software 既有 IP。知识库可以讲 raycaster 和程序贴图结构，公开复用时应替换主题和美术符号。
