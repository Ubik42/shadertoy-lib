# Analytic Motionblur 2D

```yaml
id: MdSGDm
name: Analytic Motionblur 2D
author: iq
source_url: https://www.shadertoy.com/view/MdSGDm
local_folder: assets/love-top-1000/000307-MdSGDm-Analytic_Motionblur_2D
render_sample: artifacts/render-samples/MdSGDm-Analytic_Motionblur_2D.png
deep_status: reviewed_visual_and_code_mit_analytic_2d_motionblur_quality
```

## 视觉判断

截图是灰色背景上多枚彩色胶囊/圆盘运动轨迹。每个物体不是简单画圆，而是沿运动方向拖成柔和的椭圆/胶囊状模糊，颜色在重叠处自然混合。

## 代码理解

单 Image pass，MIT license。`diskWithMotionBlur` 是核心：把像素点 `puv` 和一个线性移动圆盘的位置/半径 `dpr`、速度 `dv` 代入 swept disk 判断。圆盘在一帧快门时间内经过像素的覆盖条件会变成二次方程，`h=b*b-a*c` 是判别式；若有交点，就算出进入/离开时间 `ta/tb`，以 `tb-ta` 作为覆盖率混合颜色。

`getPosition` 和 `getVelocity` 用同一组正弦轨道公式生成圆盘当前位置与解析速度，避免数值差分。主循环生成 16 个不同半径/颜色的 disk，每个用 `diskWithMotionBlur` 叠到背景上。最后做 gamma 和少量噪声。

## 重写简介

一个解析 2D 运动模糊示例。它不靠多次时间采样，而是把线性移动圆盘对像素的扫掠覆盖写成二次方程，直接求出一帧快门内该像素被圆盘覆盖的时间比例，并用这个比例混合出平滑的运动拖影。

## 可复用技巧

- 运动模糊可转化为“像素与 swept shape 的时间覆盖率”，不一定需要 temporal supersampling。
- 若位置函数可微，最好显式写 `getVelocity`，避免帧间差分误差。
- 对圆盘/胶囊类 2D 物体，解析 blur 非常便宜且干净。
- MIT license 让它适合作为算法教学/复用样本。

## 局限

- 当前只覆盖线性移动 disk，复杂形状或旋转物体需要重新推导。
- 多个物体的遮挡关系只是顺序混色，不是严格透明/深度合成。
- 这是 2D 技法，不适用于一般 3D raymarch 场景的全局运动模糊。

## 二次复查记录

这是讲“解析时域覆盖”的经典小 shader。大多数入门运动模糊会沿时间采样很多次再平均，成本直接乘以采样数；这里把问题换成：一个圆盘在当前快门时间内沿速度 `dv` 线性扫过，某个像素点有多少比例时间落在圆盘内部。只要能求出进入时间 `ta` 和离开时间 `tb`，覆盖率就是 `tb-ta`，不需要真的渲染十几帧。

`diskWithMotionBlur` 的推导非常适合教学。像素相对圆心的向量是 `xc = puv-dpr.xy`，圆盘中心沿 `dv*t` 移动，条件是 `dot(xc + dv*t, xc + dv*t) <= r*r`。展开后得到二次方程，`a=dot(dv,dv)`、`b=dot(dv,xc)`、`c=dot(xc,xc)-r*r`，判别式 `h=b*b-a*c` 判断扫掠线段是否穿过圆。若有交点，就把解裁剪到快门区间 `[0,1]`，再用裁剪后的长度混合颜色。

代码里 `getPosition` 和 `getVelocity` 使用同一套正弦轨道的解析导数，这比用上一帧位置差分更干净：速度和位置严格一致，不受帧率、时间步长或数值差分噪声影响。主循环只是生成 16 个不同半径、相位和颜色的 disk，逐个调用解析覆盖函数，所以画面干净、拖影边界稳定。

它的独特亮点不是“画了模糊圆”，而是展示了一个重要思想：当形状和运动足够简单时，抗锯齿、透明度和运动模糊都可以转成面积/时间覆盖问题。迁移到 UI 粒子、2D 子弹轨迹、音游 note、矢量图形拖影时很有用；如果对象会旋转、变形、遮挡或进入 3D 透视，仍然需要重新推导 swept shape 或回到采样法。

## 质量审计记录

这篇应归入“解析 2D 运动模糊 / 时间覆盖率”。它不是通过多次渲染采样做 temporal blur，而是直接求一个线性移动圆盘在快门时间内覆盖某个像素的比例，因此非常适合作为算法教学条目。

`diskWithMotionBlur()` 是完整核心。像素相对圆心为 `xc`，圆心沿速度 `dv*t` 移动，覆盖条件展开成二次方程：`a=dot(dv,dv)`、`b=dot(dv,xc)`、`c=dot(xc,xc)-r*r`，判别式 `h=b*b-a*c` 判断是否穿过像素。若有交点，进入/离开时间 `ta/tb` 被裁剪到 `[0,1]`，`tb-ta` 就是混色覆盖率。

`getPosition()` 和 `getVelocity()` 使用同一组正弦轨道的解析表达式，位置和速度严格一致，这比帧间差分更适合作为教学样本。16 个圆盘只是不同相位、半径和颜色的实例，真正可迁移的是“swept shape 时间覆盖率”这个思想。

源码标注 MIT，适合复用；但它只覆盖线性移动 disk/胶囊类效果。旋转、多边形、变形对象、深度遮挡或 3D 场景需要重新推导 swept shape，或退回时间采样。
