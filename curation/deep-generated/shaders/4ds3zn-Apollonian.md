# Apollonian

```yaml
id: 4ds3zn
name: Apollonian
author: iq
source_url: https://www.shadertoy.com/view/4ds3zn
local_folder: assets/love-top-1000/000263-4ds3zn-Apollonian
render_sample: artifacts/render-samples/4ds3zn-Apollonian.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是金色 Apollonian/Kleinian 分形空间，充满大小层层嵌套的圆孔和管状壳面。画面中央形成深洞，周围像蜂窝、珊瑚和建筑拱廊混合的连续结构，材质偏金属/陶瓷，细节非常密。

## 代码理解

核心是 `map(vec3 p, float s)`。它在 8 次循环中先把空间通过 `fract` 折叠回 `[-1,1]` 区间，再根据 `r2 = dot(p,p)` 做球反演缩放：`k = s/r2`，同时累积 `scale`。最终距离估计返回 `0.25*abs(p.y)/scale`，得到无限嵌套的 Apollonian 结构。

`orb` 是 orbit trap，循环中记录 `abs(p)` 和 `r2` 的最小值；渲染时用它控制金色/橙色材质变化和假遮蔽。`trace` 最多 512 步 raymarch，`calcNormal` 用四面体式有限差分估算法线，`render` 叠加方向光、背光、Fresnel 和指数雾化。

## 重写简介

一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。

## 可复用技巧

- `fract` 空间折叠加 `p *= s/dot(p,p)` 是 Apollonian 类分形的核心套路。
- orbit trap 可同时服务颜色、假 AO 和局部细节强化。
- 对高频分形，法线精度应随命中距离缩放。
- 单色金属调色能突出复杂几何而不让画面过乱。

## 局限

- 源码明确禁止托管、再分发、商业/非商业项目使用以及未授权神经网络训练；这里只能作为本地理解资料。
- 分形结构不可局部编辑，参数变化会整体改变空间。
- 512 步 marching 成本较高，适合展示而非轻量实时场景。

