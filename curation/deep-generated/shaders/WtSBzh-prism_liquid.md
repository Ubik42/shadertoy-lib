# prism liquid

```yaml
id: WtSBzh
name: prism liquid
author: louis_C
source_url: https://www.shadertoy.com/view/WtSBzh
local_folder: assets/love-top-1000/000241-WtSBzh-prism_liquid
render_sample: artifacts/render-samples/WtSBzh-prism_liquid.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是青绿色背景上的透明棱镜和液滴：中心有白色三棱锥/棱镜，周围漂浮着玻璃状液体团块，景深明显，边缘有折射和轻微彩色噪声。它像一个实验性的液态玻璃小品。

## 代码理解

Buffer A 是主渲染。`map(p)` 先用 `moda` 对 xz 做角向重复，生成棱镜/中心形体，再用 18 组随机胶囊和球体通过 `smin` 融合出漂浮液滴。`vt` 和 `t2` 这类全局值记录液体距离/纹理状态，后续用于透明度和折射。

主循环先与包围球相交，只在球内最多 marching 48 步。命中表面后根据当前在内侧还是外侧翻转 `side`，用法线和 `refract(r,n,1.+0.1*side)` 改变射线方向，模拟穿过透明液体/棱镜的多次折射。最终把反射天空、折射背景、overlay 混合和屏幕噪声合成。Sound pass 还用相似噪声函数生成同步的实验声音。

## 重写简介

一个透明棱镜与液滴的 raymarch 小品。它用角向重复、球/胶囊 smooth min 生成液态玻璃形体，再在命中时翻转内外侧并折射射线，配合天空反射、景深感和声音 pass，形成柔和的 prism liquid 画面。

## 可复用技巧

- 透明体 raymarch 可用 `side` 跟踪内外，命中后翻转并继续折射射线。
- `moda` 角向重复适合快速生成棱镜/放射结构。
- 多个随机胶囊和球用 `smin` 融合，是做液滴团块的轻量办法。
- 视觉噪声函数和 sound pass 共用节奏，能让小品更统一。

## 局限

- 代码变量名很短且实验性强，维护成本较高。
- 折射是艺术近似，不是精确多介质光线追踪。
- 未在源码中看到明确许可声明。

## 二次复查记录

prism liquid 应归入“透明折射小品 / 液态玻璃近似 / 音画实验”分支。它看起来像液体和棱镜，但本质不是流体模拟，而是一个 raymarched 透明距离场：中心角向重复体加上随机胶囊、球体的 smooth min 融合，命中后反复翻转内外侧并折射射线。

`map` 先用 `moda` 对 xz 做角向重复，`vrt` 由时间噪声控制重复数量，形成中央棱镜/放射形体。随后 `p3` 会随 y 和噪声扭动，并在 18 次循环中生成随机 capsule 和 sphere；这些形体用 `smin` 融合到 `s2`，全局 `vt` 保存液滴距离，`t2` 保存纹理/噪声状态。这里的“液体感”来自 smooth min、扭曲坐标和时间噪声，而不是速度场或压力求解。

主渲染先用包围球限制体积范围，只在球内最多 48 步。`side = sign(map(p))` 记录当前在表面外侧还是内侧；命中后用 `nor(p) * side` 得到朝向正确的法线，计算 sky reflection，再 `side = -side`，让射线用 `refract(r, n, 1. + 0.1 * side)` 穿过下一层。这个方法很粗糙，但能以很短代码模拟玻璃/液滴的多次折射。

Image pass 做少量多采样拷贝，Sound pass 使用相似的噪声节奏和合成函数生成实验性声音。教学上它适合说明“液态玻璃”的低成本拼法：形体靠 smooth min 和扭曲，材质靠折射、反射天空和边缘噪声，统一感靠视觉/声音共享噪声语法。它不适合作为真实液体或物理 prism dispersion 的参考。

## 后续复查重点

- 前端分类中应标为“透明折射/液态玻璃近似”，不要标成真实流体模拟。
- 教学书可把它和 `a study of glass`、`Realistic Eye` 的折射层进行对照。
- 后续本地预览应同时验证 Sound pass，记录音频是否真正与视觉节奏一致。

## 质量审计记录

审计结论：这篇应归入 transparent raymarch / liquid glass approximation / audio-visual sketch。截图中的棱镜和液滴不是流体模拟，而是角向重复体、胶囊/球 smooth min、包围球内反复折射射线共同形成的液态玻璃近似。

教学手册中建议按“形体、穿透、后期、声音”拆：`moda` 给中心体做角向重复，18 组随机 capsule/sphere 经 `smin` 融合成漂浮液滴，`side=sign(map(p))` 记录内外侧，命中后翻转 `side` 并用 `refract(r,n,1.+0.1*side)` 继续穿过透明距离场。Image pass 做多采样模糊和暗角，Sound pass 用相近噪声节奏合成实验声音，使视觉和音频共享同一类随机语法。

质量边界：源码未见明确许可证；折射是艺术近似，不处理真实色散、多介质能量守恒或流体动力学。本地能力标记应同时记录 sound pass，后续需要在前端预览里验证音频输出是否实际可听。
