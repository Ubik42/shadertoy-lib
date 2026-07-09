# maze worms / graffitis 3c

```yaml
id: Xs2cRD
name: "maze worms / graffitis 3c"
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Xs2cRD
local_folder: assets/love-top-1000/000170-Xs2cRD-maze_worms_graffitis_3c
render_sample: artifacts/render-samples/Xs2cRD-maze_worms_graffitis_3c.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的大量彩色小圆点和短轨迹，局部已经长成螺旋/迷宫状。画面没有传统几何场景，重点是 feedback buffer 中逐帧生长出来的“虫群涂鸦”。

## 代码理解

两 pass：Image 只把 Buffer A 复制到屏幕；Buffer A 是全部逻辑。`iChannel0` 读上一帧 buffer，第一行像素存储最多 `N=100` 条 worm 的头部状态：`P.xy` 是位置，`P.z` 是朝向，`P.w` 是激活/寿命标记。初始化时用 `rnd(U.x)` 把头分散到画布中间，并避开已经被占据的像素。

普通像素先读取上一帧颜色，再遍历所有头部，用 `smoothstep(r,0,length(P.xy-U))` 在当前位置累加彩色圆头。第一行像素执行“头部程序”：从当前方向 `P.z-1.6` 开始扫描角度，检查 `P.xy+(r+2)*CS(a)` 是否撞到已有轨迹，找到可走方向后前进一步；如果前方已经被占据则让该头失活。`T(R).x==0` 的分支用于窗口尺寸变化时重新写边界和清空状态。

## 重写简介

一个极简 feedback automata shader。它把 buffer 的首行当作 worm 状态表，其余区域当作轨迹画布，每帧根据局部碰撞检测推进 100 条彩色 worm，最终形成类似迷宫、涂鸦和细胞生长的图案。

## 可复用技巧

- 用少量像素当作状态内存，可以在纯 shader 里维护 agent 位置、方向和生命周期。
- 自反馈 buffer 同时承担“世界占用图”和“可视输出”，适合做生长/绘画类模拟。
- 头部方向扫描比全局寻路便宜很多，能用很短代码做避障。
- 用窗口边界像素初始化占用场，可以自然限制 agent 不跑出画布。

## 局限

- 结果强依赖上一帧 buffer，首次运行、resize 或 renderer feedback 行为不同都会改变图案。
- 状态表写在 `U.y==.5` 这一行，移植到不同坐标/整数像素规则时要小心。
- 这是视觉 automata，不保证 worm 分布均匀或长期稳定。

## 二次复查记录

这条应放进“feedback buffer 作为状态内存”章节。Buffer A 同时扮演三种角色：第一行像素存 worm 状态，其他像素存轨迹占用和颜色，上一帧纹理 `iChannel0` 是下一帧的世界。`T(R).x==0` 用于检测初始化或 resize，然后写边界占用，避免 agent 跑出画布。

状态编码非常紧凑。第 `x` 个 head 存在 `(x,.5)` 这个像素里，`P.xy` 是当前位置，`P.z` 是方向，`P.w` 是激活/寿命。普通像素遍历所有 `N=100` 个 head，如果活跃就用 `smoothstep(r,0,length(P.xy-U))` 画彩色圆头并留下轨迹。

第一行的 head program 则执行行为逻辑：从 `P.z-1.6` 开始按 `da=.1` 扫角度，查询前方 `T(P.xy+(r+2.)*CS(a)).w` 是否已有占用，找到合适方向后前进一步；如果前方全被挡住就把 `O.w=0` 让 worm 失活。手册中应把它作为纯 shader agent/automata 的简洁样板。

## 后续复查重点

- 标签建议：feedback simulation、agent state、worm growth、state pixels、occupancy buffer、procedural graffiti。
- 手册中应画出第一行状态表和画布占用图的内存布局。
- 前端预览要注意 feedback pass 和 resize 行为，否则图案会和原始运行差异较大。

## 质量审计记录

审计结论：这条应归入“feedback buffer 作为 GPU 状态内存”的核心案例。它不是粒子系统，也不是普通后处理反馈；Buffer A 的首行像素就是 agent 状态表，其余像素是世界占用图和最终画布。

教学拆解建议把内存布局画出来。`T(U)` 读取上一帧 Buffer A；`U.y==.5` 的前 100 个像素存 worm head，`P.xy` 是位置、`P.z` 是朝向、`P.w` 是激活/寿命；普通像素则读取旧颜色并遍历所有 head，把活跃头部画成彩色圆点，同时把轨迹留在 buffer 中。

行为逻辑很短但有效。head program 从 `P.z-1.6` 开始按 `da=.1` 扫角度，查询前方占用 `T(P.xy+(r+2.)*CS(a)).w`，找到可走方向后前进一步；若前方被挡住则 `O.w=0` 失活。`T(R).x==0` 分支用于初始化/resize，写边界占用防止 worm 出界。

质量边界：结果强依赖上一帧反馈、初始化时刻和 resize 行为，`rnd` 还使用 `iDate.w` 作为随机种子，因此每次运行图案都可能不同。源码没有明确许可证声明，适合作为反馈状态技术学习案例。
