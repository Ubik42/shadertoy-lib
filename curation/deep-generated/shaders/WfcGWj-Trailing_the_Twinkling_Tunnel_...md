# Trailing the Twinkling Tunnel ..

```yaml
id: WfcGWj
name: Trailing the Twinkling Tunnel ..
author: mrange
source_url: https://www.shadertoy.com/view/WfcGWj
local_folder: assets/love-top-1000/000335-WfcGWj-Trailing_the_Twinkling_Tunnel___
render_sample: artifacts/render-samples/WfcGWj-Trailing_the_Twinkling_Tunnel_...png
deep_status: reviewed_visual_and_code_cc0_gyroid_tunnel_audiovis_quality
```

## 视觉判断

截图像从发光洞穴或隧道中向深处看：两侧是奶白、橙金、红褐色的连续软曲面，中间远处有一个小亮点，底部有类似湿地反射的暗面。它不是传统硬表面洞穴，更像 gyroid 曲面被扭曲、镜像和体积感着色后的抽象隧道。

## 代码理解

Image + Sound。描述里标明 CC0。Image pass 很短，是一种代码高尔夫式 raymarch：核心 `g`/gyroid 距离函数用三角函数组合出周期性孔洞曲面，主循环沿视线前进，把坐标随深度扭转、重复、缩放，并在 y 方向做镜像来得到地面/反射感。

画面色彩来自距离场、步进累积、深度雾和几组暖色/冷色混合，亮点和高光主要由接近曲面时的距离响应产生。Sound pass 同样很短，用紧凑的 harmonic/节拍表达式生成伴随音轨，因此这个作品本质上是一个完整的 audiovis shader。

## 重写简介

一个极简 gyroid 隧道 audiovis shader。Image pass 用紧凑的距离函数 raymarch 周期性曲面，并通过深度扭转、镜像反射、暖色调光照和雾化做出发光洞穴隧道；Sound pass 用短小表达式补上同步音轨。

## 可复用技巧

- Gyroid 距离函数可以用很少代码生成丰富的洞穴/隧道截面。
- 沿深度旋转或扭曲采样坐标，可以让静态周期结构产生前进感。
- 将 y 方向镜像为“反射地面”，是低成本增强空间感的办法。
- CC0 描述让它更适合作为可公开复用的技法样本。

## 局限

- 代码极度压缩，可读性弱，适合学习效果构造，不适合直接当工程模块。
- 几何是抽象 gyroid 曲面，不对应真实洞穴模型。
- Sound pass 在当前报告中只做代码级理解，没有导出音频文件或做完整听感验证。

## 二次复查记录

这篇虽然代码很短，但很适合讲“极简距离场如何做出完整空间”。`g(p,s)` 是 gyroid 距离场的压缩写法，用 `dot(sin(p), cos(p.zxwy))` 形成周期性孔洞；主循环最多 78 步，沿视线累加 `z += d + 5E-4`。这个很小的 epsilon 会让洞壁有一点半透明/发光感，距离不是只用于命中，也直接参与亮度累积。

空间感来自几个压缩技巧：`q.z += T/30` 让相机持续穿行；`q.y = abs(q.y + .1)` 把下半空间镜像成类似水面反射；`p.xy *= mat2(cos(...))` 用余弦向量近似旋转矩阵，按深度扭转洞壁；`abs(g(p,8.) - g(p,24.))/4` 把两个尺度的 gyroid 相减，得到细节更多的薄壳/纹理。最终颜色不是表面着色，而是每一步把 `p / d` 式 glow 累积起来，再用 `tanh` 做软 tonemap。

Sound pass 也符合 demoscene 取向：多层循环生成谐波、指数包络和调制音色，与画面的短代码风格一致。手册里应把它作为“代码高尔夫/4k 思路”的案例：读者不应照抄压缩写法，而要拆出 gyroid、深度扭转、镜像反射、距离发光累积和 tanh 压缩这几个可迁移技巧。

## 质量审计记录

这篇应作为“极简 gyroid 隧道 + audiovisual”案例处理。画面不像真实洞穴或模型场景，而是用很短的距离场公式、深度扭转、镜像和距离累积制造穿行空间；Sound pass 则用同样紧凑的表达式补出音轨。

Image pass 的学习抓手是 `g(vec4 p,float s)`。它用三角函数组合 gyroid 周期曲面，主循环在视线方向步进约 78 次，同时把坐标随深度旋转、缩放和推进。`q.y = abs(q.y + .1)` 制造下方镜像反射，`abs(g(p,8.) - g(p,24.))/4` 用两个尺度的 gyroid 差值生成薄壳和细节。

光感不是传统表面着色，而是 march 过程中把接近曲面的距离响应持续累加，最后用 `tanh` 压缩高亮。因此它适合教学“距离场不只用于命中，也能作为体积 glow 积分信号”。这种写法可迁移到抽象隧道、能量管道、音乐视觉和 demo 场景。

源码描述为 CC0，适合纳入可复用案例；但代码高度压缩，教材中应给展开版伪代码，而不是要求读者直接阅读原式。
