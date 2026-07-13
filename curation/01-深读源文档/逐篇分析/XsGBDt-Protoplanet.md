# Protoplanet

```yaml
id: XsGBDt
name: Protoplanet
author: davidar
source_url: https://www.shadertoy.com/view/XsGBDt
local_folder: assets/love-top-1000/000138-XsGBDt-Protoplanet
thumbnail: assets/love-top-1000/000138-XsGBDt-Protoplanet/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_crater_planet_buffer
```

## 简介

一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。

## 视觉理解

画面是黑底中的早期行星，表面呈红褐和灰白色，密布撞击坑与熔融般的高亮区域。它像冷却前的原始地球或火星式天体，视觉重点在球体、凹凸 crater height 和热色发光。

原始标签包括：procedural, planet, crater。原始描述引用 NASA 文章，讲的是早期地球遭受巨大小行星轰击。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Image 的两 pass 行星渲染。Common 提供球体求交 `iSphere()`、hash 与 FBM。Buffer A 先把球面展开成经纬度贴图，对每个 texel 转回球面坐标 `p`，再用 `craters()` 生成程序撞击坑高度。`craters()` 在 5x5x5 邻域内做 cell/hash 距离查找，并用 `sin(2*PI*sqrt(d))` 形成坑环。多尺度循环叠加 5 组 crater，再加少量 FBM，最终把高度写入 R 通道，并用 ZW 存分辨率标记避免重复生成。

Image pass 只做行星显示：相机绕球旋转或由鼠标控制，经 `iSphere()` 命中单位球后，用经纬度 `map(q)` 读取 Buffer A 高度。`normal()` 通过采样高度差对球面法线做扰动，形成 crater bump。颜色按高度在灰岩和暗褐之间混合，早期几秒用 `heat = 2/pow(iTime,2)` 让坑/熔融纹理发红发亮。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |

### 教学拆解建议

- 给 crater generation 做单独二维 height map 预览。
- 尝试把 height map 输出为可复用纹理，用于其他球体材质。
- 与 Jupiter/planet 类 shader 建立交叉引用，区分 gas giant 纹理和固态 crater 地貌。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。

学习要点：
- 程序行星可以先把昂贵地貌预计算到 buffer，再在主 pass 中当 height map 使用，这是“生成材质，再渲染物体”的典型多 pass 结构。
- 球面经纬度映射足以做静态天体表面，便于把 3D 球面问题转成 2D 高度贴图问题。
- crater 函数通过 cell hash + 环状距离函数生成撞击坑群，多尺度叠加后能表现不同年代的撞击痕迹。
- 用高度差扰动球面法线，比真正 displacement 更便宜，但不会改变行星 silhouette。
- 时间衰减热色项提供“原行星冷却”的叙事变化，说明材质状态可以随时间表达阶段感。

练习方向：
- 第一阶段在 Buffer A 生成二维 crater height map，直接显示 R 通道，不急着渲染球体。把经纬 UV、极区拉伸、横向接缝和 tile 边界单独检查，确认高度贴图本身成立。
- 第二阶段实现单尺度 crater：用 cell hash 找随机撞击点，再用环状距离函数画坑底、坑壁、抛射边缘和中心扰动。先保留一个尺度，理解坑形由距离函数而不是贴图素材决定。
- 第三阶段叠加 3 到 5 个尺度的 crater 与少量 fBM，分别输出大坑层、小坑层、粗糙层和最终高度。多尺度混合后很难追查瑕疵，分层预览是这类程序地貌的必要工具。
- 第四阶段在 Image pass 中对单位球求交，采样 height map 并用高度差扰动 normal。把原始球法线、扰动法线和光照结果并排显示，明确 crater 只改变 shading，不改变行星 silhouette。
- 第五阶段调经纬映射与极区：把相机移到极区附近，看 crater 是否被拉伸或压扁。记录这种 2D height map 方法的弱点，为后续 cube map、octahedral map 或三维噪声方案做对照。
- 第六阶段加入随时间衰减的 heat 项，分别可视化热度、高度和最终颜色。热色负责“原行星冷却”的叙事阶段感，不应该和地貌高度混为一类数据。
- 第七阶段做 rocky planet / gas giant 对照：同样解析球体，一个用 crater height map，一个用云带纹理扭曲。通过这个练习区分固态撞击坑材质与气态行星流带纹理。
- 第八阶段整理多 pass 复用结构：Buffer 生成昂贵地貌，Image 只负责球体求交、采样、法线扰动和光照。它适合学习程序行星材质缓存，不适合当真实位移行星或近景地表。

## 其他信息

### 可复用技巧

- 程序行星可以先把昂贵地貌预计算到 buffer，再在主 pass 中当 height map 使用。
- 球面经纬度映射足以做静态天体表面，便于和普通 2D 纹理管线对接。
- crater 函数可通过 cell hash + 环状距离函数生成撞击坑群。
- 用高度差扰动球面法线，比真正 displacement 更便宜。

### 局限

- 行星轮廓仍是完全球体，crater 只影响 shading，不改变 silhouette。
- 经纬度映射在极区会有采样拉伸。
- 热色项随时间衰减，长时间运行后画面更像冷却后的坑洼岩石行星。

### 二次复查记录

这条应放在“多 pass 程序材质：先生成高度场，再渲染物体”的章节。它没有用真实行星贴图，而是 Buffer A 把球面经纬度 texel 转回单位球坐标，在表面预计算 crater height map；Image pass 再把这个 buffer 当高度纹理采样。这样昂贵的 crater 生成只在前几帧完成，之后主渲染可以专心做球体求交、法线扰动和光照。

Buffer A 的 crater 算法适合单独拆课。`craters()` 在 5x5x5 cell 邻域中查 hash 随机点，用到点的距离形成撞击坑环，`sin(2.*PI*sqrt(d))` 给坑壁带来环形起伏。外层再按 `pow(2.2, i)` 叠 5 个尺度，并加少量 FBM，让表面既有大坑也有碎裂噪声。`iFrame > 10` 后直接回读上一帧 buffer，说明它把生成结果缓存起来，而不是每帧重算。

Image pass 的关键是“几何轮廓和材质高度分离”。`iSphere()` 命中的是完全球体，`normal(q)` 通过高度差扰动法线，crater 只影响 shading，不改变 silhouette。`heat = clamp(2. / pow(iTime, 2.), 0., 1.)` 让早期画面有熔融红光，随后随时间冷却。教学时可以把它和气态行星纹理案例区分开：这里是固态天体的程序撞击坑和热演化视觉，而不是云带流体。

### 质量审计记录

审计结论：这是多 pass 程序行星高度贴图与球体渲染分离的案例，源码没有明确统一许可证。它应放在 natural.space-planet-nebula / rocky planet height-map 节点，而不是气态行星、真实位移或贴图素材类。

教学拆解应按“生成材质，再渲染物体”讲：Buffer A 把经纬度 texel 转回球面坐标，在 5x5x5 cell 邻域中用 hash 和环状距离生成多尺度 crater height，再叠加 FBM 并缓存；Image pass 对完全球体做 `iSphere` 求交，采样 Buffer A 高度，通过高度差扰动法线，最后按高度和热度调色。早期 `heat` 随时间衰减，提供熔融到冷却的视觉变化。

质量边界：crater 只影响法线和着色，不改变行星 silhouette；经纬度映射在极区有拉伸。手册中应配 Buffer A 高度图预览，并和 gas giant 云带类行星区分。
