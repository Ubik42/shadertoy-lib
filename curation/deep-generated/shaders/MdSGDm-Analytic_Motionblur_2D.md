# Analytic Motionblur 2D

```yaml
id: MdSGDm
name: Analytic Motionblur 2D
author: iq
source_url: https://www.shadertoy.com/view/MdSGDm
local_folder: assets/love-top-1000/000307-MdSGDm-Analytic_Motionblur_2D
render_sample: artifacts/render-samples/MdSGDm-Analytic_Motionblur_2D.png
deep_status: reviewed_visual_and_code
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

