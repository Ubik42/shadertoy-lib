# Neon World

```yaml
id: MlscDj
name: Neon World
author: zguerrero
source_url: https://www.shadertoy.com/view/MlscDj
local_folder: assets/love-top-1000/000230-MlscDj-Neon_World
render_sample: artifacts/render-samples/MlscDj-Neon_World.png
deep_status: reviewed_visual_and_code
```

## 简介

一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒子、平面和 tunnel 距离场组成高速透视空间，再通过反射 raymarch、伪面积光、AO、曲率和后期模糊生成蓝白能量隧道效果。

## 视觉理解

截图是高速穿越蓝白霓虹通道的画面。两侧有柱体和重复墙面，中央透视线被大量发光线条拉长，画面有反射、色差和运动模糊式的拖影，像科幻能量隧道。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是主 raymarch。`distfunc` 通过 `opRep` 重复空间，并把 cylinder、sphere、box、plane 和 `tunnel` 组合成连续通道。`rayMarch` 找到最近表面，`rayMarchReflection` 沿反射方向再追一次距离场。`AOandFakeAreaLights` 用法线方向的多次采样近似 AO 和面积光，`norcurv` 还会估计曲率，让边缘发亮。

材质和灯光由 `color`、`lighting` 和 `finalColor` 组织，命中 id 决定是墙体还是霓虹灯。Buffer B/Image 做后期合成，叠加模糊与色彩增强。整体不是贴图隧道，而是重复距离场和反射 raymarch 组合出的霓虹空间。

### 教学拆解建议

- 教学书中和 Descent 3D 对照：重复 SDF 隧道 vs grid marching 城市。
- 可补主 pass alpha 如何服务后期 glow/motion blur 的说明。
- 前端标签建议补 neon-tunnel、repeated-sdf-corridor、reflective-raymarch、post-motion-blur。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒子、平面和 tunnel 距离场组成高速透视空间，再通过反射 raymarch、伪面积光、AO、曲率和后期模糊生成蓝白能量隧道效果。

学习要点：
- Buffer A 的 `distfunc` 用 `opRep` 重复圆柱、灯带、sphere、tube、plane 和 tunnel，构成无限感霓虹走廊。
- 返回值不只是距离，还带材质 id、灯体/发光量和遮蔽信息；灯带和墙体在同一个距离场中通过 id 区分。
- `rayMarchReflection` 做一次短步反射，虽然不是完整路径追踪，但能显著增强金属/玻璃通道的二次深度。
- `AOandFakeAreaLights` 和 `norcurv` 用额外采样给圆柱、边缘和灯带增加伪面积光、AO 与曲率高光。
- 最终高速感很大一部分来自 Buffer B/Image 的径向模糊、历史拖影、扫描线、色偏、grain 和 vignette，不能只复刻几何。

练习方向：
- 用 `opRep` 先搭重复走廊，圆柱、墙面、灯带、sphere、tube 和 tunnel plane 都从同一距离函数返回 distance/id/emission；调试时显示 cell index、局部坐标和对象 id，确认无限通道结构稳定。
- 把材质数据拆成 albedo、roughness/reflectance、emission、occlusion 几个通道，只输出 id 与 emission mask 检查灯带、墙体和结构件是否在同一距离场里分层清楚。
- 增加一次低步数反射 raymarch，分别保存无反射、只环境反射、二次 raymarch 反射三张图；观察少量反射采样如何显著增强金属/玻璃走廊的深度。
- 加入 `AOandFakeAreaLights`、`norcurv` 曲率高光和边缘遮蔽，单独查看圆柱轮廓、灯带边缘和墙面拐角；记录额外采样成本与清晰度收益。
- 把主 pass 的 alpha/emission 交给后期做径向模糊、历史拖影、扫描线、色偏、grain 和 vignette；用开关对照说明高速霓虹感很大一部分来自后期链路，而不是几何本身。
- 教学手册里和 Descent 3D、grid-marching 城市类案例对照：本例重点是 repeated SDF corridor、反射 raymarch 和后期速度感，适合拆成“几何层/光照层/后期层”三段学习。
- 增加 repeated SDF corridor debugger。显示 `opRep` cell id、局部坐标、对象 id、distance/emission/occlusion 返回值，确认通道结构来自重复距离场而不是贴图。
- 做反射二次 march 面板。记录 primary hit、反射方向、二次命中对象、反射距离和贡献颜色，比较关闭反射、环境假反射和真实二次 march 的空间深度。
- 建主 pass 到后期的数据桥。单独输出 Buffer A 的 color、alpha/emission、fog、curvature/AO，再显示 Buffer B 如何用这些通道做径向模糊和历史拖影。
- 做速度感剥离。固定几何相机，只开后期；关闭后期只看几何；二者都开，比较高速感到底来自相机、发光结构还是历史模糊。
- 前端展示建议：提供 geometry/id、emission alpha、reflection ray、AO/curvature、post blur/history 和 final 三段式视图。

## 其他信息

### 可复用技巧

- `opRep` 重复空间适合制作无限通道、柱廊和科幻走廊。
- 命中 id 可以把灯带和墙体材质在同一个距离场里区分开。
- 反射二次 raymarch 即使采样很少，也能显著增强金属/玻璃通道的深度。
- 曲率项能让圆柱和边缘在霓虹场景里更有轮廓。

### 局限

- 源码中未看到明确许可声明。
- 视觉高度依赖后期模糊和高亮，静态几何本身相对简单。
- 分类时应标为 neon tunnel / repeated SDF corridor / reflective raymarch。

### 二次复查记录

Neon World 是“重复 SDF 霓虹通道加后期拖影”的典型样本。它不是贴图隧道，也不是导入模型，而是在距离场里重复圆柱、盒子、平面和 tunnel 结构，再用反射 raymarch 与后期模糊把简单几何扩展成高速科幻空间。教学定位应是 repeated SDF corridor / neon post-processing。

Buffer A 是主场景。`distfunc` 通过 `opRep` 把空间折成周期走廊，并组合 cylinders、tube、walls、lights 和 tunnel planes。返回的 `vec4` 不只包含距离，还包含材质 id、发光强度和遮蔽信息；当 `lightsGeom < epsilon` 时会标成灯体。`rayMarch` 走 100 步命中主表面，`rayMarchReflection` 再沿反射方向走 30 步，让墙面和柱体拥有金属/玻璃式二次深度。

光照层使用多个近似技巧。`AOandFakeAreaLights` 沿法线方向采样三次，组合 AO 与伪面积光；`norcurv` 用 tetra offset 同时估算法线和曲率，让弯曲边缘更容易吃到高光。雾和发光通过 `dist.z`、`fog` 与 alpha 输出给后期，说明这个 shader 的亮度结构从主 pass 就为模糊链路做了准备。

Buffer B 以主 pass 为输入做径向模糊和跨帧运动拖影：模糊中心随时间摆动，上一帧 alpha 混入形成 persistent glow，并把拖影转成蓝色光。Image pass 再加入扫描线、轻微横向色偏、vignette、滚动 grain 和 pow 增强。最终的“高速穿越感”很大一部分来自后期，而不是几何本身。

独特亮点是它把 SDF 通道、反射、伪面积光和屏幕后期串成一个完整效果。学习时可以把 Buffer A 当作空间生成教材，把 Buffer B/Image 当作霓虹后期教材；两者缺一，最终质感都会明显下降。

### 质量审计记录

审计结论：这篇应归入 repeated SDF corridor / reflective raymarch / neon post pipeline。它的高速感来自“重复 SDF 空间 + 反射二次 march + 历史拖影/径向模糊”组合，不能只按霓虹截图做风格标签。

教学手册中建议把 Buffer A 和后期分开讲：`distfunc` 使用 `opRep` 重复圆柱、灯带、sphere、tube、plane 和 tunnel，返回距离、灯体 id、发光量与遮蔽项；主 march 100 步、反射 march 30 步，`AOandFakeAreaLights` 和 `norcurv` 分别提供伪面积光、AO、曲率高光。Buffer B 围绕运动中心做 5 次径向模糊，并把上一帧 alpha 混入形成 persistent glow；Image 再加扫描线、色偏、grain、vignette 和 pow 强化。

质量边界：源码未见明确许可证。教学上应突出后期对最终质感的贡献：如果只复刻距离场几何，画面会少掉大部分速度感和能量光迹。
