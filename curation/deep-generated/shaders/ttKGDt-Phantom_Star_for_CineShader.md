# Phantom Star for CineShader

```yaml
id: ttKGDt
name: Phantom Star for CineShader
author: kasari39
source_url: https://www.shadertoy.com/view/ttKGDt
local_folder: assets/love-top-1000/000440-ttKGDt-Phantom_Star_for_CineShader
render_sample: artifacts/render-samples/ttKGDt-Phantom_Star_for_CineShader.png
deep_status: reviewed_visual_and_code_phantom_ifs_volume_accumulation_quality
```

## 视觉判断

截图是淡蓝白色的放射状万花筒/冰晶结构，中心有对称星形，周围模糊扩散成半透明晶体。它没有硬表面，而是体积累积造成的“幻影”亮度。

## 代码理解

单 Image pass。`ifsBox` 对空间反复 `abs(p)-1.0` 并旋转，得到 IFS box 分形。`pmod` 对 xy 做极角重复，`map` 再对 x/y/z 做周期 mod，所以结构既有环形对称，也沿 z 方向重复。

主循环不是传统表面 raymarch，而是 Phantom Mode：每步取 `dist = max(abs(map(pos)), 0.02)`，用 `exp(-dist*3.0)` 积累体积亮度。特定距离周期内 `acc2` 加强，最后形成发亮星形和雾化晶体。

## 重写简介

一个 IFS box 体积幻影 shader。它把周期空间、极角重复和反复折叠盒子组合成星形分形，再沿视线累积距离场附近的指数亮度，得到像冰晶、幻星或万花筒能量体一样的半透明画面。

## 可复用技巧

- `abs(map)` 累积适合做“发光体积”，不用停在表面。
- 极角重复 `pmod` 可以快速做星形/万花筒对称。
- IFS box 是生成晶体状抽象结构的高性价比模块。

## 局限

- 几何语义抽象，不适合直接标注成具体物体。
- 画面主要靠高曝光体积累积，细节不易精确控制。
- CineShader 模板类 shader 应与普通 Shadertoy 输入差异分开记录。

## 二次复查记录

这篇适合放在“Phantom Mode 体积分形”的章节。它和普通 SDF raymarch 的差别很大：不是沿 ray 找到第一个表面就停，而是在距离场附近不断累积指数亮度。这样距离场不再是硬表面定义，而变成一个发光密度提示器，视觉上得到半透明冰晶/星形幻影。

结构层由三部分组成。`pmod(p.xy, 5.0)` 做极角重复，把空间折成五重星形/万花筒对称；`ifsBox(p)` 反复 `abs(p)-1.0` 并旋转，生成盒子 IFS 分形；`map(p,cPos)` 再对 xyz 做周期 mod，让结构沿深度方向重复。这个组合让画面既有中心星形，也有纵深里的晶体层。

主循环里 `dist = max(abs(map(pos,cPos)),0.02)`，然后 `a=exp(-dist*3.0)` 累积到 `acc`。距离越接近隐式结构，指数项越亮；但因为取了 `abs`，内外两侧都会发光，不再区分表面法线。`acc2` 只在特定周期距离内加强，给中心和环状部分额外亮度。

手册中可以把它和 `Ether`、`Zippy Zaps` 对照：三者都不是严格表面渲染，但 `Phantom Star` 最依赖距离场分形结构，`Ether` 是极简隐式梯度发光，`Zippy Zaps` 是短代码奇异亮线。复用时要先决定是否需要“表面”，如果只需要幻影发光体，这种累积方式比完整材质模型更直接。

## 质量审计记录

这篇应归到“Phantom Mode / IFS 体积分形 / 万花筒发光体”。它不是表面材质，也不是常规 raymarch 命中；距离场在这里只是密度提示器，画面来自沿射线累积的指数亮度。本地样张的淡蓝冰晶、五重中心星形和半透明扩散都符合这个机制。

源码的形体层很短：`pmod(p.xy, 5.0)` 做五重极角重复；`map()` 对 xyz 做周期 `mod`；`ifsBox()` 反复 `abs(p)-1.0` 并旋转，最后取 box 距离。渲染层的关键是 `dist = max(abs(map(pos,cPos)), 0.02)` 和 `a = exp(-dist*3.0)`，每步把接近隐式结构的位置累积到 `acc`，并用 `acc2` 在特定距离周期上加强亮度。

教学上它适合说明“距离场不一定只用于找表面”：同一套 SDF/IFS 也可以当作体积密度场采样。源码未见标准许可证声明，知识库中应学习 Phantom 累积模式和对称折叠结构，直接复用整段代码时谨慎处理来源。
