# Morning Commute

```yaml
id: wdKBz1
name: Morning Commute
author: XT95
source_url: https://www.shadertoy.com/view/wdKBz1
local_folder: assets/love-top-1000/000212-wdKBz1-Morning_Commute
render_sample: artifacts/render-samples/wdKBz1-Morning_Commute.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是清晨列车车厢内部：暗色座椅、窗框和扶手形成重复透视，窗外是橙粉色城市剪影，阳光从窗外斜射进来形成明显 godrays。画面情绪是通勤、清晨、车厢内外明暗反差。

## 代码理解

这是 Common + 三个 buffer + Image 的多 pass 场景。Common 定义 train、catenary、city、map、ambient occlusion 和蓝噪声/交错 hash 等基础。Buffer A 做主 raymarch：同时渲染车厢内部结构、窗外城市、电缆/杆线，并把颜色、深度和反馈结果写出。Buffer B 基于 Buffer A 的深度/遮挡做半分辨率体积光采样，用相函数和 shadow accumulation 生成窗外太阳穿过车厢的光束。Buffer C 对远景/天空部分做 depth-aware blur。Image pass 叠加色差、godray buffer、模糊结果、调色和 vignette。

音乐输入来自 Thylacine - Train，但当前视觉主要依靠几何和光照成立。它的核心不是复杂模型，而是用程序化 SDF/重复结构塑造车厢，再让体积光承担叙事中心。

## 重写简介

一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。

## 可复用技巧

- 室内场景可以把“窗外强光 + 室内重复结构”作为主要视觉组织方式。
- Godrays 单独放半分辨率 buffer，成本低且便于后期叠加。
- 深度信息不仅用于遮挡，也能驱动远景 blur 和最终调色。

## 局限

- 依赖反馈 buffer、噪声纹理和 musicstream；声音输入没有在本地截图中验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
