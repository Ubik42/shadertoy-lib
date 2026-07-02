# cube wave 3

```yaml
id: lcSGDD
name: cube wave 3
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/lcSGDD
local_folder: assets/love-top-1000/000172-lcSGDD-cube_wave_3
render_sample: artifacts/render-samples/lcSGDD-cube_wave_3.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底白线的 wireframe cube 网格。左侧立方体排列整齐，右侧像波浪一样逐渐旋转扭曲，形成一片由线框立方体构成的传播波。

## 代码理解

单 Image pass，无外部输入。`segment` 计算点到线段距离，用来画线。`T(vec3 p)` 是简化投影函数：对 3D 点依次做 `xy`、`xz`、`yz` 旋转后返回 `p.xy`，没有真正透视，整体更像等距/正交投影。

主函数把屏幕分成大小 `M=vec2(2,2.3)` 的 tile。外层 `k<4` 检查当前 tile 周围 2x2 个 cube，保证跨边界线条不断。每个 cube 的相位 `t = tanh(-.2*(J.x+J.y)+mod(2*iTime,10)-1.6)*.785`，使旋转波沿网格传播。内层 `a` 每 90 度取一组顶点 `A/B`，宏 `L(A,B)` 用 `smoothstep` 根据线段距离累加三类边，画出完整 cube。

## 重写简介

一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成从左到右传播的 cube wave。

## 可复用技巧

- 线框几何可先把 3D 顶点投影成 2D，再用 point-segment distance 画边。
- 对 tile 图案，采样周围 2x2 cell 可以避免边界裁切。
- `tanh(phase)*angle` 能让旋转波有柔和进入和饱和停止。
- 宏封装线段绘制能让短代码中的重复边绘制更清晰。

## 局限

- 没有透视、遮挡和深度排序，线框只是 2D 绘制结果。
- 立方体边没有材质或颜色编码，视觉重点单一。
- 适合作短代码图案，不适合作复杂 3D 场景基础。
