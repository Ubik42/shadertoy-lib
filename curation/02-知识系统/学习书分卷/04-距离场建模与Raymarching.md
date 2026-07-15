# 4. 04 距离场建模与 Raymarching

[返回总目录](../Shader学习书.md)

从距离基元到可维护的程序三维场景，逐步掌握建模、追踪、可见度和加速。

## 4.1 SDF 基元与距离函数语义

理解有符号距离、基元公式、尺度和 Lipschitz 直觉。

### 要掌握的概念

- SDF 基元与距离函数语义
- 理解有符号距离、基元公式、尺度和 Lipschitz 直觉。

### 练习目标

- 在源码中定位“SDF 基元与距离函数语义”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 855 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | 2 | reference | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 | [doc](../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md) |
| 874 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 2 | tutorial | 这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。 | [doc](../../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 855 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | SDF 基元与距离函数语义 | 2 | reference | 100 | [doc](../../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md) |
| 874 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | SDF 基元与距离函数语义 | 2 | tutorial | 98 | [doc](../../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |

## 4.2 CSG、Smooth Blend 与距离布尔

组合 union、subtract、intersect、smooth min，并理解距离语义变化。

### 要掌握的概念

- CSG、Smooth Blend 与距离布尔
- 组合 union、subtract、intersect、smooth min，并理解距离语义变化。

### 练习目标

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 179 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | 3 | tutorial | 一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。 | [doc](../../01-深读源文档/逐篇分析/4tcGDr-Ray_Marching_Part_6.md) |
| 881 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 4 | core | 一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。 | [doc](../../01-深读源文档/逐篇分析/XlccWH-_SH18_Rabbit_Character.md) |
| 248 | DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | 5 | reference | 一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电影感材质。 | [doc](../../01-深读源文档/逐篇分析/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 304 | tardigrade / 多 pass 的程序化水熊虫模型 | 5 | reference | 一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。 | [doc](../../01-深读源文档/逐篇分析/ldcyW4-tardigrade.md) |
| 203 | DULL SKULL - Prologue / SDF 骷髅头解剖练习 | 4 | advanced | 一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。 | [doc](../../01-深读源文档/逐篇分析/4XsfDs-DULL_SKULL_-_Prologue.md) |
| 362 | Cosmic Marble / 透明 marble blob 的 raymarch 示例 | 4 | core | 一个透明 marble blob 的 raymarch 示例。外层 SDF 用噪声和 smooth union 生成柔软球体，命中后发出折射射线，在内部 SDF 小球上再次求交，并用 rim、AO、软阴影和暗角强化玻璃弹珠观感。 | [doc](../../01-深读源文档/逐篇分析/llSSWW-Cosmic_Marble.md) |
| 182 | [SH18] Woman / 固定视角的程序人体雕塑 shader | 5 | advanced | 一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。 | [doc](../../01-深读源文档/逐篇分析/4tdcWS-_SH18_Woman.md) |
| 434 | Puffy / SDF 河豚角色 shader | 5 | core | 一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。 | [doc](../../01-深读源文档/逐篇分析/ltdyDl-Puffy.md) |
| 423 | Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | 3 | core | 一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。 | [doc](../../01-深读源文档/逐篇分析/lt2fD3-Kirby_Jump.md) |
| 526 | Entangled Vines / Log-bisection 藤蔓穿行 shader | 4 | core | Log-bisection 藤蔓穿行 shader。它用三组重复圆柱 SDF 和 smooth min 生成交错藤蔓，再用 Nimitz 风格 log-bisection tracing 寻找命中点，结合 tri-planar 纹理 bump、软阴影、AO、暖色调色和假薄雾渲染出昏暗有机隧道。 | [doc](../../01-深读源文档/逐篇分析/MlBSDW-Entangled_Vines.md) |
| 24 | CineShader Lava / 简洁的 CineShader raymarch 模板 | 2 | core | 一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。 | [doc](../../01-深读源文档/逐篇分析/3sySRK-CineShader_Lava.md) |
| 747 | Crypt Roots / 程序根系洞穴 raymarch | 3 | core | Crypt Roots 是一个程序根系洞穴 raymarch。它先用 3D noise/fbm 扰动空间，再用多组 moda 角向重复生成管状根须，并通过 smooth min 把根、藤、岩质肋骨融成一体；渲染层使用 dithered stepping、随距离放宽的命中阈值、四面体法线和多方向冷暖光，形成粗糙地下通道。它的学习价值在于展示自然有机结构可以由… | [doc](../../01-深读源文档/逐篇分析/wdXSWn-Crypt_Roots.md) |
| 637 | Taste of Noise 7 / 有机噪声形态实验 | 4 | advanced | 一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。 | [doc](../../01-深读源文档/逐篇分析/NddSWs-Taste_of_Noise_7.md) |
| 500 | The road to Hell / 周期 tube/hole 布尔隧道 shader | 2 | case-study | 一个周期 tube/hole 布尔隧道 shader。它用 mod 在不同坐标平面上重复圆形距离场，生成 tunnel、hole、tube、bubble 等基础结构，再用 min/max/mix 和符号翻转做并集、交集和裁切；相机沿 z 前进并旋转，固定步数 march 后用近似法线和距离调色，形成 64k intro 风格的地狱道路。 在学习地图里，它是… | [doc](../../01-深读源文档/逐篇分析/Mds3Rn-The_road_to_Hell.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 179 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | CSG、Smooth Blend 与距离布尔 | 3 | tutorial | 94 | [doc](../../01-深读源文档/逐篇分析/4tcGDr-Ray_Marching_Part_6.md) |
| 881 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | CSG、Smooth Blend 与距离布尔 | 4 | core | 93 | [doc](../../01-深读源文档/逐篇分析/XlccWH-_SH18_Rabbit_Character.md) |
| 248 | DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | CSG、Smooth Blend 与距离布尔 | 5 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 304 | tardigrade / 多 pass 的程序化水熊虫模型 | CSG、Smooth Blend 与距离布尔 | 5 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/ldcyW4-tardigrade.md) |
| 203 | DULL SKULL - Prologue / SDF 骷髅头解剖练习 | CSG、Smooth Blend 与距离布尔 | 4 | advanced | 91 | [doc](../../01-深读源文档/逐篇分析/4XsfDs-DULL_SKULL_-_Prologue.md) |
| 362 | Cosmic Marble / 透明 marble blob 的 raymarch 示例 | CSG、Smooth Blend 与距离布尔 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/llSSWW-Cosmic_Marble.md) |
| 182 | [SH18] Woman / 固定视角的程序人体雕塑 shader | CSG、Smooth Blend 与距离布尔 | 5 | advanced | 91 | [doc](../../01-深读源文档/逐篇分析/4tdcWS-_SH18_Woman.md) |
| 434 | Puffy / SDF 河豚角色 shader | CSG、Smooth Blend 与距离布尔 | 5 | core | 91 | [doc](../../01-深读源文档/逐篇分析/ltdyDl-Puffy.md) |
| 423 | Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | CSG、Smooth Blend 与距离布尔 | 3 | core | 90 | [doc](../../01-深读源文档/逐篇分析/lt2fD3-Kirby_Jump.md) |
| 526 | Entangled Vines / Log-bisection 藤蔓穿行 shader | CSG、Smooth Blend 与距离布尔 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/MlBSDW-Entangled_Vines.md) |
| 24 | CineShader Lava / 简洁的 CineShader raymarch 模板 | CSG、Smooth Blend 与距离布尔 | 2 | core | 89 | [doc](../../01-深读源文档/逐篇分析/3sySRK-CineShader_Lava.md) |
| 747 | Crypt Roots / 程序根系洞穴 raymarch | CSG、Smooth Blend 与距离布尔 | 3 | core | 88 | [doc](../../01-深读源文档/逐篇分析/wdXSWn-Crypt_Roots.md) |
| 637 | Taste of Noise 7 / 有机噪声形态实验 | CSG、Smooth Blend 与距离布尔 | 4 | advanced | 86 | [doc](../../01-深读源文档/逐篇分析/NddSWs-Taste_of_Noise_7.md) |
| 500 | The road to Hell / 周期 tube/hole 布尔隧道 shader | CSG、Smooth Blend 与距离布尔 | 2 | case-study | 85 | [doc](../../01-深读源文档/逐篇分析/Mds3Rn-The_road_to_Hell.md) |

## 4.3 材质载荷、对象装配与复杂 Map 查询

让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

### 要掌握的概念

- 材质载荷、对象装配与复杂 Map 查询
- 让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。

### 练习目标

- 在源码中定位“材质载荷、对象装配与复杂 Map 查询”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 63 | Elephant / 复杂的 procedural SDF 象群场景 | 5 | capstone | 一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differentials 和多种光照项完成写实渲染。 | [doc](../../01-深读源文档/逐篇分析/4dKGWm-Elephant.md) |
| 786 | Non-Euclidean world / 以 face traversal 和 portal trans... | 5 | reference | Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”… | [doc](../../01-深读源文档/逐篇分析/WsXcWn-Non-Euclidean_world.md) |
| 723 | Wonderland / 单 pass SDF 童话 diorama | 5 | capstone | 一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质分支、soft shadow、AO、fresnel 和 glow 维持复杂画面。 | [doc](../../01-深读源文档/逐篇分析/W3fBR7-Wonderland.md) |
| 209 | Green Field Diorama / 多 pass 的 stylized SDF diorama | 5 | reference | 一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。 | [doc](../../01-深读源文档/逐篇分析/7dSGW1-Green_Field_Diorama.md) |
| 282 | On the salt lake / 单 pass SDF 人物步行动画 | 5 | reference | On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨骼点和基础形体搭出可读的人物动画。 | [doc](../../01-深读源文档/逐篇分析/fsXcR8-On_the_salt_lake.md) |
| 363 | [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader | 5 | reference | 一个把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader。它用椭球、球、胶囊和圆角盒组合机器人身体、头部面罩和远处残骸，用两套 raymarch 分别处理角色与地形，再通过暖雾、遮幅、闪烁和相机运动把场景统一成带叙事感的画面。适合学习 SDF 角色塑形、局部空间动画和 shader 镜头包装。 | [doc](../../01-深读源文档/逐篇分析/llsXRX-_SIG15_Eve_Arrives.md) |
| 558 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | 5 | reference | 一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。 | [doc](../../01-深读源文档/逐篇分析/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 610 | Mike / 高质量的 SDF 角色建模案例 | 5 | reference | 一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。 | [doc](../../01-深读源文档/逐篇分析/MsXGWr-Mike.md) |
| 515 | Venice / 夜间运河城市 SDF 场景 | 5 | reference | 一个夜间运河城市 SDF 场景。它以 z 轴重复建筑块、桥和路灯，用 hash 参数化每栋楼，再用平面反射水面把城市灯光和天空混到运河里。 | [doc](../../01-深读源文档/逐篇分析/MdXGW2-Venice.md) |
| 943 | Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | 5 | reference | Moebius Ants 是纯程序 SDF 场景，核心是把蚂蚁建模和莫比乌斯带坐标变换写进同一个 de 距离函数。它适合学习“复杂对象如何用小 SDF 原语组合”以及“如何用拓扑坐标变换把对象排布到循环曲面上”。 | [doc](../../01-深读源文档/逐篇分析/XssczX-Moebius_Ants.md) |
| 325 | Greek Temple / 程序希腊神庙场景 | 5 | capstone | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 | [doc](../../01-深读源文档/逐篇分析/ldScDh-Greek_Temple.md) |
| 466 | Meditation for dummies / SDF 人头角色建模 shader | 5 | reference | SDF 人头角色建模 shader。它用椭球、胶囊、圆角盒和平滑布尔组合出头骨、眼眶、鼻子、嘴、耳朵、颈部和衣服，再用材质 id、虹膜 fbm、双光源、AO、Fresnel 与近似 SSS 做出柔和皮肤观感。 | [doc](../../01-深读源文档/逐篇分析/Md3GR4-Meditation_for_dummies.md) |
| 743 | M-O (from Wall-E) / 无贴图 SDF 角色场景 | 5 | core | 一个无贴图 SDF 角色场景。它用圆角盒、球、圆柱和 taper 形状拼出 M-O 机器人，再通过地面程序纹理、墙灯 glow、阴影、AO 和一次反射完成 Pixar 风格的小场景。 | [doc](../../01-深读源文档/逐篇分析/WdVfRc-M-O_from_Wall-E_.md) |
| 970 | Tokyo / 雨夜东京街景 shader | 5 | capstone | 一个雨夜东京街景 shader。它用 SDF 生成街道、建筑、灯牌和汽车，用二次反射 marching 表现湿润地面反光，再结合窗光、车灯、雨线、雾和宽屏构图形成电影式城市夜雨镜头。 | [doc](../../01-深读源文档/逐篇分析/Xtf3zn-Tokyo.md) |
| 152 | Bender / 教育用途的 SDF 卡通角色建模示例 | 4 | core | 一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。 | [doc](../../01-深读源文档/逐篇分析/4slSWf-Bender.md) |
| 320 | Tribute - Journey! / Journey 风格的程序化沙漠场景 | 5 | capstone | 一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。 | [doc](../../01-深读源文档/逐篇分析/ldlcRf-Tribute_-_Journey_.md) |
| 661 | Red Crash - Procedural GFX / 程序化科幻坠毁场景 | 5 | capstone | 一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。 | [doc](../../01-深读源文档/逐篇分析/ssBGRG-Red_Crash_-_Procedural_GFX.md) |
| 736 | Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | 5 | advanced | 一个手工 SDF 建模的 Cybertruck 霓虹展示。车身由大量平面裁切和材质 ID 组成，轮胎与内饰单独建模，玻璃命中后再追踪车舱；音乐驱动的霓虹线段作为移动光源和反射源，在粉紫色地面与车身上制造赛博舞台效果。 | [doc](../../01-深读源文档/逐篇分析/wdGXzK-Wait.._what_CyberTruck_.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 63 | Elephant / 复杂的 procedural SDF 象群场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | capstone | 96 | [doc](../../01-深读源文档/逐篇分析/4dKGWm-Elephant.md) |
| 786 | Non-Euclidean world / 以 face traversal 和 portal trans... | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/WsXcWn-Non-Euclidean_world.md) |
| 723 | Wonderland / 单 pass SDF 童话 diorama | 材质载荷、对象装配与复杂 Map 查询 | 5 | capstone | 95 | [doc](../../01-深读源文档/逐篇分析/W3fBR7-Wonderland.md) |
| 209 | Green Field Diorama / 多 pass 的 stylized SDF diorama | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/7dSGW1-Green_Field_Diorama.md) |
| 282 | On the salt lake / 单 pass SDF 人物步行动画 | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/fsXcR8-On_the_salt_lake.md) |
| 363 | [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/llsXRX-_SIG15_Eve_Arrives.md) |
| 558 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 610 | Mike / 高质量的 SDF 角色建模案例 | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/MsXGWr-Mike.md) |
| 515 | Venice / 夜间运河城市 SDF 场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/MdXGW2-Venice.md) |
| 943 | Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/XssczX-Moebius_Ants.md) |
| 325 | Greek Temple / 程序希腊神庙场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | capstone | 92 | [doc](../../01-深读源文档/逐篇分析/ldScDh-Greek_Temple.md) |
| 466 | Meditation for dummies / SDF 人头角色建模 shader | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/Md3GR4-Meditation_for_dummies.md) |
| 743 | M-O (from Wall-E) / 无贴图 SDF 角色场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | core | 92 | [doc](../../01-深读源文档/逐篇分析/WdVfRc-M-O_from_Wall-E_.md) |
| 970 | Tokyo / 雨夜东京街景 shader | 材质载荷、对象装配与复杂 Map 查询 | 5 | capstone | 92 | [doc](../../01-深读源文档/逐篇分析/Xtf3zn-Tokyo.md) |
| 152 | Bender / 教育用途的 SDF 卡通角色建模示例 | 材质载荷、对象装配与复杂 Map 查询 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/4slSWf-Bender.md) |
| 320 | Tribute - Journey! / Journey 风格的程序化沙漠场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | capstone | 91 | [doc](../../01-深读源文档/逐篇分析/ldlcRf-Tribute_-_Journey_.md) |
| 661 | Red Crash - Procedural GFX / 程序化科幻坠毁场景 | 材质载荷、对象装配与复杂 Map 查询 | 5 | capstone | 91 | [doc](../../01-深读源文档/逐篇分析/ssBGRG-Red_Crash_-_Procedural_GFX.md) |
| 736 | Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | 材质载荷、对象装配与复杂 Map 查询 | 5 | advanced | 91 | [doc](../../01-深读源文档/逐篇分析/wdGXzK-Wait.._what_CyberTruck_.md) |
| 780 | ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader | 材质载荷、对象装配与复杂 Map 查询 | 5 | advanced | 91 | [doc](../../01-深读源文档/逐篇分析/wsGczG-ED-209.md) |
| 187 | Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景 | 材质载荷、对象装配与复杂 Map 查询 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/4tl3RM-Robin_.md) |
| 284 | The Exorcist / 电影海报复刻 shader | 材质载荷、对象装配与复杂 Map 查询 | 4 | reference | 90 | [doc](../../01-深读源文档/逐篇分析/ftGSDV-The_Exorcist.md) |
| 380 | Columns and Lights / 程序化地下柱廊 raymarch | 材质载荷、对象装配与复杂 Map 查询 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/lsf3zr-Columns_and_Lights.md) |
| 590 | Insect / 固定输入纹理驱动的程序化昆虫动画 | 材质载荷、对象装配与复杂 Map 查询 | 5 | advanced | 90 | [doc](../../01-深读源文档/逐篇分析/Mss3zM-Insect.md) |
| 884 | Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader | 材质载荷、对象装配与复杂 Map 查询 | 5 | reference | 90 | [doc](../../01-深读源文档/逐篇分析/XlcSzM-Matroshka_.md) |
| 722 | tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader | 材质载荷、对象装配与复杂 Map 查询 | 3 | core | 89 | [doc](../../01-深读源文档/逐篇分析/tXtyW8-tm_gyroid_2.md) |
| 812 | Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | 材质载荷、对象装配与复杂 Map 查询 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/WtXcWB-Whack-A-Mole_Pistons.md) |
| 12 | Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader | 材质载荷、对象装配与复杂 Map 查询 | 3 | core | 88 | [doc](../../01-深读源文档/逐篇分析/3dVfDc-Decorated_Christmas_Spiral.md) |
| 280 | Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | 材质载荷、对象装配与复杂 Map 查询 | 3 | case-study | 87 | [doc](../../01-深读源文档/逐篇分析/fslcDS-Trippy_Triangle.md) |
| 232 | 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader | 材质载荷、对象装配与复杂 Map 查询 | 4 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/cs2GWD-20221105_inercia_intended_one.md) |
| 764 | cables2 / 极坐标多股线束 raymarch | 材质载荷、对象装配与复杂 Map 查询 | 2 | case-study | 85 | [doc](../../01-深读源文档/逐篇分析/wlKXWc-cables2.md) |
| 17 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | 材质载荷、对象装配与复杂 Map 查询 | 3 | case-study | 82 | [doc](../../01-深读源文档/逐篇分析/3lsSzf-Happy_Jumping.md) |

## 4.4 Sphere Tracing、命中条件与法线估计

掌握步长、epsilon、最大距离、有限差分法线和漏步风险。

### 要掌握的概念

- Sphere Tracing、命中条件与法线估计
- 掌握步长、epsilon、最大距离、有限差分法线和漏步风险。

### 练习目标

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 365 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 1 | tutorial | 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 | [doc](../../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md) |
| 800 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 1 | tutorial | 一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。 | [doc](../../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md) |
| 470 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 3 | tutorial | 交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 _mainImage()，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。 | [doc](../../01-深读源文档/逐篇分析/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 425 | Ray Marching: Part 2 / ray marching 教程 shader | 2 | tutorial | 一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。 | [doc](../../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md) |
| 392 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 3 | tutorial | 一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。 | [doc](../../01-深读源文档/逐篇分析/lslXD8-SDF_Tracing_Visualization.md) |
| 524 | Raymarching Basic / 极简 raymarching 基础示例 | 2 | tutorial | 一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。 | [doc](../../01-深读源文档/逐篇分析/Ml2XRD-Raymarching_Basic.md) |
| 383 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | 3 | tutorial | 一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 radius = abs(Y_lm(direction)) 构造 SDF lobes，并用正负号给材质配色。 | [doc](../../01-深读源文档/逐篇分析/lsfXWH-SH_-_visualizer.md) |
| 767 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 3 | tutorial | 一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。 | [doc](../../01-深读源文档/逐篇分析/wlSGWy-Raymarching_in_Raymarching.md) |
| 981 | Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh... | 3 | tutorial | 一个用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 shader。它先 raymarch 一个正弦扰动球，再用 5 tap/7 tap 的拉普拉斯近似得到曲率量，最后把曲率映射为颜色和等值线。适合学习 SDF 法线采样、曲率近似、调试可视化和基于几何微分量的材质控制。 | [doc](../../01-深读源文档/逐篇分析/Xts3WM-Cheap_curvature.md) |
| 796 | ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | 5 | reference | 一个重建模量的 SDF 人物/雕塑 shader。它的重点不是通用 raymarch 框架，而是如何用大量基础隐式体和 smooth boolean 雕出复杂头像，再用螺旋距离场做形式化切割，最后通过自反馈缓存降低静态高成本画面的运行压力。 | [doc](../../01-深读源文档/逐篇分析/wtf3RM-_s_.md) |
| 697 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 4 | core | 一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。 | [doc](../../01-深读源文档/逐篇分析/tsdXDB-Extruded_Video_Image.md) |
| 123 | Fractal Flythrough / 程序分形建筑飞行 shader | 4 | core | 一个程序分形建筑飞行 shader：它用多尺度 fract 折叠空间，在网格中生成管网、面板和金属条，再用对象 ID 选择不同材质。raymarch 命中阈值随距离放宽，反射单独低步数追踪，最终形成高速穿越金属/木质分形隧道的画面。 | [doc](../../01-深读源文档/逐篇分析/4s3SRN-Fractal_Flythrough.md) |
| 561 | Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例 | 4 | core | 这是一个三 Pass 的非真实感轮廓渲染案例。它先把 SDF 场景渲染为精简的几何 G-buffer，再从法线和深度跳变中提取稳定边缘，最后才加入噪声和周期扰动，把机械边缘变成有断裂和粗细变化的手绘墨线。 | [doc](../../01-深读源文档/逐篇分析/MscSzf-Noise_Contour.md) |
| 811 | Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | 4 | advanced | 一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级别的兔子模型。 | [doc](../../01-深读源文档/逐篇分析/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) |
| 3 | Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader | 2 | case-study | 一个 code-golf 风格的菌丝隧道密度 shader。它沿视线做 100 次采样，把采样点随 z 旋转成螺旋空间，用 sin(x+y) 定义基础条纹，再叠加多尺度 cosine 扰动形成细丝；采样点越接近条纹，步长越短且亮度按 1/s 累积，最后用 tanh 和中心距离压出白色菌丝洞。 在学习地图里，它是“短代码体积感”的案例。它说明隧道、烟丝、菌丝… | [doc](../../01-深读源文档/逐篇分析/33VGzW-Mycorrhizae_294_.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 365 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | Sphere Tracing、命中条件与法线估计 | 1 | tutorial | 98 | [doc](../../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md) |
| 800 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | Sphere Tracing、命中条件与法线估计 | 1 | tutorial | 98 | [doc](../../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md) |
| 470 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | Sphere Tracing、命中条件与法线估计 | 3 | tutorial | 97 | [doc](../../01-深读源文档/逐篇分析/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 425 | Ray Marching: Part 2 / ray marching 教程 shader | Sphere Tracing、命中条件与法线估计 | 2 | tutorial | 96 | [doc](../../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md) |
| 392 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | Sphere Tracing、命中条件与法线估计 | 3 | tutorial | 96 | [doc](../../01-深读源文档/逐篇分析/lslXD8-SDF_Tracing_Visualization.md) |
| 524 | Raymarching Basic / 极简 raymarching 基础示例 | Sphere Tracing、命中条件与法线估计 | 2 | tutorial | 95 | [doc](../../01-深读源文档/逐篇分析/Ml2XRD-Raymarching_Basic.md) |
| 383 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | Sphere Tracing、命中条件与法线估计 | 3 | tutorial | 95 | [doc](../../01-深读源文档/逐篇分析/lsfXWH-SH_-_visualizer.md) |
| 767 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | Sphere Tracing、命中条件与法线估计 | 3 | tutorial | 95 | [doc](../../01-深读源文档/逐篇分析/wlSGWy-Raymarching_in_Raymarching.md) |
| 981 | Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh... | Sphere Tracing、命中条件与法线估计 | 3 | tutorial | 94 | [doc](../../01-深读源文档/逐篇分析/Xts3WM-Cheap_curvature.md) |
| 796 | ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | Sphere Tracing、命中条件与法线估计 | 5 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/wtf3RM-_s_.md) |
| 697 | Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | Sphere Tracing、命中条件与法线估计 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/tsdXDB-Extruded_Video_Image.md) |
| 123 | Fractal Flythrough / 程序分形建筑飞行 shader | Sphere Tracing、命中条件与法线估计 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/4s3SRN-Fractal_Flythrough.md) |
| 561 | Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例 | Sphere Tracing、命中条件与法线估计 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/MscSzf-Noise_Contour.md) |
| 811 | Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | Sphere Tracing、命中条件与法线估计 | 4 | advanced | 88 | [doc](../../01-深读源文档/逐篇分析/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) |
| 3 | Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader | Sphere Tracing、命中条件与法线估计 | 2 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/33VGzW-Mycorrhizae_294_.md) |

## 4.5 距离场重复、格元实例化与局部坐标

用 mod、cell id、有限重复和局部变换生成大规模结构。

### 要掌握的概念

- 距离场重复、格元实例化与局部坐标
- 用 mod、cell id、有限重复和局部变换生成大规模结构。

### 练习目标

- 在源码中定位“距离场重复、格元实例化与局部坐标”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 724 | Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | 5 | reference | 一个基于 snub polygon 镶嵌的 raymarch 城市场景。它把空间划分为非正交多边形单元，每个单元按噪声高度挤出成建筑或塔，再用 cell 边界约束步长来稳定遍历复杂镶嵌结构。 | [doc](../../01-深读源文档/逐篇分析/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| 41 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | 5 | reference | 一个原子级 DNA 双螺旋 SDF shader。它用球体集合建模 A/T/C/G 碱基和糖磷酸骨架，通过重复 cell、hash 选择碱基对、螺旋旋转和链间 spread 形成正在分裂的 DNA 场景。 | [doc](../../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md) |
| 659 | HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 4 | core | 一个结构清晰的六边形 SDF 隧道。它把“波动隧道壁”和“重复六边柱”分开计算，再用 smooth max 做交集式组合，很适合学习重复空间、hex prism SDF、金属反射和前进镜头的组合。 | [doc](../../01-深读源文档/逐篇分析/sltSR2-HexaGold_2.md) |
| 770 | Echeveria / SDF 多肉植物生成器 | 4 | core | 一个 SDF 多肉植物生成器。它先定义单片弯曲叶子的距离场，再用极坐标螺旋 cell 把叶片复制成莲座，并通过 AO、软阴影和 Fresnel 塑造肉质叶片。 | [doc](../../01-深读源文档/逐篇分析/wlVGRz-Echeveria.md) |
| 688 | Octagrams / 短小的 octagram/arabesque 风格 rayma... | 3 | core | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。 | [doc](../../01-深读源文档/逐篇分析/tlVGDt-Octagrams.md) |
| 782 | Hexagone / 音乐语境的六角线网 shader | 3 | core | 一个音乐语境的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过叠亮组合多组邻近六角，再把时间、鼠标和 cell id 映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。metadata 带 musicstream，但源码主路径没有采样音频。 | [doc](../../01-深读源文档/逐篇分析/wsl3WB-Hexagone.md) |
| 160 | h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | 4 | core | 一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。 | [doc](../../01-深读源文档/逐篇分析/4sVczV-h_e_e_e_l_i_x.md) |
| 552 | Structures / 极简 SDF 结构实验 | 2 | core | 一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，在很短代码里生成有机建筑通道。 | [doc](../../01-深读源文档/逐篇分析/Ms2SDc-Structures.md) |
| 646 | Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader | 3 | core | 一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。 | [doc](../../01-深读源文档/逐篇分析/Ns3XWf-Spiraled_Layers.md) |
| 164 | Luminescence / 程序深海水母群渲染器 | 4 | case-study | 一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通 SDF 表面多了一层内部采样，也比纯体积云更有明确外形。学习它的… | [doc](../../01-深读源文档/逐篇分析/4sXBRn-Luminescence.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 724 | Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | 距离场重复、格元实例化与局部坐标 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| 41 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | 距离场重复、格元实例化与局部坐标 | 5 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md) |
| 659 | HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 距离场重复、格元实例化与局部坐标 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/sltSR2-HexaGold_2.md) |
| 770 | Echeveria / SDF 多肉植物生成器 | 距离场重复、格元实例化与局部坐标 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/wlVGRz-Echeveria.md) |
| 688 | Octagrams / 短小的 octagram/arabesque 风格 rayma... | 距离场重复、格元实例化与局部坐标 | 3 | core | 89 | [doc](../../01-深读源文档/逐篇分析/tlVGDt-Octagrams.md) |
| 782 | Hexagone / 音乐语境的六角线网 shader | 距离场重复、格元实例化与局部坐标 | 3 | core | 89 | [doc](../../01-深读源文档/逐篇分析/wsl3WB-Hexagone.md) |
| 160 | h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | 距离场重复、格元实例化与局部坐标 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/4sVczV-h_e_e_e_l_i_x.md) |
| 552 | Structures / 极简 SDF 结构实验 | 距离场重复、格元实例化与局部坐标 | 2 | core | 88 | [doc](../../01-深读源文档/逐篇分析/Ms2SDc-Structures.md) |
| 646 | Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader | 距离场重复、格元实例化与局部坐标 | 3 | core | 88 | [doc](../../01-深读源文档/逐篇分析/Ns3XWf-Spiraled_Layers.md) |
| 164 | Luminescence / 程序深海水母群渲染器 | 距离场重复、格元实例化与局部坐标 | 4 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/4sXBRn-Luminescence.md) |

## 4.6 扭曲、弯曲、位移与非严格距离场

理解空间变形、噪声位移、步长收缩和距离误差。

### 要掌握的概念

- 扭曲、弯曲、位移与非严格距离场
- 理解空间变形、噪声位移、步长收缩和距离误差。

### 练习目标

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 895 | HOWTO: Ray Marching / ray marching 入门教学 shader | 3 | tutorial | 一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。 | [doc](../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md) |
| 471 | Canyon / IQ 的程序峡谷地形 shader | 4 | core | 一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。 | [doc](../../01-深读源文档/逐篇分析/MdBGzG-Canyon.md) |
| 744 | Abandoned Construction / 程序化 herringbone 建筑场景 shader | 5 | reference | 程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。 | [doc](../../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md) |
| 983 | Rotating Structure / 高质量 distance field 空间变形样本 | 4 | reference | 一个高质量 distance field 空间变形样本。它适合学习 infinite repeated grid、非线性空间缩放、变形前后双法线和三向纹理投影的组合，但授权限制很强，只适合作为阅读和概念参考。 | [doc](../../01-深读源文档/逐篇分析/XtSGDK-Rotating_Structure.md) |
| 129 | Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar... | 4 | core | 一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细节做成工业通道。 | [doc](../../01-深读源文档/逐篇分析/4scXzn-Winding_Menger_Tunnel.md) |
| 178 | Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S... | 4 | core | 一个展示 icosahedron folding 和拓扑扭曲的 SDF 作品。它把几何折叠、面片索引、调色板和方向相关 twist 结合起来，把硬质多面体做成柔软的彩色面团。 | [doc](../../01-深读源文档/逐篇分析/4tc3WB-Shaderdough.md) |
| 781 | Flying into digital tunnel / 清楚的程序化数字隧道 | 4 | core | 一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。 | [doc](../../01-深读源文档/逐篇分析/wsGSRz-Flying_into_digital_tunnel.md) |
| 836 | Underground Passageway / 路径同步的地下通道 raymarch 场景 | 4 | core | 一个路径同步的地下通道 raymarch 场景。它先在 buffer 中生成可重复岩石高度图，再把该纹理包到弯曲隧道 SDF 上，结合通风井、地面、bump、曲率和雾做出潮湿岩洞通道。 | [doc](../../01-深读源文档/逐篇分析/XdcfDf-Underground_Passageway.md) |
| 546 | Abstract Corridor / 抽象破碎隧道 raymarch | 3 | core | 一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。 | [doc](../../01-深读源文档/逐篇分析/MlXSWX-Abstract_Corridor.md) |
| 560 | Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | 4 | core | 一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色调色得到厚重的金属/陶瓷蜂窝通道。 | [doc](../../01-深读源文档/逐篇分析/MscSDB-Cellular_Tiled_Tunnel.md) |
| 359 | protoplasm / 透明壳层原生质 shader | 3 | core | 一个透明壳层原生质 shader。它把同心球壳用 3D 噪声大幅扭曲，再沿 ray 做多次半透明累积，形成像细胞膜或黏液团的多层白色结构。 | [doc](../../01-深读源文档/逐篇分析/lllSWr-protoplasm.md) |
| 522 | 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | 3 | core | 一个分段随机路径隧道 runner。它用菱形截面做洞壁，用多层三角/三角函数噪声破坏表面，再在旋转局部坐标中插入闪烁 cable，形成穿行洞穴的效果。 | [doc](../../01-深读源文档/逐篇分析/MfVfz3-_-_Tunnel_Cable.md) |
| 797 | Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | 3 | core | 一个扭曲的挤出网格飞行通道。它把高度图纹理采样成大量方柱高度，在倾斜重复网格中生成大小交错的挤出块，再沿路径弯曲和扭转整个空间，配合发光块、AO、软阴影和粉紫色调做出 demoscene 式未来城市/网格隧道。 | [doc](../../01-深读源文档/逐篇分析/wtfBDf-Warped_Extruded_Skewed_Grid.md) |
| 534 | Sparks drifting / 无粒子数组的火星漂浮效果 | 3 | core | 一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。 | [doc](../../01-深读源文档/逐篇分析/MlKSWm-Sparks_drifting.md) |
| 728 | Accretion [312] / 312 字符短码风格的吸积盘 shader | 2 | case-study | 一个 312 字符短码风格的吸积盘 shader。它在 raymarch 中把采样点转到极坐标环空间，再把迭代号混入正弦 turbulence，制造类似折射和流体扭曲的彩色发光环。 | [doc](../../01-深读源文档/逐篇分析/WcKXDV-Accretion_312_.md) |
| 755 | Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | 2 | case-study | Neon Tunnel 是一个以 SDF 路径和 glow accumulation 为核心的霓虹隧道 shader。它用同一条 displacement 曲线驱动相机、管线、圆环和周期立方体；raymarch 过程中不断调用 SDF，并把接近发光盒子的距离转成全局 glow 累积。它展示了能量通道类效果可以少做表面光照，多做路径、重复和近场发光积分。 | [doc](../../01-深读源文档/逐篇分析/wl2SRK-Neon_Tunnel.md) |
| 2 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 3 | case-study | 一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。 | [doc](../../01-深读源文档/逐篇分析/33cGDj-Clearly_a_bug.md) |
| 795 | glowingMarblingBlack / 极短的黑白 marbling 片元 shader | 1 | case-study | 一个极短的黑白 marbling 片元 shader。它用几轮正弦/余弦坐标扰动制造流动纹理，再以高对比灰阶输出发光大理石般的黑白涡线。 | [doc](../../01-深读源文档/逐篇分析/WtdXR8-glowingMarblingBlack.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 895 | HOWTO: Ray Marching / ray marching 入门教学 shader | 扭曲、弯曲、位移与非严格距离场 | 3 | tutorial | 98 | [doc](../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md) |
| 471 | Canyon / IQ 的程序峡谷地形 shader | 扭曲、弯曲、位移与非严格距离场 | 4 | core | 93 | [doc](../../01-深读源文档/逐篇分析/MdBGzG-Canyon.md) |
| 744 | Abandoned Construction / 程序化 herringbone 建筑场景 shader | 扭曲、弯曲、位移与非严格距离场 | 5 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md) |
| 983 | Rotating Structure / 高质量 distance field 空间变形样本 | 扭曲、弯曲、位移与非严格距离场 | 4 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/XtSGDK-Rotating_Structure.md) |
| 129 | Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar... | 扭曲、弯曲、位移与非严格距离场 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/4scXzn-Winding_Menger_Tunnel.md) |
| 178 | Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S... | 扭曲、弯曲、位移与非严格距离场 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/4tc3WB-Shaderdough.md) |
| 781 | Flying into digital tunnel / 清楚的程序化数字隧道 | 扭曲、弯曲、位移与非严格距离场 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/wsGSRz-Flying_into_digital_tunnel.md) |
| 836 | Underground Passageway / 路径同步的地下通道 raymarch 场景 | 扭曲、弯曲、位移与非严格距离场 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/XdcfDf-Underground_Passageway.md) |
| 546 | Abstract Corridor / 抽象破碎隧道 raymarch | 扭曲、弯曲、位移与非严格距离场 | 3 | core | 89 | [doc](../../01-深读源文档/逐篇分析/MlXSWX-Abstract_Corridor.md) |
| 560 | Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | 扭曲、弯曲、位移与非严格距离场 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/MscSDB-Cellular_Tiled_Tunnel.md) |
| 359 | protoplasm / 透明壳层原生质 shader | 扭曲、弯曲、位移与非严格距离场 | 3 | core | 88 | [doc](../../01-深读源文档/逐篇分析/lllSWr-protoplasm.md) |
| 522 | 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | 扭曲、弯曲、位移与非严格距离场 | 3 | core | 88 | [doc](../../01-深读源文档/逐篇分析/MfVfz3-_-_Tunnel_Cable.md) |
| 797 | Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | 扭曲、弯曲、位移与非严格距离场 | 3 | core | 88 | [doc](../../01-深读源文档/逐篇分析/wtfBDf-Warped_Extruded_Skewed_Grid.md) |
| 534 | Sparks drifting / 无粒子数组的火星漂浮效果 | 扭曲、弯曲、位移与非严格距离场 | 3 | core | 87 | [doc](../../01-深读源文档/逐篇分析/MlKSWm-Sparks_drifting.md) |
| 728 | Accretion [312] / 312 字符短码风格的吸积盘 shader | 扭曲、弯曲、位移与非严格距离场 | 2 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/WcKXDV-Accretion_312_.md) |
| 755 | Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | 扭曲、弯曲、位移与非严格距离场 | 2 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/wl2SRK-Neon_Tunnel.md) |
| 2 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 扭曲、弯曲、位移与非严格距离场 | 3 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/33cGDj-Clearly_a_bug.md) |
| 795 | glowingMarblingBlack / 极短的黑白 marbling 片元 shader | 扭曲、弯曲、位移与非严格距离场 | 1 | case-study | 84 | [doc](../../01-深读源文档/逐篇分析/WtdXR8-glowingMarblingBlack.md) |
| 49 | Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader | 扭曲、弯曲、位移与非严格距离场 | 1 | case-study | 82 | [doc](../../01-深读源文档/逐篇分析/4ddSDS-Fur_Space_3.md) |
| 455 | Glossy Gradients / 极简迭代余弦渐变 shader | 扭曲、弯曲、位移与非严格距离场 | 1 | case-study | 82 | [doc](../../01-深读源文档/逐篇分析/lX2GDR-Glossy_Gradients.md) |

## 4.7 Soft Shadow 与方向可见度步进

沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

### 要掌握的概念

- Soft Shadow 与方向可见度步进
- 沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。

### 练习目标

- 在源码中定位“Soft Shadow 与方向可见度步进”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 243 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 5 | advanced | 一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。 | [doc](../../01-深读源文档/逐篇分析/dlcXR4-Analytic_Direct_Lighting.md) |
| 385 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | 3 | tutorial | 一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 h/(w*t) 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。 | [doc](../../01-深读源文档/逐篇分析/lsKcDD-Soft_Shadow_Variation.md) |
| 130 | Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | 4 | core | 二十面体折叠的放射虫 SDF shader。它把空间折到 icosahedron 基本域，在局部域中用圆润布尔组合孔洞、壳体和尖刺，再经 sphere tracing、AO 与软阴影渲染成白色多孔骨架球。 | [doc](../../01-深读源文档/逐篇分析/4sdGzs-Radiolarian_3.md) |
| 238 | Origami [318] / 318 字符级别的软阴影纸片 shader | 2 | case-study | 一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层叠放的折纸/软垫效果。 | [doc](../../01-深读源文档/逐篇分析/ctGyWK-Origami_318_.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 243 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | Soft Shadow 与方向可见度步进 | 5 | advanced | 96 | [doc](../../01-深读源文档/逐篇分析/dlcXR4-Analytic_Direct_Lighting.md) |
| 385 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | Soft Shadow 与方向可见度步进 | 3 | tutorial | 95 | [doc](../../01-深读源文档/逐篇分析/lsKcDD-Soft_Shadow_Variation.md) |
| 130 | Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | Soft Shadow 与方向可见度步进 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/4sdGzs-Radiolarian_3.md) |
| 238 | Origami [318] / 318 字符级别的软阴影纸片 shader | Soft Shadow 与方向可见度步进 | 2 | case-study | 86 | [doc](../../01-深读源文档/逐篇分析/ctGyWK-Origami_318_.md) |

## 4.8 环境遮蔽、接触探针与步进派生轮廓

沿法线、局部方向或步进历史复查距离场，估计接触遮蔽、厚度和擦边轮廓。

### 要掌握的概念

- 环境遮蔽、接触探针与步进派生轮廓
- 沿法线、局部方向或步进历史复查距离场，估计接触遮蔽、厚度和擦边轮廓。

### 练习目标

- 在源码中定位“环境遮蔽、接触探针与步进派生轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 60 | Sphere - occlusion / 解析球体环境遮蔽教学 shader | 2 | tutorial | 一个解析球体环境遮蔽教学 shader。它在同一场景中渲染白色球体和平面，屏幕左侧用 256 条随机半球射线估计 AO，右侧用球体立体角解析公式直接计算 AO。分界线可以用鼠标移动，帮助比较采样噪声和解析平滑结果。 在学习地图里，它是“把 AO 从黑盒拆开”的案例。读懂它以后，学习者会知道：环境遮蔽不是神秘阴影贴图，而是半球可见性问题；如果遮挡物足够简单，… | [doc](../../01-深读源文档/逐篇分析/4djSDy-Sphere_-_occlusion.md) |
| 118 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | 3 | tutorial | 一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。 | [doc](../../01-深读源文档/逐篇分析/4s2XRd-Fast_edge_detection.md) |
| 444 | Shiny sphere lights / 解析几何灯光 demo | 4 | core | 一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。 | [doc](../../01-深读源文档/逐篇分析/ltjGDd-Shiny_sphere_lights.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 60 | Sphere - occlusion / 解析球体环境遮蔽教学 shader | 环境遮蔽、接触探针与步进派生轮廓 | 2 | tutorial | 94 | [doc](../../01-深读源文档/逐篇分析/4djSDy-Sphere_-_occlusion.md) |
| 118 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | 环境遮蔽、接触探针与步进派生轮廓 | 3 | tutorial | 93 | [doc](../../01-深读源文档/逐篇分析/4s2XRd-Fast_edge_detection.md) |
| 444 | Shiny sphere lights / 解析几何灯光 demo | 环境遮蔽、接触探针与步进派生轮廓 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/ltjGDd-Shiny_sphere_lights.md) |

## 4.9 包围代理、分层查询与混合加速

用解析包围体、粗场和局部高精度查询削减昂贵距离计算。

### 要掌握的概念

- 包围代理、分层查询与混合加速
- 用解析包围体、粗场和局部高精度查询削减昂贵距离计算。

### 练习目标

- 在源码中定位“包围代理、分层查询与混合加速”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 162 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 3 | tutorial | 一个标准、清晰、可复用的 Menger Sponge raymarch 参考。它把“外包盒裁剪”“递归距离场”“材质层级返回值”“阴影二次 march”都写得比较干净，适合作为分形 SDF 的基础模板。 | [doc](../../01-深读源文档/逐篇分析/4sX3Rn-Menger_Sponge.md) |
| 765 | Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市 | 5 | capstone | 一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。 | [doc](../../01-深读源文档/逐篇分析/WlKXzm-Orbital_Megastructure.md) |
| 708 | Sphere Gears / 高度优化的球面齿轮 SDF shader | 4 | advanced | 一个高度优化的球面齿轮 SDF shader：单个齿轮由环、齿、球壳切片、支架和轴组合而成，整个齿轮球通过对称坐标变换只评估少数代表齿轮，再用 bounding sphere、AO、soft shadow、金属高光和程序音效做成完整机械演示。 | [doc](../../01-深读源文档/逐篇分析/tt2XzG-Sphere_Gears.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 162 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 包围代理、分层查询与混合加速 | 3 | tutorial | 95 | [doc](../../01-深读源文档/逐篇分析/4sX3Rn-Menger_Sponge.md) |
| 765 | Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市 | 包围代理、分层查询与混合加速 | 5 | capstone | 92 | [doc](../../01-深读源文档/逐篇分析/WlKXzm-Orbital_Megastructure.md) |
| 708 | Sphere Gears / 高度优化的球面齿轮 SDF shader | 包围代理、分层查询与混合加速 | 4 | advanced | 89 | [doc](../../01-深读源文档/逐篇分析/tt2XzG-Sphere_Gears.md) |

## 4.10 模块化 SDF 场景、材质 ID 与镜头组织

阅读多物体、多材质、大型 map/shade 管线和完整场景模块。

### 要掌握的概念

- 模块化 SDF 场景、材质 ID 与镜头组织
- 阅读多物体、多材质、大型 map/shade 管线和完整场景模块。

### 练习目标

- 在源码中定位“模块化 SDF 场景、材质 ID 与镜头组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 868 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 5 | capstone | Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/… | [doc](../../01-深读源文档/逐篇分析/XdyyDV-Shuto_Highway_83.md) |
| 785 | Selfie Girl / 复杂的程序化角色 SDF shader | 5 | capstone | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动画、多 pass 景深合成，以及“复杂角色为什么需要把背景和人物… | [doc](../../01-深读源文档/逐篇分析/WsSBzh-Selfie_Girl.md) |
| 888 | Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 4 | advanced | 一个用 SDF 构造的黑白建筑悖论 shader。它把空间弯成环形墙体，再用重复、角向折叠和窗框 SDF 生成密集楼层和窗口，最终以高对比黑白渲染出 Marc-Antoine Mathieu 式的空间迷宫。 | [doc](../../01-深读源文档/逐篇分析/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 868 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 模块化 SDF 场景、材质 ID 与镜头组织 | 5 | capstone | 96 | [doc](../../01-深读源文档/逐篇分析/XdyyDV-Shuto_Highway_83.md) |
| 785 | Selfie Girl / 复杂的程序化角色 SDF shader | 模块化 SDF 场景、材质 ID 与镜头组织 | 5 | capstone | 90 | [doc](../../01-深读源文档/逐篇分析/WsSBzh-Selfie_Girl.md) |
| 888 | Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 模块化 SDF 场景、材质 ID 与镜头组织 | 4 | advanced | 88 | [doc](../../01-深读源文档/逐篇分析/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |
