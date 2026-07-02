# Dark Transit

```yaml
id: WcdczB
name: Dark Transit
author: diatribes
source_url: https://www.shadertoy.com/view/WcdczB
local_folder: assets/love-top-1000/000169-WcdczB-Dark_Transit
render_sample: artifacts/render-samples/WcdczB-Dark_Transit.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个暗蓝色低科技隧道，中央有像发光球/透镜一样的亮形体，周围是密集点状/蜂窝状结构。画面有宽银幕黑边和强烈的冷色发光。

## 代码理解

单 Image pass，主体是 code-golf 风格的 28 步 raymarch。`P(z)=vec3(12*cos(z*vec2(.1,.12)),z)` 定义沿 z 前进的弯曲路径；相机位置为 `P(T)`，看向 `P(T+4)`。`Z/X/D` 构造沿路径前进的视线，屏幕上下超出 `abs(u.y)>.375` 时直接黑掉形成 cinema bars。

循环里 `p += D*s` 前进，`X=P(p.z)` 得到当前路径中心。`s` 是隧道距离近似：基础半径由 `cos(p.z*.6)*2+4` 调制，再减去到路径/偏移管道的距离，并加上两个 `A(F,H,K)=abs(dot(sin(F*p*K),H))/K` 形式的正弦噪声层。`e` 是随时间偏移的微小 orb 距离。实际步长取 `min(e,.01+.3*abs(s))`，颜色累加 `1/s` 和 `vec3(1,2,5)/max(e,.6)`，最后 `c*c/1e6` 抬亮和增饱和。

## 重写简介

一个极短的低步数隧道 raymarch。它沿参数曲线路径前进，用正弦噪声扰动管道距离，并把一个小 orb 的距离场转化成冷色高光。

## 可复用技巧

- 用路径函数 `P(z)` 同时驱动相机和场景中心，可以很便宜地做飞行隧道。
- 距离场不一定要精确，`abs(s)` 加小底步也能稳定推进短步数场景。
- `1/s` 与 `1/max(e,...)` 的累加是 code-golf glow 的常见近似。
- 先做宽银幕裁切可以隐藏高畸变区域并强化电影感。

## 局限

- 不是严格 SDF，步长和亮度高度耦合，容易在参数变化时爆亮或穿透。
- 注释里保留了多版 golf 历史，阅读时要以文件最上方实际代码为准。
- 场景材质全部来自距离累积，没有法线、阴影或真实表面 shading。
