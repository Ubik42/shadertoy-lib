# Storm in a teacup

```yaml
id: tsVcWt
name: Storm in a teacup
author: dean_the_coder
source_url: https://www.shadertoy.com/view/tsVcWt
local_folder: assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup
thumbnail: assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_teacup_sdf_cloud_sea_micro_scene_deep
```

## 简介

Storm in a teacup 是一个单 pass 微缩 SDF 场景：茶杯/碟子、杯中程序海面、小飞机、体积云和闪电 glow 都在同一个 `map` 中组织。它的亮点不是某一个公式，而是场景工程取舍：硬物体直接 raymarch，云命中后继续穿透并做二次密度采样，海面被杯体裁切，小飞机用低成本 box SDF 保持可读性。

## 视觉理解

画面是一个茶杯里的微缩风暴场景：杯子和碟子是 SDF 物体，杯中有低面/体素感的海面，杯上方有一团体积云，小飞机围绕云和茶杯飞行，偶尔有闪电式 glow。它是一个完整微缩叙事场景，而不是单独的水体或云 shader。

这个案例适合学习“如何在一个单 pass SDF raymarch 中混合硬表面、程序海面、体积云和小型运动物体”。每一部分都不算极致，但组合完整。

原始标签包括：3d, raymarching, water, cineshader。

原始描述线索：trying to work out how to make a cloud, and then developed from there；sea and plane are deliberately voxel-y。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无外部媒体依赖。源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。

- GLSL 行数：278
- GLSL 字节数：7559
- 主要函数名：`sdCup`, `sdSea`, `sdSaucer`, `sdCloud`, `sdPlane`, `map`, `getSceneColor`, `calcNormal`, `cloudNormal`, `calcShadow`, `applyLighting`, `cloudLighting`
- 关键技术：SDF scene composition、smooth min cup、procedural sea height、cloud SDF density、second pass cloud integration、small plane SDF、lightning/glow

### MarchData：距离、材质和云标志

代码用 `MarchData` 同时返回距离、材质颜色和 `isCloud` 标志。这很重要：普通物体命中就可以停止 raymarch，但云是半透明体积，需要特殊处理。

`map(p)` 会综合杯子、碟子、海面、飞机、地面、闪电和云，返回最近对象。

### 茶杯和海面

`sdCup` 用球/碗形距离和 smooth min 构造杯壁，同时调用 `sdSea` 把海面限制在杯内。`sdSea` 用多轮正弦波和旋转坐标制造低面感波浪，最后用 `max(p.y + 1 - wave * .3, bowlInner)` 把水面和杯内边界结合。

这种写法把容器和内容物耦合起来：海面不会无限延伸，而是被杯内形状裁掉。

### 云的处理

`sdCloud(p)` 先用两个球团生成云的大形体，再用两层 3D noise 扣出蓬松边缘。主 raymarch 遇到云时，不直接结束，而是记录 `cloudP`，设置 `hideCloud = true`，继续寻找后面的硬表面。

命中结束后，如果经过了云，会沿射线在云内部做 20 次采样，累积密度 `den`，再用 `cloudLighting` 计算云颜色。这是一个简化的体积云二次积分。

### 小飞机和闪电

`sdPlane` 用多个 box SDF 组合机身、螺旋桨、尾翼和机翼，并通过旋转和位置偏移让它绕场景运动。作者故意保留体素/低面风格，降低成本也符合缩略图的玩具感。

闪电由 `flash` 随机触发，`map` 中生成一条细长距离场并累积 `glow`，画面会偶尔变亮。

### 光照

硬表面使用 `calcNormal`、`calcShadow`、AO 和指数距离衰减。云使用单独的 `cloudNormal`、`cloudAo` 和 `cloudLighting`。最后做 gamma 和 vignette。

### 教学拆解

1. 用结构化返回值携带距离、材质和是否为云。
2. 用 SDF 构造容器，再让内容物受容器距离限制。
3. 对云这种半透明对象，命中后不要立即停止。
4. 记录云入口，再沿射线二次采样密度。
5. 用简单 box SDF 拼小物件，保证场景叙事。
6. 最后用闪电、雾化、vignette 把微缩场景统一起来。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。

学习说明：

Storm in a teacup 是一个单 pass 微缩 SDF 场景：茶杯/碟子、杯中程序海面、小飞机、体积云和闪电 glow 都在同一个 `map` 中组织。它的亮点不是某一个公式，而是场景工程取舍：硬物体直接 raymarch，云命中后继续穿透并做二次密度采样，海面被杯体裁切，小飞机用低成本 box SDF 保持可读性。

学习要点：
- 混合硬表面和体积物时，`isCloud` 这类命中类型标志很有用；云不能像杯子、碟子、飞机那样命中后立即停止。
- 容器内水面可用 `max(surface, containerInner)` 裁切，让海面成为杯子内部的内容物而不是无限平面。
- 体积云可以先用 SDF 外壳定位入口，再做少量内部采样，这是单 pass 微缩场景里的低成本折中。
- 小型道具不必高精度，低面 box SDF 飞机反而符合玩具/微缩场景的叙事风格。
- 这类作品的教学重点是场景工程关系：容器、内容物、天气事件、道具和光照如何统一，而不是单一算法最优。

练习方向：
- 第一阶段定义 `MarchData`。让 `map` 返回 distance、base color/material、object id、是否为云、云入口点和局部辅助数据；用调试色区分杯子、碟子、飞机、海面、云和闪电区域。
- 第二阶段先拼硬表面静物。用 SDF 做杯子、碟子和低面飞机，先关闭海面和云，只看容器比例、相机构图、AO 和软阴影；确保微缩场景主体成立。
- 第三阶段把海面裁进杯内。用 `max(surface, containerInner)` 或等价裁切把程序海面限制在杯内，输出无限海面、容器内海面和裁切边界三种图；确认海面是内容物，不是普通无限平面。
- 第四阶段实现云的类型化命中。给云写 SDF 外壳和噪声边缘，raymarch 遇到云时记录入口点但继续寻找后面的硬表面；分屏显示“遇云即停”和“穿透云”的差异。
- 第五阶段做二次云采样。命中结束后沿云入口到射线方向做约 20 次密度采样，叠加云光照、闪电 glow 和遮挡；输出云密度、硬物体深度和云/硬物体合成结果。
- 第六阶段补叙事光照。加入闪电 glow、杯子阴影、海面高光、飞机小高光、AO、vignette 和背景色；逐项开关检查容器、内容物、天气事件、道具是否仍然清楚。
- 第七阶段做组件开关测试。分别关闭杯子、云、海面、飞机、闪电，看画面叙事是否崩坏；低面飞机和简化海面都应服务微缩场景读感，而不是单独炫技。
- 最后把它归为“微缩叙事场景 / 硬表面与半透明体积混合”：重点是类型化命中和场景关系组织，不是纯 ocean、纯 cloud 或真实体积散射。

## 其他信息

### 可复用技巧

- 混合硬表面和体积物时，`isCloud` 这类命中类型标志很有用。
- 容器内水面可用 `max(surface, containerInner)` 裁切。
- 体积云可以先用 SDF 外壳定位，再做少量内部采样。
- 小型道具不必高精度，低面风格可以成为视觉选择。
- 微缩场景要优先保清楚轮廓和构图，不必每个系统都物理正确。

### 局限

- 云是简化二次采样，不是真实体积散射。
- 海面刻意低面，不能当作真实水体参考。
- 全场景塞进一个 pass，功能边界比较紧。
- 授权为 CC BY-NC-SA 3.0，复用时需要遵守非商业和相同方式共享限制。

### 二次复查记录

### 学习定位

这个案例适合放在“微缩场景中的硬表面与半透明体积混合”。它的价值不在于某个单独 SDF，而在于如何把杯子、海、水雾、云、闪电和小飞机塞进一个可读的叙事构图。

### 源码确认

源码用 `MarchData` 同时携带距离、材质和 `isCloud`。`sdCup`、`sdSaucer`、`sdSea`、`sdPlane` 构成硬表面，`sdCloud` 作为可穿透对象进入 `map`。`getSceneColor` 在遇到云时记录 `cloudP`，不会像普通硬表面那样立即结束，而是后续用 `cloudNormal`、`cloudAo`、`cloudLighting` 做二次云层处理。闪电和飞机则通过简单距离场和 glow 支撑故事性。

### 和相邻案例的区别

和纯云/体积案例相比，它没有完整体积积分，而是用 SDF 外壳找到云层入口后做少量采样；和普通 SDF 静物相比，它把容器裁切、杯中海面和天空事件组织在一起，场景关系比单物体建模更重要。

### 学习建议

建议先只看 `MarchData` 和 `map`，弄清楚每个对象如何返回类型；再单独跟踪云分支，理解“半透明对象命中后继续走”的处理方式。复用到其它微缩场景时，优先保留结构化返回值和容器裁切思路，再替换杯子/海面/飞机这些叙事对象。

### 质量审计记录

- 分类确认：当前 `natural.water-ocean` 能覆盖杯中海面，但教学书里应把它归到“微缩叙事场景 / 硬表面与半透明体积混合”。水只是其中一个组件。
- 技术可信度：现有分析准确抓住 `MarchData` 类型返回、杯体裁切海面、云命中后继续 raymarch、二次云采样和闪电 glow。需要避免把云讲成完整体积散射或把海面讲成真实 ocean。
- 学习价值：适合在基础 SDF 后作为综合工程案例。它教的是如何把多个不完美但清晰的系统组织成可读场景：容器、内容物、天气事件、道具和光照统一服务一个画面。
- 对照关系：可和纯海面、纯云、单物体 SDF 静物对照。它的独特点是场景关系和类型化命中处理，而不是单一算法做到极致。
