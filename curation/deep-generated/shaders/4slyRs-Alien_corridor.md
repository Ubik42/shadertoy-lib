# Alien corridor

```yaml
id: 4slyRs
name: Alien corridor
author: zguerrero
source_url: https://www.shadertoy.com/view/4slyRs
local_folder: assets/love-top-1000/000201-4slyRs-Alien_corridor
render_sample: artifacts/render-samples/4slyRs-Alien_corridor.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是色彩强烈的异星有机走廊。红色柱状/肉质结构从上下或两侧伸出，背景有蓝绿雾和强 bloom，通道向前延伸。表面有噪声 bump，像湿润的生物洞穴或外星飞船内部。

## 代码理解

Buffer A 负责真正的 raymarch。`distfunc` 先按 z 轴扭曲坐标，把平面走廊和重复柱体混合。走廊主体由 `planesDistance - abs(pos.y)` 控制上下边界，叠加高度贴图造成不平；柱体通过重复空间 `mod` 放置小球/椭球，尺寸随时间和 z 变化。`smin` 把走廊与柱体平滑融合，得到有机连接。

命中后，代码用噪声贴图做 heightmap/bumpmap，按高度和 mask 在绿蓝地面色与红色柱体之间混合。光照包含 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是三个半径递增的 5x5 blur pass，Image 再把原图和模糊结果按暗角混合，形成 bloom 和 vignette。

## 重写简介

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

## 可复用技巧

- 有机走廊可由“上下平面距离 + 重复椭球柱体 + 平滑并集”快速搭建。
- 将相机附近光源和 rim light 结合，能让窄走廊的表面轮廓更清晰。
- 三段模糊链再平方叠加，是简单但有效的 bloom 做法。

## 局限

- 贴图噪声对表面质感贡献较大，脱离通道资源后需要替换。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
