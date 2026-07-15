# 9. 09 多 Pass、反馈状态与模拟

[返回总目录](../Shader学习书.md)

把纹理从图像资源提升为跨帧状态容器，学习迭代求解和数据生命周期。

## 9.1 Buffer 管线、反馈初始化与状态生命周期

掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。

### 要掌握的概念

- Buffer 管线、反馈初始化与状态生命周期
- 掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。

### 练习目标

- 在源码中定位“Buffer 管线、反馈初始化与状态生命周期”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 26 | Biological Particles / 高度压缩的多缓冲生态模拟 | 5 | reference | Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 simulation，而不是普通粒子特效。 | [doc](../../01-深读源文档/逐篇分析/3tBGzh-Biological_Particles.md) |
| 563 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 2 | tutorial | One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 bu… | [doc](../../01-深读源文档/逐篇分析/MsdGD2-One_Sample_Blur.md) |
| 540 | Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | 4 | core | Visualizing Curl Noise 是一个“curl 场驱动坐标反馈”的视觉化样本。它不是 Navier-Stokes 流体，而是用 procedural noise 的二维 curl 推动上一帧纹理做 domain warp，再把结果当高度图打光。适合作为学习 curl noise、反馈积分、bump/curvature shading 的条目。 | [doc](../../01-深读源文档/逐篇分析/mlsSWH-Visualizing_Curl_Noise.md) |
| 514 | physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎 | 5 | reference | 一个在 Shadertoy buffer 中实现的刚体方块物理引擎。它用 texture 像素存 cube 的位置、四元数、速度、角速度、碰撞点、分离平面和约束力，通过 Verlet/约束求解、摩擦锥和排斥力模拟 16 个立方体的碰撞堆叠，再用平面相交渲染方块。 | [doc](../../01-深读源文档/逐篇分析/MdXBD8-physics_engine.md) |
| 749 | Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 5 | advanced | 一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。 | [doc](../../01-深读源文档/逐篇分析/WdyGzy-Lattice_Boltzmann_.md) |
| 484 | Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader | 5 | reference | 一个基于海陆图和简化气压模型的全球风场 shader。它先按纬度、海陆和季节生成平均海平面气压，再通过模糊、压力梯度和 Coriolis 项得到风向量，最后用流线把全球环流可视化到世界地图上。 | [doc](../../01-深读源文档/逐篇分析/MdGBWG-Global_Wind_Circulation.md) |
| 227 | Curling Smoke / curl noise 反馈烟雾 shader | 4 | core | 一个 curl noise 反馈烟雾 shader。它用 gyroid 噪声的有限差分生成卷曲速度场，从上一帧反向采样 advect 颜色，并在最终 pass 中用邻域差分给烟雾加方向光。 | [doc](../../01-深读源文档/逐篇分析/cl23Wt-Curling_Smoke.md) |
| 305 | Interactive Shoal of fish / 交互式二维鱼群 shader | 4 | core | 一个交互式二维鱼群 shader。它用 Buffer A 为每条鱼保存位置和速度，通过鼠标排斥和鱼之间的局部规则更新运动，再用简单 SDF 鱼形在 Image pass 中绘制白色鱼群。 | [doc](../../01-深读源文档/逐篇分析/ldd3DB-Interactive_Shoal_of_fish.md) |
| 279 | Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader | 5 | advanced | 一个用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader。它把整屏像素映射成链上粒子，Buffer A 更新粒子位置，Buffer B 把粒子链栅格化成线条和心形约束，Image 再加入纸纹理、彩色墨线和阴影。 | [doc](../../01-深读源文档/逐篇分析/fsjyR3-Lover.md) |
| 87 | The cubitree / 分形方块树 raymarch | 4 | core | 一个分形方块树 raymarch。Buffer A 用镜像、旋转和 15 次 box 迭代构造对称枝条，并与上一帧混合形成拖影；Image pass 用 mipmap bloom、暗角和幂次调色强化强背光的能量感。 | [doc](../../01-深读源文档/逐篇分析/4dXSzn-The_cubitree.md) |
| 908 | maze worms / graffitis 3c / 极简 feedback automata shader | 3 | core | 一个极简 feedback automata shader。它把 buffer 的首行当作 worm 状态表，其余区域当作轨迹画布，每帧根据局部碰撞检测推进 100 条彩色 worm，最终形成类似迷宫、涂鸦和细胞生长的图案。 | [doc](../../01-深读源文档/逐篇分析/Xs2cRD-maze_worms_graffitis_3c.md) |
| 139 | Sinuous / 用粒子和反馈伪装流体的多 pass shader | 4 | core | 一个用粒子和反馈伪装流体的多 pass shader。Buffer A 在平滑噪声角度场中更新粒子速度和位置；Buffer B 遍历粒子绘制亮点，并把上一帧结果衰减反馈成拖尾；Image pass 做最终反相调色，形成浅底青绿色的丝状流线。 | [doc](../../01-深读源文档/逐篇分析/4sGSDw-Sinuous.md) |
| 735 | Sand Rain / 反馈 buffer 粒子雨 shader | 4 | core | 一个反馈 buffer 粒子雨 shader。它把粒子的位置和速度编码在 Buffer A 的像素中，每帧从邻域反查“会到达当前像素的粒子”，再用视频输入调节下落速度，最终显示成暗背景里的稀疏沙粒雨。 | [doc](../../01-深读源文档/逐篇分析/wdGSzw-Sand_Rain.md) |
| 602 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | 3 | core | 一个反馈驱动的蓝绿色星云/下沉空间 shader。它把多层 hash 星点、扭曲 UV、中心放射光和上一帧反馈叠加起来，再用距离相关 mip 采样让边缘漂移模糊。 | [doc](../../01-深读源文档/逐篇分析/MsVfWy-Sinking.md) |
| 537 | Neon World / 重复 SDF 构建的霓虹通道 shader | 4 | core | 一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒子、平面和 tunnel 距离场组成高速透视空间，再通过反射 raymarch、伪面积光、AO、曲率和后期模糊生成蓝白能量隧道效果。 | [doc](../../01-深读源文档/逐篇分析/MlscDj-Neon_World.md) |
| 716 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 5 | capstone | 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 | [doc](../../01-深读源文档/逐篇分析/ttlXRf-in_my_crawl_space.md) |
| 837 | strange fluid / 反馈采样式“怪流体” shader | 3 | core | 一个反馈采样式“怪流体” shader。它在 buffer 中把上一帧标量值用于偏移采样自身邻域，再加入随机 erosion 和鼠标输入，最终通过颜色映射生成对称、破碎、细胞状的流动纹理。 | [doc](../../01-深读源文档/逐篇分析/XdcGW2-strange_fluid.md) |
| 660 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | 4 | case-study | 一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富的俱乐部视觉场景。 | [doc](../../01-深读源文档/逐篇分析/ss3SD8-20210930_CLUB-CAVE-09.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 26 | Biological Particles / 高度压缩的多缓冲生态模拟 | Buffer 管线、反馈初始化与状态生命周期 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/3tBGzh-Biological_Particles.md) |
| 563 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | Buffer 管线、反馈初始化与状态生命周期 | 2 | tutorial | 95 | [doc](../../01-深读源文档/逐篇分析/MsdGD2-One_Sample_Blur.md) |
| 540 | Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | Buffer 管线、反馈初始化与状态生命周期 | 4 | core | 94 | [doc](../../01-深读源文档/逐篇分析/mlsSWH-Visualizing_Curl_Noise.md) |
| 514 | physics engine / 在 Shadertoy buffer 中实现的刚体方块物理引擎 | Buffer 管线、反馈初始化与状态生命周期 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/MdXBD8-physics_engine.md) |
| 749 | Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | Buffer 管线、反馈初始化与状态生命周期 | 5 | advanced | 94 | [doc](../../01-深读源文档/逐篇分析/WdyGzy-Lattice_Boltzmann_.md) |
| 484 | Global Wind Circulation / 基于海陆图和简化气压模型的全球风场 shader | Buffer 管线、反馈初始化与状态生命周期 | 5 | reference | 93 | [doc](../../01-深读源文档/逐篇分析/MdGBWG-Global_Wind_Circulation.md) |
| 227 | Curling Smoke / curl noise 反馈烟雾 shader | Buffer 管线、反馈初始化与状态生命周期 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/cl23Wt-Curling_Smoke.md) |
| 305 | Interactive Shoal of fish / 交互式二维鱼群 shader | Buffer 管线、反馈初始化与状态生命周期 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/ldd3DB-Interactive_Shoal_of_fish.md) |
| 279 | Lover / 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader | Buffer 管线、反馈初始化与状态生命周期 | 5 | advanced | 92 | [doc](../../01-深读源文档/逐篇分析/fsjyR3-Lover.md) |
| 87 | The cubitree / 分形方块树 raymarch | Buffer 管线、反馈初始化与状态生命周期 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/4dXSzn-The_cubitree.md) |
| 908 | maze worms / graffitis 3c / 极简 feedback automata shader | Buffer 管线、反馈初始化与状态生命周期 | 3 | core | 90 | [doc](../../01-深读源文档/逐篇分析/Xs2cRD-maze_worms_graffitis_3c.md) |
| 139 | Sinuous / 用粒子和反馈伪装流体的多 pass shader | Buffer 管线、反馈初始化与状态生命周期 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/4sGSDw-Sinuous.md) |
| 735 | Sand Rain / 反馈 buffer 粒子雨 shader | Buffer 管线、反馈初始化与状态生命周期 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/wdGSzw-Sand_Rain.md) |
| 602 | Sinking / 反馈驱动的蓝绿色星云/下沉空间 shader | Buffer 管线、反馈初始化与状态生命周期 | 3 | core | 89 | [doc](../../01-深读源文档/逐篇分析/MsVfWy-Sinking.md) |
| 537 | Neon World / 重复 SDF 构建的霓虹通道 shader | Buffer 管线、反馈初始化与状态生命周期 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/MlscDj-Neon_World.md) |
| 716 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | Buffer 管线、反馈初始化与状态生命周期 | 5 | capstone | 89 | [doc](../../01-深读源文档/逐篇分析/ttlXRf-in_my_crawl_space.md) |
| 837 | strange fluid / 反馈采样式“怪流体” shader | Buffer 管线、反馈初始化与状态生命周期 | 3 | core | 88 | [doc](../../01-深读源文档/逐篇分析/XdcGW2-strange_fluid.md) |
| 660 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | Buffer 管线、反馈初始化与状态生命周期 | 4 | case-study | 88 | [doc](../../01-深读源文档/逐篇分析/ss3SD8-20210930_CLUB-CAVE-09.md) |

## 9.2 状态纹理布局、寻址与紧凑数据结构

用固定纹素、线性化索引和分段区域存储结构化状态。

### 要掌握的概念

- 状态纹理布局、寻址与紧凑数据结构
- 用固定纹素、线性化索引和分段区域存储结构化状态。

### 练习目标

- 在源码中定位“状态纹理布局、寻址与紧凑数据结构”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 986 | [SH18] Humanity / 全球尺度生态/气候叙事模拟 | 5 | capstone | [SH18] Humanity 是一个全球尺度生态/气候叙事模拟。Buffer A 维护 plate id、uplift、height 和 flow accumulation；Buffer B 计算气压、温度和风场；Buffer C 做风驱动水汽、降水和 CO2 平流；Buffer D 做 soil moisture、vegetation、prey、pre… | [doc](../../01-深读源文档/逐篇分析/XttcWn-_SH18_Humanity.md) |
| 861 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 5 | reference | 一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可… | [doc](../../01-深读源文档/逐篇分析/XdtSRn-Light_Propagation_Volume.md) |
| 838 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | 5 | capstone | 一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。 | [doc](../../01-深读源文档/逐篇分析/XdcGWS-Shader_Rally.md) |
| 443 | Squishy balls / 把简化物理状态写进 feedback buffer | 4 | core | Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状态反馈给下一帧的几何生成。视觉上适合索引为软体球、挤压变形、透明容器、程序物理；算法上适合作为 feedback sim… | [doc](../../01-深读源文档/逐篇分析/ltjBzK-Squishy_balls.md) |
| 467 | Wythoff explorer / Wythoff 构造交互探索器 | 5 | reference | 一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。 | [doc](../../01-深读源文档/逐篇分析/Md3yRB-Wythoff_explorer.md) |
| 329 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 4 | core | 一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。 | [doc](../../01-深读源文档/逐篇分析/ldtcWS-ballpoint_sketch.md) |
| 898 | ♫ Neuron proximitors / 音频驱动的 GPU 点状态网络 | 4 | core | ♫ Neuron proximitors 是一个音频驱动的 GPU 点状态网络。Buffer A 用前 64 行维护点的位置、速度、最近邻目标和音量采样；Image pass 读取这些状态，把点和最近邻线段画成会随音乐触发的发光关系图。它适合作为“buffer 存粒子状态 + 音频控制拓扑连接”的学习案例。 | [doc](../../01-深读源文档/逐篇分析/XlsBDj-_Neuron_proximitors_.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 986 | [SH18] Humanity / 全球尺度生态/气候叙事模拟 | 状态纹理布局、寻址与紧凑数据结构 | 5 | capstone | 98 | [doc](../../01-深读源文档/逐篇分析/XttcWn-_SH18_Humanity.md) |
| 861 | Light Propagation Volume / Shadertoy 版 32^3 Light Propagat... | 状态纹理布局、寻址与紧凑数据结构 | 5 | reference | 96 | [doc](../../01-深读源文档/逐篇分析/XdtSRn-Light_Propagation_Volume.md) |
| 838 | Shader Rally / 完整的 shader 车辆物理/拉力驾驶 demo | 状态纹理布局、寻址与紧凑数据结构 | 5 | capstone | 95 | [doc](../../01-深读源文档/逐篇分析/XdcGWS-Shader_Rally.md) |
| 443 | Squishy balls / 把简化物理状态写进 feedback buffer | 状态纹理布局、寻址与紧凑数据结构 | 4 | core | 93 | [doc](../../01-深读源文档/逐篇分析/ltjBzK-Squishy_balls.md) |
| 467 | Wythoff explorer / Wythoff 构造交互探索器 | 状态纹理布局、寻址与紧凑数据结构 | 5 | reference | 91 | [doc](../../01-深读源文档/逐篇分析/Md3yRB-Wythoff_explorer.md) |
| 329 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 状态纹理布局、寻址与紧凑数据结构 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/ldtcWS-ballpoint_sketch.md) |
| 898 | ♫ Neuron proximitors / 音频驱动的 GPU 点状态网络 | 状态纹理布局、寻址与紧凑数据结构 | 4 | core | 89 | [doc](../../01-深读源文档/逐篇分析/XlsBDj-_Neuron_proximitors_.md) |

## 9.3 反向平流、反馈拖尾与自平流场

从速度场回采样上一帧，理解耗散、注入和数值扩散。

### 要掌握的概念

- 反向平流、反馈拖尾与自平流场
- 从速度场回采样上一帧，理解耗散、注入和数值扩散。

### 练习目标

- 在源码中定位“反向平流、反馈拖尾与自平流场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 599 | Satin Flow / 多 buffer 曲率驱动流动纹理 | 5 | reference | 一个多 buffer 曲率驱动流动纹理。它在反馈场中估计离散曲率来控制 advection，再用拉普拉斯和 Poisson 卷积生成高度场，最终以抗锯齿 bump normal 和 GGX 高光渲染成红色缎面。 | [doc](../../01-深读源文档/逐篇分析/Mstczn-Satin_Flow.md) |
| 544 | Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 5 | advanced | 一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域距离差画出黑色 cell 边界，并用身份参数和音频相位生成彩虹色流线马赛克。 在学习地图里，它适合作为“状态场分离”的案… | [doc](../../01-深读源文档/逐篇分析/MlVfDR-Fluid_Mosaic.md) |
| 347 | Dynamical Flame / 用非线性反馈场做出来的火焰动态系统 | 4 | core | Dynamical Flame 是一个用非线性反馈场做出来的火焰动态系统。它没有真实粒子，也没有三维体渲染，而是在一张 RGBA buffer 里保存图像空间的位移场，通过邻域传播、高斯模糊、advection 和 reaction 迭代让场产生持续翻卷。最终画面只是把这个场当作折射/扰动坐标，去采样底图并映射成红橙火焰。 它适合放进教学手册的“反馈模拟如… | [doc](../../01-深读源文档/逐篇分析/lld3z8-Dynamical_Flame.md) |
| 303 | Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader | 4 | advanced | 一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。 | [doc](../../01-深读源文档/逐篇分析/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 489 | single pass CFD / 这是一个单 buffer 的二维流体近似 | 4 | advanced | 这是一个单 buffer 的二维流体近似。它不求压力、不做显式散度清除，而是从上一帧场中估计多尺度局部旋度，把旋度转换成采样位移，再用反馈纹理自平流颜色场。随机方向采样提供统计平均，多尺度循环提供大涡和小涡，中心 motor 提供持续能量。它是“用旋转驱动的自反馈流体纹理”，不是严格物理 CFD。 | [doc](../../01-深读源文档/逐篇分析/MdKXRy-single_pass_CFD.md) |
| 574 | spilled / 用反馈纹理做出的快速黏稠流体 shader | 4 | advanced | 一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形成湿润、黏稠、被搅动的泼洒液体表面。适合学习轻量反馈模拟和“用 shading 放大模拟质感”。 | [doc](../../01-深读源文档/逐篇分析/MsGSRd-spilled.md) |
| 745 | molten bismuth / 自反馈的金属流体表面 shader | 4 | advanced | 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 | [doc](../../01-深读源文档/逐篇分析/WdVXWy-molten_bismuth.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 599 | Satin Flow / 多 buffer 曲率驱动流动纹理 | 反向平流、反馈拖尾与自平流场 | 5 | reference | 94 | [doc](../../01-深读源文档/逐篇分析/Mstczn-Satin_Flow.md) |
| 544 | Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 反向平流、反馈拖尾与自平流场 | 5 | advanced | 93 | [doc](../../01-深读源文档/逐篇分析/MlVfDR-Fluid_Mosaic.md) |
| 347 | Dynamical Flame / 用非线性反馈场做出来的火焰动态系统 | 反向平流、反馈拖尾与自平流场 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/lld3z8-Dynamical_Flame.md) |
| 303 | Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader | 反向平流、反馈拖尾与自平流场 | 4 | advanced | 91 | [doc](../../01-深读源文档/逐篇分析/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 489 | single pass CFD / 这是一个单 buffer 的二维流体近似 | 反向平流、反馈拖尾与自平流场 | 4 | advanced | 89 | [doc](../../01-深读源文档/逐篇分析/MdKXRy-single_pass_CFD.md) |
| 574 | spilled / 用反馈纹理做出的快速黏稠流体 shader | 反向平流、反馈拖尾与自平流场 | 4 | advanced | 86 | [doc](../../01-深读源文档/逐篇分析/MsGSRd-spilled.md) |
| 745 | molten bismuth / 自反馈的金属流体表面 shader | 反向平流、反馈拖尾与自平流场 | 4 | advanced | 86 | [doc](../../01-深读源文档/逐篇分析/WdVXWy-molten_bismuth.md) |

## 9.4 流体压力、散度、旋度与固定子步

理解 advection、divergence、pressure projection、vorticity confinement。

### 要掌握的概念

- 流体压力、散度、旋度与固定子步
- 理解 advection、divergence、pressure projection、vorticity confinement。

### 练习目标

- 在源码中定位“流体压力、散度、旋度与固定子步”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 918 | Wave Propagation Effect / 经典二维水波传播示例 | 3 | tutorial | 一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。 | [doc](../../01-深读源文档/逐篇分析/Xsd3DB-Wave_Propagation_Effect.md) |
| 502 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 5 | advanced | 一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。 | [doc](../../01-深读源文档/逐篇分析/MdSczK-Multistep_Fluid_Simulation.md) |
| 761 | Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟... | 5 | reference | Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。 | [doc](../../01-深读源文档/逐篇分析/wlG3RW-Volumetric_3D_fluid.md) |
| 897 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 3 | tutorial | Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩色背景”基础。 | [doc](../../01-深读源文档/逐篇分析/XlsBDf-Fluid_solver.md) |
| 591 | Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 4 | advanced | 一个带鼠标双涡旋扰动的连续元胞自动机。Buffer A 用 3x3 邻域计算 laplacian、curl 和 divergence 来演化三通道状态；Buffer D 记录上一帧鼠标；拖动时坐标场先被双涡旋 warp，再继续反馈演化，Image pass 把状态 z 分量调色成彩色 viscous fingering。 | [doc](../../01-深读源文档/逐篇分析/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |
| 947 | Viscous Fingering / 流体感连续元胞自动机 shader | 4 | core | 一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。 | [doc](../../01-深读源文档/逐篇分析/Xst3Dj-Viscous_Fingering.md) |
| 184 | Chimera's Breath / 带 vorticity confinement 的实时 2D... | 5 | advanced | 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。 | [doc](../../01-深读源文档/逐篇分析/4tGfDW-Chimera_s_Breath.md) |
| 742 | Lava blaster / Voronoi particle tracking 驱动的熔岩... | 5 | reference | Lava blaster 是一个 Voronoi particle tracking 驱动的熔岩/粒子流体 shader。它用 feedback buffer 传播粒子归属和速度，再从粒子场生成 Gaussian 密度、压力/散度辅助场和涡量可视化，最终把运动涡量渲染成高亮 lava blaster。 | [doc](../../01-深读源文档/逐篇分析/WdtXzs-Lava_blaster.md) |
| 617 | Vein Melter / self-feedback 脉络/枝晶动力系统 | 4 | core | Vein Melter 是一个 self-feedback 脉络/枝晶动力系统。Buffer A 把 xy 当作方向/流场、z 当作 divergence-like 标量，advect 从上一帧 3x3 邻域采样并计算 curl、div、laplacian 和 blur，再用多步循环形成暗红脉络纹理。鼠标可注入扰动，Space 从噪声纹理 reset。它适… | [doc](../../01-深读源文档/逐篇分析/Mtc3Dj-Vein_Melter.md) |
| 694 | Branching Paths / 多 buffer 反馈式分叉路径模拟 | 4 | advanced | 一个多 buffer 反馈式分叉路径模拟。它让每个像素携带最近路径中心和两层强度场，在四个缓冲区间反复扩散、衰减和沿梯度漂移，最后把这些场解释为法线与颜色，生成类似河网、裂缝或黏菌路径的蓝黑分叉结构。 | [doc](../../01-深读源文档/逐篇分析/ts33DS-Branching_Paths.md) |
| 772 | Dry ice 2 / 完整的干冰雾模拟和渲染 demo | 5 | capstone | 一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。 | [doc](../../01-深读源文档/逐篇分析/WlVyRV-Dry_ice_2.md) |
| 840 | Suture Fluid / 二维反馈状态场的假流体系统 | 4 | advanced | 一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。 | [doc](../../01-深读源文档/逐篇分析/XddSRX-Suture_Fluid.md) |
| 276 | Liquid Toy / 这是一个“假流体高度场”范例 | 4 | advanced | 这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习时可以把它看作三层： 1. 状态层：Buffer A 保存会衰减… | [doc](../../01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md) |
| 701 | Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟 | 5 | advanced | 这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressure，Buffer A 把这些力用于多步 advection 和… | [doc](../../01-深读源文档/逐篇分析/tsKXR3-Multiscale_MIP_Fluid.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 918 | Wave Propagation Effect / 经典二维水波传播示例 | 流体压力、散度、旋度与固定子步 | 3 | tutorial | 96 | [doc](../../01-深读源文档/逐篇分析/Xsd3DB-Wave_Propagation_Effect.md) |
| 502 | Multistep Fluid Simulation / 多步二维不可压流体模拟 shader | 流体压力、散度、旋度与固定子步 | 5 | advanced | 95 | [doc](../../01-深读源文档/逐篇分析/MdSczK-Multistep_Fluid_Simulation.md) |
| 761 | Volumetric 3D fluid / 用 cubemap 保存 128^3 体素场的 3D 流体模拟... | 流体压力、散度、旋度与固定子步 | 5 | reference | 95 | [doc](../../01-深读源文档/逐篇分析/wlG3RW-Volumetric_3D_fluid.md) |
| 897 | Fluid solver / 压缩到单 buffer 的流体模拟参考 | 流体压力、散度、旋度与固定子步 | 3 | tutorial | 94 | [doc](../../01-深读源文档/逐篇分析/XlsBDf-Fluid_solver.md) |
| 591 | Viscous Fingering vs Dual Vortex / 带鼠标双涡旋扰动的连续元胞自动机 | 流体压力、散度、旋度与固定子步 | 4 | advanced | 94 | [doc](../../01-深读源文档/逐篇分析/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |
| 947 | Viscous Fingering / 流体感连续元胞自动机 shader | 流体压力、散度、旋度与固定子步 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/Xst3Dj-Viscous_Fingering.md) |
| 184 | Chimera's Breath / 带 vorticity confinement 的实时 2D... | 流体压力、散度、旋度与固定子步 | 5 | advanced | 92 | [doc](../../01-深读源文档/逐篇分析/4tGfDW-Chimera_s_Breath.md) |
| 742 | Lava blaster / Voronoi particle tracking 驱动的熔岩... | 流体压力、散度、旋度与固定子步 | 5 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/WdtXzs-Lava_blaster.md) |
| 617 | Vein Melter / self-feedback 脉络/枝晶动力系统 | 流体压力、散度、旋度与固定子步 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/Mtc3Dj-Vein_Melter.md) |
| 694 | Branching Paths / 多 buffer 反馈式分叉路径模拟 | 流体压力、散度、旋度与固定子步 | 4 | advanced | 91 | [doc](../../01-深读源文档/逐篇分析/ts33DS-Branching_Paths.md) |
| 772 | Dry ice 2 / 完整的干冰雾模拟和渲染 demo | 流体压力、散度、旋度与固定子步 | 5 | capstone | 91 | [doc](../../01-深读源文档/逐篇分析/WlVyRV-Dry_ice_2.md) |
| 840 | Suture Fluid / 二维反馈状态场的假流体系统 | 流体压力、散度、旋度与固定子步 | 4 | advanced | 88 | [doc](../../01-深读源文档/逐篇分析/XddSRX-Suture_Fluid.md) |
| 276 | Liquid Toy / 这是一个“假流体高度场”范例 | 流体压力、散度、旋度与固定子步 | 4 | advanced | 86 | [doc](../../01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md) |
| 701 | Multiscale MIP Fluid / 这是一个实验性多尺度流体模拟 | 流体压力、散度、旋度与固定子步 | 5 | advanced | 86 | [doc](../../01-深读源文档/逐篇分析/tsKXR3-Multiscale_MIP_Fluid.md) |

## 9.5 反应扩散、元胞自动机与邻域迭代

用局部邻域规则迭代标量/离散状态并控制稳定性。

### 要掌握的概念

- 反应扩散、元胞自动机与邻域迭代
- 用局部邻域规则迭代标量/离散状态并控制稳定性。

### 练习目标

- 在源码中定位“反应扩散、元胞自动机与邻域迭代”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 689 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 5 | reference | Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。 | [doc](../../01-深读源文档/逐篇分析/tlX3zs-Lattice_Reaction.md) |
| 601 | Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 4 | core | Raymarched reaction-diffusion 可作为“2D 模拟纹理驱动 3D SDF”的清晰模板。复刻时可以先只做 buffer 的 x/y 两通道反馈，确认反应扩散图案能稳定演化，再把它映射到球、地形或角色表面做位移。 | [doc](../../01-深读源文档/逐篇分析/MstXWS-Raymarched_reaction-diffusion.md) |
| 932 | Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 4 | core | 一个两 pass 自反馈反应扩散 shader。Buffer A 把当前值和模糊值分别存在不同通道，用邻域模糊、噪声和梯度反馈更新图案；Image pass 再把模拟场转成带高光的彩色细胞纹理。 | [doc](../../01-深读源文档/逐篇分析/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| 144 | Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 5 | advanced | 一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。 | [doc](../../01-深读源文档/逐篇分析/4sK3RD-Rock-Paper-Scissor-4D.md) |
| 45 | expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例 | 4 | advanced | 这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜组织和湿润裂纹的图案。 | [doc](../../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md) |
| 799 | Paint streams / 像素粒子追踪的保守颜料流 shader | 4 | advanced | 一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 encode / decode 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过邻域 reintegration 把移动后的粒子贡献重新分配回网格，Buffer B 根据压力、重力、鼠标和边界推进速度… | [doc](../../01-深读源文档/逐篇分析/WtfyDj-Paint_streams.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 689 | Lattice Reaction / 短代码但结构清晰的多 pass 反应扩散样本 | 反应扩散、元胞自动机与邻域迭代 | 5 | reference | 95 | [doc](../../01-深读源文档/逐篇分析/tlX3zs-Lattice_Reaction.md) |
| 601 | Raymarched reaction-diffusion / Raymarched reaction-diffusion 可... | 反应扩散、元胞自动机与邻域迭代 | 4 | core | 92 | [doc](../../01-深读源文档/逐篇分析/MstXWS-Raymarched_reaction-diffusion.md) |
| 932 | Reaction Diffusion - 2 Pass / 两 pass 自反馈反应扩散 shader | 反应扩散、元胞自动机与邻域迭代 | 4 | core | 91 | [doc](../../01-深读源文档/逐篇分析/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| 144 | Rock-Paper-Scissor-4D / 四通道循环反应扩散反馈系统 | 反应扩散、元胞自动机与邻域迭代 | 5 | advanced | 90 | [doc](../../01-深读源文档/逐篇分析/4sK3RD-Rock-Paper-Scissor-4D.md) |
| 45 | expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例 | 反应扩散、元胞自动机与邻域迭代 | 4 | advanced | 86 | [doc](../../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md) |
| 799 | Paint streams / 像素粒子追踪的保守颜料流 shader | 反应扩散、元胞自动机与邻域迭代 | 4 | advanced | 83 | [doc](../../01-深读源文档/逐篇分析/WtfyDj-Paint_streams.md) |

## 9.6 粒子状态更新、邻域与屏幕贡献

学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。

### 要掌握的概念

- 粒子状态更新、邻域与屏幕贡献
- 学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。

### 练习目标

- 在源码中定位“粒子状态更新、邻域与屏幕贡献”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 792 | My virtual slime molds / 二维黏菌反馈系统 | 5 | reference | My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。 | [doc](../../01-深读源文档/逐篇分析/WtBcDG-My_virtual_slime_molds.md) |
| 787 | Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 5 | advanced | 一个粒子-流体-黏菌混合的多 buffer 生命涌现模拟。它把位置、速度和质量打包在纹理中，先保守搬运密度，再用压力梯度与 slime-mold 感知力更新速度，随后平滑密度并平流颜色，最终把密度场映射成蓝色有机纹理。 | [doc](../../01-深读源文档/逐篇分析/Wt2BR1-Emergence_of_life.md) |
| 711 | Everflow / 保守粒子重积分 / SPH-like 流体案例 | 5 | reference | Everflow 是一个保守粒子重积分 / SPH-like 流体案例。Common 用 pack/unpack、encode/decode 把粒子局部位置和速度压进 float；Buffer A 做 reintegration，Buffer B 根据压力、边界和鼠标力更新速度，Buffer C 汇总 density，Image pass 根据 densi… | [doc](../../01-深读源文档/逐篇分析/ttBcWm-Everflow.md) |
| 33 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 5 | advanced | 一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。 | [doc](../../01-深读源文档/逐篇分析/3ty3Dy-Crowdy_waves_2.md) |
| 295 | Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 3 | core | 一个 feedback motion blur 的魔法粒子 shader。主粒子沿三项 harmonic 曲线运动，普通粒子从历史轨迹中出生并受随机偏移和重力影响，所有粒子以八芒星亮度核绘制，再通过 buffer 反馈形成彩色拖尾。 | [doc](../../01-深读源文档/逐篇分析/ld3GWS-Magic_Particles_Multi-Pass.md) |
| 483 | Synaptic / 3D 粒子反馈光轨 shader | 4 | core | 一个 3D 粒子反馈光轨 shader。Buffer A 在纹理中保存粒子速度和位置，让粒子在随机扰动与中心吸引之间运动；Buffer B 把 3D 粒子投射到相机 ray 上，多次绘制每帧位移并累积历史反馈，形成类似神经突触或能量爆发的绿色放射轨迹。 | [doc](../../01-深读源文档/逐篇分析/MdG3Dd-Synaptic.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 792 | My virtual slime molds / 二维黏菌反馈系统 | 粒子状态更新、邻域与屏幕贡献 | 5 | reference | 95 | [doc](../../01-深读源文档/逐篇分析/WtBcDG-My_virtual_slime_molds.md) |
| 787 | Emergence of life / 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 粒子状态更新、邻域与屏幕贡献 | 5 | advanced | 94 | [doc](../../01-深读源文档/逐篇分析/Wt2BR1-Emergence_of_life.md) |
| 711 | Everflow / 保守粒子重积分 / SPH-like 流体案例 | 粒子状态更新、邻域与屏幕贡献 | 5 | reference | 92 | [doc](../../01-深读源文档/逐篇分析/ttBcWm-Everflow.md) |
| 33 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 粒子状态更新、邻域与屏幕贡献 | 5 | advanced | 91 | [doc](../../01-深读源文档/逐篇分析/3ty3Dy-Crowdy_waves_2.md) |
| 295 | Magic Particles Multi-Pass / feedback motion blur 的魔法粒子 shader | 粒子状态更新、邻域与屏幕贡献 | 3 | core | 90 | [doc](../../01-深读源文档/逐篇分析/ld3GWS-Magic_Particles_Multi-Pass.md) |
| 483 | Synaptic / 3D 粒子反馈光轨 shader | 粒子状态更新、邻域与屏幕贡献 | 4 | core | 90 | [doc](../../01-深读源文档/逐篇分析/MdG3Dd-Synaptic.md) |

## 9.7 网格波、布料与约束物理

用固定网格和多子步更新位移、速度、弹簧或波动状态。

### 要掌握的概念

- 网格波、布料与约束物理
- 用固定网格和多子步更新位移、速度、弹簧或波动状态。

### 练习目标

- 在源码中定位“网格波、布料与约束物理”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 55 | 2D Cloth / 极简 2D Verlet 布料模拟 | 3 | tutorial | 一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。 | [doc](../../01-深读源文档/逐篇分析/4dG3R1-2D_Cloth.md) |
| 145 | Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 5 | reference | Bloody 可以作为“外部媒体驱动的 2D 波动方程，再提升成 3D 液面”的案例。复刻时可以先做 x=height, y=external force 的反馈 buffer，再用固定相机 raymarch 高度图；如果不需要视频素材，可以把 d_vid 替换成程序噪声、鼠标笔刷或音频能量。 | [doc](../../01-深读源文档/逐篇分析/4sKGWw-Bloody.md) |
| 528 | curtain and ball / 多 buffer 布料物理实验 | 5 | advanced | 一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。 | [doc](../../01-深读源文档/逐篇分析/MldXWX-curtain_and_ball.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 55 | 2D Cloth / 极简 2D Verlet 布料模拟 | 网格波、布料与约束物理 | 3 | tutorial | 92 | [doc](../../01-深读源文档/逐篇分析/4dG3R1-2D_Cloth.md) |
| 145 | Bloody / Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 网格波、布料与约束物理 | 5 | reference | 91 | [doc](../../01-深读源文档/逐篇分析/4sKGWw-Bloody.md) |
| 528 | curtain and ball / 多 buffer 布料物理实验 | 网格波、布料与约束物理 | 5 | advanced | 90 | [doc](../../01-深读源文档/逐篇分析/MldXWX-curtain_and_ball.md) |

## 9.8 Jump Flood、距离变换与并行图像算法

理解步幅递减、邻域传播、最近种子和 GPU 并行图算法。

### 要掌握的概念

- Jump Flood、距离变换与并行图像算法
- 理解步幅递减、邻域传播、最近种子和 GPU 并行图算法。

### 练习目标

- 在源码中定位“Jump Flood、距离变换与并行图像算法”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 166 | Jump Flooding / 这是一个把二维 mask 变成近似距离场的多 Pass 算法演示 | 4 | advanced | 这是一个把二维 mask 变成近似距离场的多 Pass 算法演示。它不直接传播距离，而是在每个像素保存“目前已知的最近种子坐标”，经过从大到小的跳跃传播后，再从这个坐标求距离、方向或轮廓。它是字体 SDF、UI 外发光、二维边界效果和 Voronoi 最近点场的重要基础。 | [doc](../../01-深读源文档/逐篇分析/4syGWK-Jump_Flooding.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 166 | Jump Flooding / 这是一个把二维 mask 变成近似距离场的多 Pass 算法演示 | Jump Flood、距离变换与并行图像算法 | 4 | advanced | 95 | [doc](../../01-深读源文档/逐篇分析/4syGWK-Jump_Flooding.md) |
