# Dolphin

```yaml
id: 4sS3zG
name: Dolphin
author: iq
source_url: https://www.shadertoy.com/view/4sS3zG
local_folder: assets/love-top-1000/000275-4sS3zG-Dolphin
render_sample: artifacts/render-samples/4sS3zG-Dolphin.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是海面附近的海豚：画面里有透明水体、泡沫和水下蓝绿色光线，海豚身体呈深色剪影，像正在跃出或贴近水面游动。重点不是静态模型精度，而是水面、折射、泡沫和动物运动共同形成的瞬间感。

## 代码理解

源码没有模型数据。海豚完全由 SDF 生成：`sdDolphin` 用一条 11 段左右的骨架曲线控制身体中心线，再沿身体参数改变半径，叠加胸鳍、背鳍、尾鳍等局部 SDF，通过 smooth min 拼成整体。`anima` 和 `anima2` 把游动、跳跃和身体弯曲混合在一起。

水面也不是独立模拟，而是 `sdWater` 里的 fBM 波形加上来自海豚距离场的扰动；当海豚接近或跃出水面时，`abs(sdDolphinCheap(p))` 一类近似距离会参与制造水花。渲染阶段分开求 `intersectDolphin` 与 `intersectWater`，再用水面法线、天空反射、折射、次表面光和 specular 组合画面。

## 重写简介

一个无模型的程序化海豚 shader。它用骨架驱动的 SDF 生成海豚身体和鳍，用动画函数控制游动与跃起，并让海豚距离场反过来扰动水面，形成泡沫、折射和水下光感。

## 可复用技巧

- 有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。
- 用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。
- 水体真实感很大程度来自法线、反射、折射和泡沫的配合。
- 动物动画可以先做骨架参数，再让 SDF 跟随骨架变形。

## 局限

- 源码头部明确写有禁止 AI 训练/再分发等限制；本地理解记录可以保留，后续数据集训练或公开发布必须排除。
- 作者在注释中也说明几何、UV 和水面法线存在取舍，不是严谨生物模型。
- 构图围绕单只海豚设计，复用到多角色场景需要重写动画和遮挡。

## 二次复查记录

这篇适合放在“骨架曲线驱动的有机 SDF”章节。它没有加载海豚模型，甚至不是简单几个椭球拼接，而是用沿身体方向的参数化骨架控制整体形态：先得到身体中心线和局部姿态，再根据身体段位置改变半径和附件。这样它比静态 SDF 动物更值得学习，因为动画和造型是同一套参数在驱动。

`sdDolphin()` 通过 `anima()` / `anima2()` 取得跳跃、游动和身体弯曲参数，在多个身体段上计算中心位置、半径和方向。躯干、头部、尾部、胸鳍、背鳍和尾鳍通过局部距离场与 smooth min 组合成整体。`sdDolphinCheap()` 是低成本近似版本，不追求精细命中，而用于水面碰撞/泡沫估计，这种“精确 SDF 渲染 + cheap SDF 交互”的分工很实用。

水面不是独立背景。`sdWater()` 基于 fBM 波形生成海面距离，但会读取 `abs(sdDolphinCheap(p))` 一类信息，把海豚接近水面的区域变成扰动、泡沫和遮蔽。主渲染分别 `intersectDolphin()` 和 `intersectWater()`，命中水面后根据水面法线混合天空反射、折射、水下颜色和泡沫；命中海豚后还会根据水面高度处理被水遮挡/透射的部分。

手册中应把它和 `Ladybug` 对照：`Ladybug` 是静物式微距 SDF 生物，依靠材质和 DOF 成片；`Dolphin` 是运动中的骨架曲线动物，价值在角色和水面互相影响。复用时最值得保留的是身体参数曲线、cheap interaction field 和分开求交的水/角色管线。

## 质量审计记录

审计结论：这篇是严格受限许可下的骨架式有机 SDF 与水面交互案例。截图中海豚被半透明水面、泡沫和焦散覆盖，源码中对应 `sdDolphin` 精细角色、`sdDolphinCheap` 交互近似、`sdWater` 水面和分开的 `intersectDolphin`/`intersectWater` 渲染路径。

学习重点是“角色距离场反向影响环境”。海豚本体由 11 段左右的动画骨架、半径曲线、胸鳍/背鳍/尾鳍局部 SDF smooth min 组成；水面用 cheap dolphin SDF 估算接近程度，生成 splash、foam、occlusion 和水下遮挡。这比只做一个动物模型更值得讲，因为角色和流体视觉互相耦合。

许可边界必须醒目标注：源码声明不能托管、分发、改作、商业/非商业项目使用、NFT 或 AI 训练。教学手册只能讲结构、截图观察和链接引用；可复用部分应重新实现“骨架曲线动物 + cheap interaction field + 水/角色分开求交”的思想。
