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

### 当前代码阅读

这个 shader 的重点是 textureless：`getMaterialColor` 用大量 `onRect`、`onCircle`、`onLine`、bevel 和 hash 直接生成砖墙、蓝门、木墙、门框、旗帜等材质图案，没有外部贴图。`getObjectColor` 用同类 2D 图形函数生成灯等 sprite。

空间结构由 `isWall`、`isDoor`、`isObject` 和 `map` 在 2D 网格上判断。`castRay` 沿 xz 平面做格子穿越，遇到墙或门后用命中面法线和局部 uv 调用 `getColorForPosition`，对象则用 `intersectSprite` 做 billboard 相交。`path` 让相机按房间节奏移动。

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

### 二次复查记录

Wolfenstein 3D 是“2.5D grid raycaster + 程序贴图”的强教学条目。它不是 SDF，也不是三角网格 rasterization，而是早期 FPS 常用的二维网格穿越：相机在 xz 平面中移动，每个像素发一条射线，逐格寻找墙、门或 billboard sprite，再用命中面局部 uv 画出材质。

`castRay` 是 DDA 风格核心。它从 `floor(ro)` 得到当前 cell，`ri=1.0/rd` 与 `rs=sign(rd)` 算出到下一个 x/z 网格面的距离 `dis`；循环里用 `mm=step(dis.xyz, dis.zyx)` 选择先跨过的轴，推进 `pos`。一旦 `map(pos.xz)` 判断该格有墙或对象，就计算命中距离 `t` 和法线 `-mm*sign(rd)`，交给 `getColorForPosition` 生成颜色。

材质是第二个重点。`getMaterialColor` 没有纹理采样，而是把 uv 量化到 64x64 像素，用 `onRect/onCircle/onLine/addBevel/addKnob` 画砖墙、蓝门、木墙、门框、旗帜和牢门，再用 32 级量化/棋盘抖动强化复古 palette。`getObjectColor` 用同样方法画 lamp sprite；`intersectSprite` 把 sprite 当作面向相机的线段 billboard。

路径 `path(time)` 按房间节奏移动，相机 look-at 取未来一点，`rdcenter` 还加入轻微 roll。教学手册应把它作为“现代 shader 复刻早期渲染管线”的案例：核心不是美术复杂度，而是 DDA、局部 uv、程序贴图和 billboard 的组合。源码 CC BY-NC-SA 4.0，且 Wolfenstein 视觉元素涉及既有 IP，公开复用需要特别注意。

### 质量审计记录

审计结论：这篇应作为 2.5D grid raycaster / procedural retro texture 的教学案例。它复刻的是早期 FPS 的二维网格射线穿越和局部 UV 贴图思路，不是 SDF、mesh rasterization 或现代 deferred 管线。

教学手册中建议把 `castRay` 单独图解：从 `floor(ro)` 找当前格，`ri/rs/dis` 记录到下一个网格面的距离，循环中用 `step(dis.xyz, dis.zyx)` 选择跨轴，命中 `isWall/isDoor/isObject` 后用局部命中坐标生成材质。`getMaterialColor` 的 `onRect/onCircle/onLine/addBevel` 展示了如何不用贴图画出蓝门、木墙、旗帜、门框和低色阶抖动；`intersectSprite` 则处理 lamp/door 这类 billboard。

质量边界：源码为 CC BY-NC-SA 4.0，且 Wolfenstein 3D 视觉元素涉及 id Software 既有 IP。知识库可以讲 raycaster 和程序贴图结构，公开复用时应替换主题和美术符号。
