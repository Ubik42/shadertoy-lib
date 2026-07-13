# Neptune Racing

```yaml
id: XtX3Rr
name: Neptune Racing
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XtX3Rr
local_folder: assets/love-top-1000/000218-XtX3Rr-Neptune_Racing
render_sample: artifacts/render-samples/XtX3Rr-Neptune_Racing.png
deep_status: reviewed_visual_and_code
```

## 简介

一个带声音的外星地形竞速飞行 shader。它用纹理高度场和 turbulence 生成地表，通过 sphere tracing 的 8 层 alpha/distance stack 做抗锯齿和景深，再叠加行星、星空、云层、飞行相机和程序引擎音。

## 视觉理解

截图是低空高速掠过的冰蓝外星山地，远处有巨大行星和星空，天空带紫蓝渐变和云雾。画面有电影式 DOF 和运动感，属于“程序地形飞行”而不是静态风景。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 的核心是带 stack 的 sphere tracing。`Terrain` 从多张纹理取高度，`Map` 把地形高度和 turbulence 组合成距离。`Scene` 沿 ray 前进时不只记录第一个命中，而是用 `ScoopRadius(t)` 计算采样半径，把足够贡献的 8 个地形片段 alpha 和距离压入 `aStack/dStack`。后面再遍历两个 stack，按距离恢复位置、估算法线、采样 `Albedo`，并用 `DoLighting` 合成雾化后的地表。

天空由 `GetSky`、星点纹理、`SphereIntersect` 月球和 `GetClouds` 组成。`CameraPath` 生成高速飞行曲线，相机高度贴着地形上方，roll 由前后路径夹角控制。Sound pass 复用 `CameraPath`，用路径速度和纹理噪声合成 rocket/引擎式音频，因此这不是单纯静帧 shader，而是带声音的飞行短片。

### 教学拆解建议

- 标签建议：地形飞行、scoop stack、景深抗锯齿、程序相机、程序引擎音、外星天空。
- 教学中应单独画出 stack 合成流程：march 采样、记录距离/alpha、重建位置、逐层着色。
- 音频章节可引用它作为“视觉相机路径驱动声音”的案例。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度。难度 4，定位：核心样本。

学习说明：

一个带声音的外星地形竞速飞行 shader。它用纹理高度场和 turbulence 生成地表，通过 sphere tracing 的 8 层 alpha/distance stack 做抗锯齿和景深，再叠加行星、星空、云层、飞行相机和程序引擎音。

学习要点：
- 这条是带 Sound pass 的地形飞行短片，不是单张静态外星风景。
- `Scene` 在 sphere tracing 过程中维护 alpha/distance stack，不只记录第一个地形命中。
- `ScoopRadius(t)` 随距离控制采样半径，最多 8 层地形片段再被重建、估算法线、采样 albedo 并逐层合成。
- `CameraPath` 控制高速贴地飞行，相机高度绑定到 `Terrain(cameraPos.xz)`，roll 来自路径前后方向变化。
- Sound pass 复用相机路径速度并喂给噪声合成引擎声，使速度感在画面和声音上同步。

练习方向：
- 先写一个纹理高度场地形 fly-through，相机高度始终保持在 `Terrain(cameraPos.xz)` 上方固定偏移。这个最小版本只验证贴地飞行、避免穿地和低视角速度感。
- 实现普通单命中 sphere tracing，再改成记录 4 到 8 层 alpha/distance stack，并把 stack 深度用颜色显示。对比地形边缘、薄雾和远处 alias，理解多层采样为什么能服务抗锯齿和景深感。
- 将 stack 中的距离重建成世界位置，逐层估算法线、采样 albedo 并按 alpha 合成。练习时先关闭天空和行星，只看地表层合成是否稳定，再恢复完整背景。
- 给相机路径加入前后采样计算 roll，观察高速飞行时画面倾斜对速度感的影响。记录无 roll、弱 roll、强 roll 三种版本，避免镜头倾斜过度导致学习者失去空间方向。
- 写一个简化 Sound pass，用路径速度调制噪声音量或频率，并与画面速度同步。这个练习要突出声音来自运动状态，而不是随便挂一段背景音乐。
- 做 `ScoopRadius(t)` 参数扫描。改变采样半径随距离增长的速度，观察 stack 捕捉到的地形层数量、远处稳定性和模糊感。这个机制是本例区别普通 terrain flythrough 的核心。
- 最后把行星、星空、云层和远景雾逐层加回，记录它们如何把“纹理高度场飞行”包装成外星竞速短片。静态截图只是一部分，教学预览最好提供一段短循环。
- 写边界说明：它是 audiovisual terrain flight short，依赖纹理和 Sound pass；核心是贴地相机、scoop-stack 地形采样和速度驱动引擎声，不是单张外星地形图。

## 其他信息

### 可复用技巧

- 远景地形可以用“sphere scoop stack”近似多层命中，兼顾抗锯齿、DOF 和透明过渡。
- 相机路径、画面和声音共享同一速度变量，会让视听同步更自然。
- 地形飞行要把 camera height 绑定到 `Terrain(cameraPos.xz)`，否则容易穿地或失去速度感。

### 局限

- 依赖多张纹理；Sound pass 可由 Web 查看器生成，但这份深读没有做完整听感验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应归入“地形飞行短片 / 多层采样式 sphere tracing / 视听同步”。它不是普通地形 raymarch 命中后直接着色，而是在 march 过程中维护 alpha/distance stack。`ScoopRadius(t)` 随距离控制采样半径，ray 接近地形时把贡献较大的 8 个片段压入两个 `vec4` stack，后续再按这些距离恢复位置、估算法线、采样 albedo 并逐层合成。这个做法把抗锯齿、景深和地表薄雾感揉进同一个采样结构。

地形本身依赖多张纹理高度场和 turbulence，因此重点不在“纯程序造山”，而在如何把纹理地貌组织成高速飞行体验。`CameraPath` 给出前进轨迹，相机高度绑定到 `Terrain(cameraPos.xz) + 13` 附近，roll 由未来路径方向变化推导出来，所以画面有贴地竞速的倾斜感。天空里的行星、星点、云层承担尺度叙事，避免画面只剩地表噪声。

Sound pass 的学习价值也很高。它复用同一个 `CameraPath`，用相邻时刻路径差估算速度，再把速度喂给纹理噪声合成引擎/火箭声。也就是说声音不是单独的背景音乐，而是由画面运动状态驱动的程序音效。这种共享状态让“飞得更快，声音更紧”的关系自然成立。

### 质量审计记录

审计结论：这篇应归入 terrain flight short / scoop-stack terrain rendering / procedural engine audio。它不是纯地形生成，而是把纹理地貌、贴地飞行相机、多层地表采样和声音速度反馈组织成短片。

教学手册中建议重点讲 `Scene` 的 stack 机制：ray march 时 `ScoopRadius(t)` 给每个距离一个采样半径，`Map(p)<sphereR` 时把贡献 alpha 与距离压入 `aStack/dStack`，最多 8 层；主函数再用这些距离重建位置、估算法线、采样 `Albedo`，逐层 `DoLighting` 合成。`CameraPath` 控制视觉相机，同时 Sound pass 用相邻路径点距离估算速度并驱动 `FBM` 噪声引擎声，让画面和声音共享运动状态。

质量边界：源码未见明确许可证，依赖多张纹理和 Sound pass。前端应标记为 audiovisual terrain demo，静态截图不足以表达 scoop-stack 的抗锯齿/DOF 与速度感。
