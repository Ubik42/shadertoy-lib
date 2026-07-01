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

