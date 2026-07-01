# Phantom Star for CineShader

```yaml
id: ttKGDt
name: Phantom Star for CineShader
author: kasari39
source_url: https://www.shadertoy.com/view/ttKGDt
local_folder: assets/love-top-1000/000440-ttKGDt-Phantom_Star_for_CineShader
render_sample: artifacts/render-samples/ttKGDt-Phantom_Star_for_CineShader.png
deep_status: reviewed_visual_and_code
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

