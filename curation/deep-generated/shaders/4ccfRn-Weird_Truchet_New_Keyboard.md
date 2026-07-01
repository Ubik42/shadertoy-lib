# Weird Truchet | New Keyboard

```yaml
id: 4ccfRn
name: Weird Truchet | New Keyboard
author: byt3_m3chanic
source_url: https://www.shadertoy.com/view/4ccfRn
local_folder: assets/love-top-1000/000213-4ccfRn-Weird_Truchet_New_Keyboard
render_sample: artifacts/render-samples/4ccfRn-Weird_Truchet_New_Keyboard.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高饱和的万花筒式 Truchet 图案。黄、橙、粉、蓝色块沿着螺旋透视向中心卷入，黑色粗描边把每个 tile 的 L 形、方块和圆角通道分隔开。它看起来像一张不断旋转的键盘练习涂鸦，而不是几何场景或纹理材质。

## 代码理解

这是单 pass 纯程序 2D shader。`pattern(vec2 p, float sc)` 先把坐标按 tile 分格，用 `hash21(id)` 决定每格是否旋转 90 度、选择哪一种局部拼块，再用 `box` 和 `length` 拼出 Truchet 通道、短杠和小切口。函数返回两个距离：一个用于彩色实体，一个用于略外扩的黑色描边。

主函数把屏幕坐标先整体慢速旋转，再做 `vec2(log(length(uv)), atan(...))` 的 log-polar 变换。这个变换把平面 tile 拉成向中心收束的螺旋隧道。外层循环叠四层不同 scale，每层沿 x 方向随时间偏移，用 `fwidth` 做抗锯齿，并用 `hue` 给不同深度层染色。

## 重写简介

一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。

## 可复用技巧

- Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。
- `log(length)` 加 `atan` 可以把普通平铺图案变成螺旋隧道。
- 对描边和填充分别保留距离值，比直接画颜色更容易做清晰的卡通边界。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 视觉重点是装饰性图案，没有物理光照、材质或空间结构。
