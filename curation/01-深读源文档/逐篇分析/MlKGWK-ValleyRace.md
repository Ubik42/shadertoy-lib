# ValleyRace

```yaml
id: MlKGWK
name: ValleyRace
author: kuvkar
source_url: https://www.shadertoy.com/view/MlKGWK
local_folder: assets/love-top-1000/000140-MlKGWK-ValleyRace
thumbnail: assets/love-top-1000/000140-MlKGWK-ValleyRace/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input_motion_blur
```

## 简介

ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。

## 视觉理解

ValleyRace 是 Star Wars pod-racing 风格的峡谷高速追逐场景：低机位沿黄色沙地峡谷飞行，前方有小型 UFO/飞船，岩壁有水平层纹和运动模糊。它不是太空/建筑类，而是“程序化峡谷地形 + 飞船 SDF + 追逐镜头”的实时渲染实验。

原始标签包括：ufo, valley。

原始描述线索：Star-wars inspired valley racing scene. There's still some aliasing I might fix but I don't think it's too bad.

这篇适合作为高速飞行、峡谷地形、程序飞船、相机路径和 motion blur 的组合参考。缩略图中最重要的是速度感：弯曲峡谷、贴地视角、前方飞船、柔化后处理共同完成。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Buffer A 主渲染 + Buffer B 运动模糊/稳定 + Image 调色，复杂度为 medium-high。Buffer A 负责场景几何、相机、天空和部分运动数据；Buffer B 根据上一帧/当前相机方向做多点采样；Image 做 smoothstep、噪声和 gamma。

主要技术归类为：procedural canyon terrain、SDF spaceship、raymarching/height-field hybrid、texture-driven fbm terrain、triplanar texture、cubemap reflection、camera path choreography、motion blur buffer、postprocess grading。

- GLSL 行数：886
- GLSL 字节数：24839
- 主要函数名：`_mapEnv`, `checkCamStill`, `doEnv`, `doShip`, `doSky`, `fbm`, `fbmHI`, `fbmLO`, `getCamCurvature`, `getCamDirection`, `getCamPos`, `getCamRotation`, `getCurvature`, `getMapHeight`, `getPathOffset`, `getShipDirection`, `getShipPos`, `getShipRoll`, `getShipRotation`, `getShipVelocity`, `getTexColor`, `grad`, `gradEnv`, `groundDetail`, `lobe`, `lookat`, `mainImage`, `map`, `mapEnv`, `mapEnvLO`, `pmin`, `polar`, `rand`, `repeatPolarAngle`, `rotx`, `roty`, `rotz`, `sdBox`, `shadowEnv`, `smin`, `tex3D`, `traceBox`, `traceQuad`, `traceShip`, `transpose`

- bufferReads: 0
- textureSamples: 18
- loops: 6
- noiseMentions: 5
- raymarchMentions: 0
- sdfMentions: 14
- lightingMentions: 2
- derivativeMentions: 5

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 2:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>3:cubemap /media/a/94284d43be78f00eb6b298e6d78656a1b34e2b91b34940d02f1ca8b22310e8a0.png<br>1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

核心链路：

- 飞船部分：`map` 用极坐标和 `repeatPolarAngle` 重复楔形空间，再用 box/sphere-like SDF 混合出飞碟主体；`traceBox` 先做包围盒求交，`traceShip` 再在盒内少量步进。
- 飞船材质：`traceShip` 根据局部坐标划分玻璃、黄色条纹、底部和引擎区域，采样 `iChannel2` 做 bump/磨损，采样 cubemap `iChannel3` 做反射。
- 峡谷部分：`getPathOffset(x)` 控制弯曲路径，`getMapHeight(x)` 控制高度起伏，`mapEnv`/`mapEnvLO` 用纹理 fbm 和 `groundDetail` 扭曲地形，再交给 `doEnv` raymarch。
- 地面材质：`tex3D(iChannel1, closestPos * 0.15, g)` 做三平面贴图，叠加 sand tint、层纹、阴影和曲率亮化，形成峡谷岩壁/沙地层次。
- 相机/飞船编排：`g_camT = 100 + mod(iTime,900)*10`，`getCamPos`、`getShipPos`、`getCamDirection` 让相机沿路径追随飞船；`checkCamStill` 在序列中切换固定/驾驶镜头。
- 天空：`doSky` 在高空平面上采样噪声纹理做云，只有没有命中地形/飞船且 ray 朝上时才绘制。
- 运动模糊：Buffer A 在底部像素存上一帧/当前帧相机方向和 look-at 矩阵；Buffer B 读取这些数据，把当前图像沿方向差做多次偏移采样；Image pass 再做最终调色、颗粒和 gamma。

### 教学拆解建议

- 前端分类应改为 terrain/flythrough/vehicle，而不是 space 或 architecture。
- 本地预览要确认 Buffer B 的 motion blur 是否生效；静态截图无法完全体现这篇的速度感。
- 可和 Desert Passage II 对照：两者都是路径 flythrough，但一个重 cubemap 预计算岩洞，一个重实时峡谷+飞船+运动模糊。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。

学习要点：
- 速度感来自路径同步：`getPathOffset` 同时影响峡谷、相机和飞船位置，让追逐镜头、地形弯曲和目标物运动一致。
- 飞船是局部 SDF：先 `traceBox` 做包围盒求交，再在盒内 `traceShip` 少量步进，避免把全场景都做高精度 SDF。
- 极坐标重复和局部坐标适合构造 UFO 圆盘、涡轮、黄色条纹和径向部件。
- 峡谷用纹理 fBM、三平面贴图、层纹和曲率亮边构造，属于路径驱动地形而非通用物理地形。
- Buffer A 底部像素保存相机方向/矩阵，Buffer B 据此做屏幕空间 motion blur；本地渲染不能裁掉这些数据像素。

练习方向：
- 第一阶段写 `getPathOffset` 曲线，让地形中心线、相机位置和目标物都读同一个 offset。验证路径同步：地形弯曲、飞船飞行和镜头追随应该像同一个赛道上的三个系统。
- 第二阶段做局部 UFO：box/capsule/sphere 组合后用极坐标重复生成圆盘细节。先在局部坐标里输出部件 id，再加条纹、玻璃和引擎色。
- 第三阶段给 UFO 加包围盒预检，只有 ray 进入盒内才做局部 SDF march。小目标在大地形场景里不应拖慢整屏，包围盒求交是实用局部物体优化。
- 第四阶段给峡谷写低频高度和高频层纹两级 map，先快速接近，再做 detail steps。对比只用高精度 map 和分层 map 的步数、aliasing 和速度感差异。
- 第五阶段在 Buffer A 底部像素写当前/上一帧相机方向，再在 Buffer B 用方向差做多次偏移采样。调试时要把这些数据像素可视化。
- 第六阶段分别关闭 motion blur、飞船、峡谷层纹、三平面贴图和后期颗粒，观察速度感来自哪几层。
- 第七阶段做本地 renderer 约束测试：确认底部数据像素没有被裁剪、缩放或覆盖，否则 motion blur 会读错相机状态。
- 第八阶段写清它是路径驱动飞行场景，不是通用飞行物理或真实峡谷模拟；核心是路径同步、局部 SDF 物体和后期速度感。
- 增加路径同步示意。把峡谷中心线、相机位置、飞船位置、目标 look-at 和地形 offset 画在同一张俯视图里，验证所有系统确实共享 `getPathOffset`。
- 做局部飞船 SDF 部件表。列出圆盘、玻璃、黄色条纹、底部、引擎和反射材质的局部坐标、SDF primitive、material id 与 cubemap/纹理依赖。
- 做峡谷分层采样图。分别输出低频 `mapEnvLO`、高频 `mapEnv`、groundDetail、triplanar texture、curvature highlight 和 shadow，解释多级地形为何比单一噪声更像高速峡谷。
- 做 motion blur 数据像素检查器。直接显示 Buffer A 底部存储的当前/上一帧方向、look-at 矩阵和深度 alpha，再展示 Buffer B 的采样偏移向量。
- 前端学习页建议把它放在“路径 flythrough 场景”而不是普通地形：同步展示 path debug、ship local SDF、terrain layer、motion blur 和 final racing shot。

### 学习拆解与前端展示补充

- 这篇应作为路径驱动 flythrough 场景。前端要用俯视图同时显示峡谷中心线、相机、飞船、look-at、地形 offset 和当前时间。
- 飞船局部 SDF 要单独拆：包围盒命中、局部坐标、极坐标重复、圆盘/玻璃/条纹/引擎部件、cubemap 反射和纹理 bump。
- 峡谷要分层显示：`mapEnvLO`、`mapEnv`、groundDetail、triplanar texture、层纹、曲率亮边、shadow 和最终地形。
- Motion blur 必须有数据像素检查器：Buffer A 底部像素、当前/上一帧相机方向、look-at 矩阵、深度 alpha、Buffer B 采样偏移。
- 前端展示建议：做成“ValleyRace 路径竞速场景页”，包含 path 同步图、ship local SDF、terrain layer、motion blur 状态像素、关闭层对照和纹理/cubemap 依赖提示。

## 其他信息

### 可复用技巧

- 高速飞行场景可以先写 `getPathOffset`，让地形、相机和目标物都围绕同一条路径同步。
- 飞船这类小物体可用包围盒先裁剪，再做局部 SDF raymarch，成本比全场景高精度 SDF 低。
- 极坐标重复适合做圆盘/UFO/涡轮等径向重复形体。
- 用 Buffer A 的少量像素存相机方向/矩阵，再让 Buffer B 做屏幕空间采样，是 Shadertoy 风格 motion blur 的实用模式。
- 三平面贴图 + 纹理 fbm + 层纹可以快速做出峡谷岩壁，不需要真实 mesh。

### 局限

- 地形高度和飞船路径是程序写死的镜头演出，不是通用飞行游戏物理。
- 依赖纹理和 cubemap 输入；缺少这些资源时地形噪声、飞船磨损和反射都会变弱。
- motion blur 依赖 Buffer A 底部像素存储相机数据，本地渲染器需要保留这些特殊像素，不能随意裁剪。
- 作者也提到仍有 aliasing；高速低机位下岩壁和地面高频纹理容易闪烁。

### 二次复查记录

这篇适合放在“路径驱动飞行场景 / 多 pass motion blur”的章节。它最值得学的不是单个峡谷 SDF，而是同一条路径如何同时约束地形、飞船、相机和后处理，让画面具有持续追逐感。

路径系统从 `getPathOffset(x)` 开始。峡谷地形在 `_mapEnv()` 里先把 `rp.z += getPathOffset(rp.x)`，相机 `getCamPos()` 和飞船 `getShipPos()` 也都按这个 offset 修正 z 坐标。这样地形弯曲、镜头前进和飞船位置天然同步。

飞船是局部 SDF，小而精。`map()` 先把点变换到飞船局部空间，再把 xz 转极坐标，用 `repeatPolarAngle()` 做扇形重复，主要体块是 box、第二 box 和 sphere-like 形体混合。`doShip()` 先 `traceBox()` 做包围盒求交，只在盒内调用 `traceShip()` 的 25 步局部 raymarch。

峡谷用 `_mapEnv()` 做负空间：根据层高、倾斜和路径曲率构造两侧岩壁，再用 `fbm`、`groundDetail()`、三平面贴图和 `shadowEnv()` 加层纹、沙地和曲率亮边。`doEnv()` 先走低频 `mapEnvLO()` 快速接近，再用 `mapEnv()` 做 detail steps。

motion blur 是 Shadertoy 工程技巧重点。Buffer A 在底部几个像素存上一帧/当前帧相机方向和 look-at 矩阵，Buffer B 读取这些像素，计算方向差 `dif`，再按深度 alpha 沿屏幕方向多次采样当前图像。这要求本地渲染器不能裁掉底部数据像素。

### 质量审计记录

审计结论：这是路径驱动的峡谷飞行、局部飞船 SDF 和 Shadertoy 式 motion blur 组合案例，应放在 composition.large-scene-organization / flythrough scene 节点。它的核心不是单张地形，而是地形、飞船、相机和后处理共享同一条路径。

教学拆解应按演出系统展开：`getPathOffset` 同时影响峡谷、相机和飞船位置；飞船用包围盒先裁剪，再在局部空间做少量 SDF march，并用极坐标重复构造圆盘结构；峡谷地形用纹理 fbm、三平面贴图、层纹和曲率亮化构造；Buffer A 在底部像素存相机方向/矩阵，Buffer B 根据这些数据做屏幕空间运动模糊，Image 再调色。这样能解释速度感来自路径同步和后处理，而不仅是移动相机。

质量边界：它不是通用飞行游戏物理，依赖多张纹理和 cubemap；motion blur 依赖底部数据像素，本地渲染器不能裁剪或覆盖。手册中应把它和路径 flythrough、运动模糊、vehicle staging 三个主题交叉索引。
