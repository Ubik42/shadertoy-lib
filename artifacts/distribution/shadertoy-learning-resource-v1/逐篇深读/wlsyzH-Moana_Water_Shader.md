# Moana Water Shader

```yaml
id: wlsyzH
name: Moana Water Shader
author: suyoku
source_url: https://www.shadertoy.com/view/wlsyzH
local_folder: assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader
thumbnail: assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader/thumbnail.jpg
render_sample: artifacts/render-samples/wlsyzH-Moana_Water_Shader.png
deep_status: reviewed_visual_and_code_moana_volumetric_water
```

## 简介

Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。

## 视觉理解

本地截图显示浅海泻湖视角：前景沙滩和浅滩被青绿色水体覆盖，中景水面形成透明波峰，远处有岩石/珊瑚块和柔和云层天空。它是一个强调折射、吸收、泡沫和湿沙反射的水体教学 shader。

应归入 water-terrain-nature、volumetric-clouds、lighting-materials、raymarching-sdf、postprocessing 和 interaction-game-ui。

## 代码理解与教学拆解

### 当前代码阅读

结构是 Buffer A 渲染整幅画面，Image pass 只把 Buffer A 拷贝到屏幕。Buffer A 里同时保存可交互水体参数：折射率 `WaterIor`、湍流 `WaterTurbulence`、吸收 `WaterAbsorption` 和 `WaterColor`。第 0 行前几个像素用来持久化这些参数，键盘可实时调节并编码/解码水色。

水面不是单纯高度图，而是 SDF 体积。`QueryOceanDistanceField` 把正弦大波、fbm 湍流和平面水位相加；`QueryVolumetricDistanceField` 再用球形体积和地面平面做平滑差集/并集，形成大片透明水体。`IntersectVolumetric` 先 sphere trace 找入口，再用二分细化边界。

`Render` 先求不透明场景的沙地、岩石和水面近似上界，再处理进入水体后的路径。第一次进入时计算水面法线、Fresnel、反射和折射；靠近地面时用 Voronoi/noise 生成 white water。水中 march 时使用 Beer-Lambert 吸收，根据步长累积水色、太阳光和近似阴影；离开水体时再处理内部反射或再次折射。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。

学习要点：
- 把水体参数写进 buffer 像素，可以在纯 shader 环境里做持久化交互，适合教学时实时调 IOR、吸收和颜色。
- 水面入口用 sphere trace，命中后用二分细化，能减少水面边缘跳动，是体积水体比普通平面水更复杂的地方。
- 水体颜色主要来自路径长度上的 Beer-Lambert 吸收和近似散射，不只是给表面刷一层青色。
- 靠近岸边的 white water 可以由高度差、Voronoi 和噪声共同驱动，用来解释浅滩、泡沫和水深变化。
- 湿沙反射、天空云层和水下沙地一起提供参照，透明水体必须和环境共同阅读。

练习方向：
- 第一阶段先实现参数持久化。用固定像素保存 `WaterIor`、`WaterAbsorption`、`WaterTurbulence` 和 `WaterColor`，键盘或 UI 调参后写回 feedback buffer，并在画面角落显示当前数值；这一步用于理解纯 shader 环境里也能保存交互状态。
- 第二阶段只做水体 SDF 入口/出口。写一个简化水面和海底盒体，先求 ray 进入水体、离开水体的距离，再加入二分细化；输出入口距离、出口距离、二分迭代次数和失败区域，观察水面边缘为什么比普通平面水更难稳定。
- 第三阶段接入折射路径。命中水面后用 IOR 计算 refract 方向，沿折射方向寻找水下沙地或海底交点；分屏显示反射方向、折射方向、Fresnel 权重和最终混合，确认透明水体不是单一颜色叠加。
- 第四阶段实现 Beer-Lambert 吸收。根据水下路径长度累计吸收，用不同水深显示颜色变化；让浅滩、深水、斜视角三种情况并排，明确“浅滩透明、深水蓝绿”来自路径长度和吸收系数。
- 第五阶段构造岸边 white water。分别用高度差、Voronoi、噪声、浪尖速度生成泡沫 mask，再组合成岸边白浪；比较泡沫贴地、漂浮、过度覆盖和边缘太硬四类常见问题。
- 第六阶段补环境参照。保留湿沙反射、天空云层、水下沙地、岸边明暗和太阳高光，逐项关闭观察透明水体如何依靠周围物体读出折射、深度和水面形状。
- 第七阶段录制参数组。保存低吸收清水、高湍流浪水、高吸收深水、强 IOR 夸张折射四组状态，用于前端教学对照；每组记录 IOR、吸收、湍流、泡沫强度和画面特征。
- 最后把它归纳为可交互体积水体近似：参数状态、SDF 入口、折射路径、吸收散射、泡沫、环境参照六个模块构成完整链路；它不是水动力模拟，也不负责真实波浪物理。

## 其他信息

### 可复用技巧

- 把水体参数写进 buffer 像素，可以在纯 shader 环境里做持久化交互。
- 水面入口用 sphere trace，命中后用二分细化，能减少水面边缘跳动。
- 水体颜色主要来自路径长度上的吸收和散射，不只是表面贴色。
- 靠近岸边的 white water 可以由高度差、Voronoi 和噪声共同驱动。
- 湿沙可用低 roughness + Fresnel 天空反射增强真实感。

### 局限

- 主要逻辑集中在一个很长的 Buffer A，阅读和改写成本较高。
- keyboard 输入在本地 viewer 中属于 visual-only 支持，默认截图没有覆盖参数调节流程。
- SDF 水体是视觉近似，不是真实流体模拟。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/wlsyzH-Moana_Water_Shader.png`
- 本地源码：`assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader/buffer_a.glsl`、`image.glsl`
- 输入资源：`buffer` x2、`keyboard` x1；本地预览标记为 visual-only。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把可交互水体参数与体积折射流程写入索引。
- Pass / 状态结构：Buffer A 是主渲染和状态 pass，读取 keyboard 与自身历史 buffer。第 0 行固定像素保存 `WaterIor`、`WaterTurbulence`、`WaterAbsorption` 和编码后的 `WaterColor`；Image pass 只拷贝 Buffer A 到屏幕。
- 核心算法：`QueryOceanDistanceField()` 用大波、fbm 湍流和平面水位定义 SDF 水面；`IntersectVolumetric()` 先 sphere trace 找入口，再二分细化边界。进入水体后根据 Fresnel、refract/reflect、Beer-Lambert 吸收、shadow march、white water、湿沙反射和云层天空累积浅海泻湖效果。键盘 W/S、E/D、Q/A、Y/H、U/J、I/K 等修改 IOR、湍流、吸收和颜色。
- 资源判断：没有模型、贴图、视频、musicstream、sound 或 volume；视觉主体是纯程序水体和反馈状态。标题借 Moana 灵感，复用时应保留来源语境并避免当作官方资产。
- 预览边界：默认截图能显示完整水体，但 visual-only 不覆盖参数调节；前端若想教学展示，应录制几组固定参数状态，而不是只给首帧。
- 知识库用途：适合作为“体积水体 SDF 入口/出口”“Beer-Lambert 浅海吸收”“湿沙反射与 white water”“buffer 像素保存材质参数”的案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张是浅海泻湖/透明水体，能看到水下沙地、折射波峰、岸边泡沫和远处云层；这是可交互水体渲染案例，不是完整水动力模拟。
- 分类结论：视觉主分类“液体_黏液_凝胶”可接受，但学习主章节应稳定归到“水体与海面”。它的核心不是粒子流体，而是体积水体 SDF、折射路径、吸收散射、white water 和湿沙反射。
- 源码证据：Buffer A 用固定像素保存 `WaterIor`、`WaterTurbulence`、`WaterAbsorption`、`WaterColor`；`QueryOceanDistanceField()` 和 `QueryVolumetricDistanceField()` 定义水面/水体 SDF；`IntersectVolumetric()` 找入口并二分细化；`Render()` 中结合 Fresnel、refract/reflect、Beer-Lambert、shadow march、Voronoi white water 和湿沙反射。
- 运行能力：依赖 keyboard 和 feedback buffer；没有模型、贴图、video、musicstream、sound 或 volume。前端教学应采样多组水色、IOR、湍流和吸收参数，而不是只展示默认帧。
