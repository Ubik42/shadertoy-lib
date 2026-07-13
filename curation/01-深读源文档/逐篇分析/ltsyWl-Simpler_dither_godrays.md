# Simpler dither godrays

```yaml
id: ltsyWl
name: Simpler dither godrays
author: ollj
source_url: https://www.shadertoy.com/view/ltsyWl
local_folder: assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays
thumbnail: assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_bufferless_dither_godrays_deep
```

## 简介

一个单 pass、无 buffer 的屏幕空间 god rays 示例。它用 `BA(uv)` 程序生成光源和遮挡 mask，然后在 main pass 中沿当前像素到光源的位置做多次径向采样、衰减累加，并用 Bayer dither 打散采样条纹。画面中的光束本质是 radial blur 后的可见光 mask。

在学习地图里，它是“体积光的廉价屏幕空间近似”的案例。它不做真实体积散射，但非常适合理解遮挡 mask、径向采样、衰减和 dithering 的组合。

## 视觉理解

缩略图是黑暗背景里的屏幕空间光束：左侧强光被圆形遮挡物和鼠标十字形遮挡后，向外拉出灰白色 crepuscular rays。绿色半透明圆形是遮挡/物体 mask 的可视化层，右侧还有一个较暗的圆形遮挡物。

这个 shader 的主题是 bufferless god rays。常见做法会先把光源和遮挡物渲染到一个低分辨率 buffer，再从当前像素沿光源方向做 radial blur。这个案例把原本 buffer A 的逻辑合并成 `BA(uv)` 函数，每次需要采样 mask 时都重新计算一次，因此不需要额外 buffer，但计算会更重复。

它适合放在“屏幕空间体积光与抖动采样”章节。学习价值在于看懂 god rays 的本质并不神秘：先有一张“光源减遮挡”的屏幕 mask，再沿像素到光源的方向不断采样并衰减累加。Bayer dither 只是用来打散采样条纹。

源码无外部媒体输入。

## 代码理解与教学拆解

### 当前代码阅读

`sun(uv)` 返回三个信息：`x` 是光源亮度，`yz` 是归一化后的光源屏幕位置。没有鼠标输入时，光源随时间在屏幕上移动；有鼠标输入时，光源位置跟随鼠标。亮度使用圆形距离和平方根做软边。

`circle(p,r)` 用 `smoothstep` 做抗锯齿圆形 mask。`BA(uv)` 相当于被内联的 buffer pass：它把 uv 转到 -1..1 空间，生成固定圆形遮挡、鼠标十字遮挡、半透明圆形遮挡，再计算：

```glsl
vec3 light = min(sun(uv),1.);
float col = max(light.x - occluders, 0.);
return vec4(col, occluders, light.yz);
```

返回值的 `x` 是被遮挡后的光，`y` 是遮挡物可视化，`zw` 塞入光源位置。这个“把光源位置塞进颜色通道”的做法很 hack，但在单 pass 里很方便。

main pass 先取当前像素的 `BA(uv)`，拿到初始光强、遮挡物和光源位置。随后计算从当前像素指向光源的步进：

```glsl
vec2 dtc = (coord - lightpos) * (1.0/float(SAMPLES) * DENSITY);
```

循环 `SAMPLES` 次，每次把坐标往光源方向挪一点，重新调用 `BA` 取光照 mask，并乘上逐步衰减的 `illumdecay`：

```glsl
coord -= dtc;
float s = BA(coord + dtc*dither).x;
s *= illumdecay * WEIGHT;
occ += s;
illumdecay *= DECAY;
```

这就是 screen-space god rays 的核心。`DECAY` 控制越靠近光源的采样衰减，`WEIGHT` 控制每次采样贡献，`EXPOSURE` 控制最终亮度，`DENSITY` 控制采样跨度。

抖动来自 Bayer matrix。代码提供了 bitwise iterative Bayer 和 analytic Bayer 两类写法，实际 `iib` 里使用 `dither128`。这个 dither 值不是最终显示的半色调，而是用于偏移采样位置 `coord + dtc*dither`，减少固定步进带来的条带感。

最终颜色把遮挡物染成暗绿色，再加上光束累积：

```glsl
fragColor = vec4(vec3(.5,.7,.1)*obj/3. + occ*EXPOSURE, 1.0);
```

### 教学拆解

建议按五步读：

1. 先读 `BA`。确认它生成的是光源减遮挡的屏幕 mask。
2. 再读 `sun` 和 `circle`。光源和遮挡物都是 2D mask，不是 3D 几何。
3. 再读 main loop。god rays 来自沿光源方向反复采样和累加。
4. 再读 Bayer dither。它用于扰动采样位置，减少 banding。
5. 最后调 `SAMPLES`、`DECAY`、`DENSITY`、`EXPOSURE`，理解质量和性能的权衡。

练习时可以先关闭 `DITHER` 看条纹；再把 `SAMPLES` 从 16 改到 64；最后把 `BA` 改成真正的 buffer 采样，对比性能和代码结构。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：云、雾、烟与体积积分、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个单 pass、无 buffer 的屏幕空间 god rays 示例。它用 `BA(uv)` 程序生成光源和遮挡 mask，然后在 main pass 中沿当前像素到光源的位置做多次径向采样、衰减累加，并用 Bayer dither 打散采样条纹。画面中的光束本质是 radial blur 后的可见光 mask。

在学习地图里，它是“体积光的廉价屏幕空间近似”的案例。它不做真实体积散射，但非常适合理解遮挡 mask、径向采样、衰减和 dithering 的组合。

学习要点：
- Screen-space god rays 可以看成从光源方向采样 occlusion mask 的径向 blur。
- 不用 buffer 也能演示算法，但会重复计算 mask。
- Bayer dither 适合打散低采样数 radial blur 的条纹。
- 把光源位置塞进临时通道是 demo 里常见的单 pass hack。

练习方向：
- 先写一个黑白遮挡 mask，只保留建筑、圆形或人物剪影和屏幕空间光源位置；调试图中背景必须是白、遮挡物必须是黑，确认光束只会从亮背景向遮挡边缘泄出。
- 沿光源到当前像素方向做低采样径向累积，先输出每一步采样点位置，再输出累计权重；逐个调试 `SAMPLES`、`DECAY`、`DENSITY`、`WEIGHT` 对光束长度、亮度、衰减速度和爆白程度的影响。
- 把采样方向理解成 radial blur：当前像素朝光源方向回看一串 mask 值，越靠近光源权重越高。建议画一张光源、像素、采样点的二维示意图，避免把它误读成场景空间里的真实光线行进。
- 加入 Bayer dither 或随机起点偏移，对比没有抖动时的条带感，以及抖动在静帧中留下的有序纹理；练习时分别保留 4x4 Bayer、8x8 Bayer 和纯随机三种版本，看哪种最适合低采样数。
- 把遮挡 mask 先写进一个 buffer，再和当前 single pass 重算版本比较成本。教学 demo 可以重复计算 mask，工程里更常见的是先缓存遮挡/亮度图再做后处理，这个差异要在笔记里写清楚。
- 加一张真实体积雾或深度体积光的对照截图，标注本例没有深度体积积分、没有相机空间 z 遮挡、没有阴影贴图，只是屏幕空间近似。这样能防止把“看起来像 god rays”误归为真实 volumetric lighting。
- 练习一个失败案例：把光源放到遮挡物后方或屏幕外，观察 radial blur 仍按屏幕坐标工作，可能产生不符合三维遮挡的光束；这正是 screen-space 方法的局限。
- 最后总结为“低成本后处理光束”：适合标题画面、2D 剪影、风格化太阳光，不适合作为需要精确深度关系的室内体积光方案。

### 学习拆解与前端展示补充

- 这篇应作为屏幕空间 god rays 的最小实验台。前端要把 `BA(uv)` 生成的光源 mask、遮挡 mask、光源位置通道和最终 radial accumulation 分开显示。
- 主循环应做采样点可视化：当前像素、光源位置、沿径向的采样点、每步 mask 值、`illumdecay`、累计 `occ`。这样用户会把它理解成 radial blur，而不是三维空间里的真实光线。
- Dither 需要对照：关闭 dither 的条纹、4x4/8x8 Bayer、有序纹理、随机起点偏移。前端应显示低采样数下的 banding 与 dither tradeoff。
- 工程路线要对比 bufferless 和 buffer 版：本例每次重新计算 `BA`，真实后处理管线更常见的是先缓存遮挡/亮度图再径向采样。前端可提供两种管线示意。
- 前端展示建议：做成“screen-space god rays 实验台”，包含 mask 生成、采样线、dither 模式、SAMPLES/DECAY/DENSITY/EXPOSURE 参数、bufferless vs cached buffer 对照和真实体积光边界说明。

## 其他信息

### 可复用技巧

- Screen-space god rays 可以看成从光源方向采样 occlusion mask 的径向 blur。
- 不用 buffer 也能演示算法，但会重复计算 mask。
- Bayer dither 适合打散低采样数 radial blur 的条纹。
- 把光源位置塞进临时通道是 demo 里常见的单 pass hack。
- 参数化 `SAMPLES/DECAY/DENSITY/WEIGHT` 能快速调出不同光束质感。

### 局限

- 单 pass bufferless 写法重复调用 `BA`，性能不如预先缓存遮挡 mask。
- 光束完全是屏幕空间效果，不具备真实体积深度、阴影体或相机空间遮挡。
- Bayer 抖动会引入有序纹理，低分辨率或静帧中可能可见。
- 源码未看到明确许可声明，复用前需要单独审查授权。

### 二次复查记录

### 学习定位

这个条目应归入“屏幕空间光束/径向采样”章节。它非常适合用来拆解 god rays 的最低成本版本：一张光源减遮挡 mask，沿当前像素到光源的方向采样，多次衰减累积，再用曝光参数提亮。

### 源码确认

源码里 `BA(uv)` 承担了原本 buffer pass 的角色：生成圆形遮挡、鼠标十字遮挡、半透明圆，并返回被遮挡后的光、遮挡物可视化和光源位置。`mainImage` 计算 `dtc = (coord - lightpos) * (1/SAMPLES * DENSITY)`，循环 64 次向光源方向移动采样点，乘 `illumdecay` 和 `WEIGHT` 累加。`iib` 实际返回 `dither128`，这个 Bayer 值用于扰动采样坐标。

### 和相邻案例的区别

它和 bokeh blur 都是屏幕空间多采样，但 bokeh 是固定方向的可分离卷积，本条目是以光源为中心的径向累积。它和真实体积光不同，没有相机空间深度和介质积分，遮挡关系完全由 2D mask 决定。

### 学习建议

练习时先关闭 `DITHER` 看条纹，再把 `SAMPLES` 从 16、32、64 分档比较性能和质量。随后可以把 `BA` 改成读取已有场景亮度/遮挡 buffer，这样学习者能理解 demo 写法和真实后处理管线之间的工程差异。

### 质量审计记录

- 分类确认：保持在 `material.postprocess-color` 下合理，教学书里应细分为“屏幕空间径向采样光束 / bufferless god rays”。它不是真实体积光。
- 技术可信度：现有分析准确抓住 `BA` 内联 mask、沿光源方向采样、衰减累积、Bayer dither 扰动和单 pass 重复计算。需要标清工程项目通常会把 mask 放进 buffer，而不是每次重算。
- 学习价值：适合作为后处理章节的低门槛 god rays 案例。读者能在一个文件里看懂遮挡 mask、radial blur、采样数、dither 和曝光参数的关系。
- 对照关系：可和 bokeh blur、真实体积散射、shadow volume/volumetric fog 对照。它的位置是屏幕空间近似，优点是简单，限制是缺乏深度与真实遮挡。
