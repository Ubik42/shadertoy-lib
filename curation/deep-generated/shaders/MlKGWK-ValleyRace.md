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
draft_source: curation/generated/shaders/MlKGWK-ValleyRace.md
```

## 视觉判断

ValleyRace 是 Star Wars pod-racing 风格的峡谷高速追逐场景：低机位沿黄色沙地峡谷飞行，前方有小型 UFO/飞船，岩壁有水平层纹和运动模糊。它不是太空/建筑类，而是“程序化峡谷地形 + 飞船 SDF + 追逐镜头”的实时渲染实验。

原始标签包括：ufo, valley。

原始描述线索：Star-wars inspired valley racing scene. There's still some aliasing I might fix but I don't think it's too bad.

这篇适合作为高速飞行、峡谷地形、程序飞船、相机路径和 motion blur 的组合参考。缩略图中最重要的是速度感：弯曲峡谷、贴地视角、前方飞船、柔化后处理共同完成。

## 代码理解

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

## 重写简介

ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。

## 可复用技巧

- 高速飞行场景可以先写 `getPathOffset`，让地形、相机和目标物都围绕同一条路径同步。
- 飞船这类小物体可用包围盒先裁剪，再做局部 SDF raymarch，成本比全场景高精度 SDF 低。
- 极坐标重复适合做圆盘/UFO/涡轮等径向重复形体。
- 用 Buffer A 的少量像素存相机方向/矩阵，再让 Buffer B 做屏幕空间采样，是 Shadertoy 风格 motion blur 的实用模式。
- 三平面贴图 + 纹理 fbm + 层纹可以快速做出峡谷岩壁，不需要真实 mesh。

## 局限

- 地形高度和飞船路径是程序写死的镜头演出，不是通用飞行游戏物理。
- 依赖纹理和 cubemap 输入；缺少这些资源时地形噪声、飞船磨损和反射都会变弱。
- motion blur 依赖 Buffer A 底部像素存储相机数据，本地渲染器需要保留这些特殊像素，不能随意裁剪。
- 作者也提到仍有 aliasing；高速低机位下岩壁和地面高频纹理容易闪烁。
- thumbnail: assets/love-top-1000/000140-MlKGWK-ValleyRace/thumbnail.jpg

## 二次复查记录

这篇适合放在“路径驱动飞行场景 / 多 pass motion blur”的章节。它最值得学的不是单个峡谷 SDF，而是同一条路径如何同时约束地形、飞船、相机和后处理，让画面具有持续追逐感。

路径系统从 `getPathOffset(x)` 开始。峡谷地形在 `_mapEnv()` 里先把 `rp.z += getPathOffset(rp.x)`，相机 `getCamPos()` 和飞船 `getShipPos()` 也都按这个 offset 修正 z 坐标。这样地形弯曲、镜头前进和飞船位置天然同步。

飞船是局部 SDF，小而精。`map()` 先把点变换到飞船局部空间，再把 xz 转极坐标，用 `repeatPolarAngle()` 做扇形重复，主要体块是 box、第二 box 和 sphere-like 形体混合。`doShip()` 先 `traceBox()` 做包围盒求交，只在盒内调用 `traceShip()` 的 25 步局部 raymarch。

峡谷用 `_mapEnv()` 做负空间：根据层高、倾斜和路径曲率构造两侧岩壁，再用 `fbm`、`groundDetail()`、三平面贴图和 `shadowEnv()` 加层纹、沙地和曲率亮边。`doEnv()` 先走低频 `mapEnvLO()` 快速接近，再用 `mapEnv()` 做 detail steps。

motion blur 是 Shadertoy 工程技巧重点。Buffer A 在底部几个像素存上一帧/当前帧相机方向和 look-at 矩阵，Buffer B 读取这些像素，计算方向差 `dif`，再按深度 alpha 沿屏幕方向多次采样当前图像。这要求本地渲染器不能裁掉底部数据像素。

## 后续复查重点

- 前端分类应改为 terrain/flythrough/vehicle，而不是 space 或 architecture。
- 本地预览要确认 Buffer B 的 motion blur 是否生效；静态截图无法完全体现这篇的速度感。
- 可和 Desert Passage II 对照：两者都是路径 flythrough，但一个重 cubemap 预计算岩洞，一个重实时峡谷+飞船+运动模糊。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlKGWK-ValleyRace.md`
- Local folder: `assets/love-top-1000/000140-MlKGWK-ValleyRace`
- Thumbnail: `assets/love-top-1000/000140-MlKGWK-ValleyRace/thumbnail.jpg`

## 质量审计记录

审计结论：这是路径驱动的峡谷飞行、局部飞船 SDF 和 Shadertoy 式 motion blur 组合案例，应放在 composition.large-scene-organization / flythrough scene 节点。它的核心不是单张地形，而是地形、飞船、相机和后处理共享同一条路径。

教学拆解应按演出系统展开：`getPathOffset` 同时影响峡谷、相机和飞船位置；飞船用包围盒先裁剪，再在局部空间做少量 SDF march，并用极坐标重复构造圆盘结构；峡谷地形用纹理 fbm、三平面贴图、层纹和曲率亮化构造；Buffer A 在底部像素存相机方向/矩阵，Buffer B 根据这些数据做屏幕空间运动模糊，Image 再调色。这样能解释速度感来自路径同步和后处理，而不仅是移动相机。

质量边界：它不是通用飞行游戏物理，依赖多张纹理和 cubemap；motion blur 依赖底部数据像素，本地渲染器不能裁剪或覆盖。手册中应把它和路径 flythrough、运动模糊、vehicle staging 三个主题交叉索引。
