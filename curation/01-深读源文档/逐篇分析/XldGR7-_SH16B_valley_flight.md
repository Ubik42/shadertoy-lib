# [SH16B] valley flight

```yaml
id: XldGR7
name: [SH16B] valley flight
author: Bananaft
source_url: https://www.shadertoy.com/view/XldGR7
local_folder: assets/love-top-1000/000138-XldGR7-_SH16B_valley_flight
thumbnail: assets/love-top-1000/000138-XldGR7-_SH16B_valley_flight/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_valley_flight_motionblur
```

## 简介

一个山谷飞行 raymarch。Buffer A 用纹理高度场和 Voronoi 云生成峡谷/天空，并把距离写入 alpha；Image pass 根据相机运动方向和深度做方向性 motion blur，形成贴地高速飞行的冲击感。

## 视觉理解

画面是高速低空穿越山谷：远处白云和蓝天，近处峡谷地形被运动模糊拉成条纹，像飞行器贴地掠过干燥山地。默认视角沿 z 轴向前飞，鼠标可改变看向。

原始标签包括：terrain, clouds, motionblur, sky, canyon, sh16b, valley。原始描述说明这是作者的 raymarching debut。

## 代码理解与教学拆解

### 当前代码阅读

这是 Buffer A + Image 的两 pass。Buffer A 负责真实场景渲染：`heightmap()` 和 `bump()` 从两张纹理采样出地形大形与细节，`scene(point)` 把山谷写成高度场距离，并混合 bump、heightmap 和沿 z 方向蜿蜒的 valley mask。天空的 `sky(point)` 使用 3D Voronoi 噪声构造云体 SDF。

主循环分两段：先用 256 步 raymarch 地形；如果没有命中，就用 96 步 raymarch 云层。地形命中后计算差分法线、soft shadow、漫反射、高光、雾和天空色。Buffer A 的 alpha 写入 `totalDistance`，供后处理判断运动模糊强度。

Image pass 读取 Buffer A，并重新构造当前相机方向。它按视线方向估算屏幕空间 blur direction，用 alpha 距离推出 `dist`，再做 8 次采样的方向性 motion blur，最后 Reinhard tonemapping 和 gamma。`iChannel1` 的噪声纹理用于 dither 模糊采样位置。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture `/media/a/85a6d68622b36995ccb98a89bbb119edf167c914660e4450d313de049320005c.png`<br>0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture `/media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png`<br>1:texture `/media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png` | 0:4dXGR8 |

### 教学拆解建议

- 做关闭 motion blur 的对比截图，便于学习地形本体。
- 标注源码中纹理 0/1/后处理噪声各自作用。
- 与其他 canyon/terrain flight 条目建立同类参考。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面。难度 4，定位：核心样本。

学习说明：

一个山谷飞行 raymarch。Buffer A 用纹理高度场和 Voronoi 云生成峡谷/天空，并把距离写入 alpha；Image pass 根据相机运动方向和深度做方向性 motion blur，形成贴地高速飞行的冲击感。

学习要点：
- 地形主渲染和运动模糊后处理拆 pass，可以保留深度信息用于 blur 强度。
- 高度纹理加程序 valley mask 是低成本峡谷生成方式。
- 云体可用单独 SDF 逻辑在 miss terrain 时才采样，节省主路径成本。
- blur 方向由相机 ray 估算，比固定屏幕径向模糊更贴近飞行方向。
- Buffer A alpha 中的距离是 Image pass 做速度感的关键数据，不能只把它当透明度。
- 这条的学习重点是地形/云本体与后处理运动模糊的配合，而不是单独某个高度场。

练习方向：
- 第一阶段只渲染 Buffer A。关闭 motion blur，显示峡谷高度场、云层、法线和清晰颜色，并标出高度纹理、噪声纹理、valley mask 各自影响区域；先保存清晰基线图。
- 第二阶段把距离写入 alpha。Buffer A 将 raymarch 总距离或 first hit depth 写入 alpha，Image pass 中用灰度/false color 显示；确认近远关系正确，避免把 alpha 当普通透明度误用。
- 第三阶段拆云层成本。miss terrain 后才进入 Voronoi 云层采样，分别显示地形命中、云命中、天空 miss 和云步数；学习自然场景中云不必总参与主地形路径。
- 第四阶段估算屏幕 blur 方向。根据当前相机 ray 或相邻 ray 推导运动方向，先画方向线、颜色编码和方向长度；检查贴地飞行时 blur 是否沿峡谷运动方向展开。
- 第五阶段实现 8 tap 方向性 blur。让 blur 强度随 alpha 距离变化，对比固定径向模糊、固定方向模糊、基于相机 ray 的方向性 blur；记录边缘拖影和遮挡错误。
- 第六阶段加入 dither 与调色。给 blur 采样加入噪声偏移，再加 Reinhard、gamma 和轻微对比度；观察高速贴地飞行感由清晰地形、深度信息、方向模糊和调色共同叠加而来。
- 第七阶段测试自由相机和移动端预算。改变相机速度、视角、地形步数、blur taps 和分辨率，记录屏幕空间 motion blur 的遮挡局限和纹理依赖。
- 最后把它作为 terrain flight motion blur 案例：地形/云本体与后处理速度感要分开教学，真正的关键数据是 Buffer A alpha 中的距离。

## 其他信息

### 可复用技巧

- 地形主渲染和运动模糊后处理拆 pass，可以保留深度信息用于 blur 强度。
- 高度纹理加程序 valley mask 是低成本峡谷生成方式。
- 云体可用单独 SDF 逻辑在 miss terrain 时才采样，节省主路径成本。
- blur 方向由相机 ray 估算，比固定屏幕径向模糊更贴近飞行方向。

### 局限

- 依赖两张纹理资源，缺失时地形和噪声都会变味。
- 地形和云的 raymarch 步数较高，移动端压力大。
- 后处理 motion blur 是屏幕空间近似，不能处理真实遮挡重投影。

### 二次复查记录

这个条目应放在“地形飞行 + 后处理运动模糊”章节。它的价值不是单独的高度场，也不是单独的 blur，而是两 pass 配合：Buffer A 渲染地形/云并把 `totalDistance` 写到 alpha，Image pass 再根据距离和相机方向做方向性采样模糊。

Buffer A 的结构适合讲自然场景分层：先用纹理高度场和 bump 组成山谷，再在 miss terrain 后走云层 raymarch。地形和云不是同一个密度场，而是两套路径：近处峡谷承担速度感，远处云和天空补完整体空间。这样比单纯 heightfield 更像飞行镜头。

Image pass 的 blur 是教学重点。它不是通用 motion vectors，也没有历史帧，而是从当前相机射线估计一个屏幕方向 `bdir`，再用 alpha 距离控制模糊强度，采样 Buffer A 多次。手册里应把它定位为“高速飞行感的屏幕空间近似”，并和真实重投影 motion blur 区分开。

### 质量审计记录

审计结论：这是地形/云 raymarch 与屏幕空间方向性 motion blur 组合的峡谷飞行案例，源码没有明确统一许可证且依赖外部纹理。它应放在 natural.terrain-landscape / terrain flight motion blur 节点，并与 `ValleyRace` 做同类对照。

教学拆解应按两 pass 讲：Buffer A 用纹理高度场、bump 和 valley mask 构造峡谷，miss terrain 后再 raymarch Voronoi 云层，并把 `totalDistance` 写入 alpha；Image pass 根据当前相机射线估算屏幕 blur 方向，用 alpha 距离控制 8 次采样的模糊强度，再做 Reinhard 和 gamma。速度感主要来自深度感知的方向性 blur，而不是地形本身。

质量边界：blur 没有历史重投影和真实 motion vectors，遮挡边界只是近似；地形、云和后处理都依赖纹理资源。手册中应配关闭/开启 motion blur 对比，帮助读者看到后处理贡献。
