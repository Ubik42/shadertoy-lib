# Puffy

```yaml
id: ltdyDl
name: Puffy
author: Kali
source_url: https://www.shadertoy.com/view/ltdyDl
local_folder: assets/love-top-1000/000161-ltdyDl-Puffy
render_sample: artifacts/render-samples/ltdyDl-Puffy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色水体里的小河豚角色，主体在画面中心偏暗处，周围有水下散射、光点和雾化背景。角色体积较小，但能看出鱼眼和鳍尾轮廓。

## 代码理解

单 Image pass，是一套完整 SDF 角色建模和水下背景。代码使用大量全局变量保存眼睛、嘴、鳍、尾巴、膨胀程度、光照方向和动画状态。

建模由多个函数组成。`body` 是变形椭球主体，会随 `puff` 膨胀；`thorns` 在身体上生成刺状 displacement；`skin` 用分形迭代给表皮细小起伏。`finn`、`finns`、`tail` 分别用扇形/薄片距离函数和时间旋转做鱼鳍和尾巴摆动。

眼睛和嘴是局部 SDF。`mouth(p)` 用 `dir_mouth` 对齐到嘴方向，再用椭圆距离和 `max(-p.x, mo)` 切出嘴部凹陷。`eye` 是小球，`color_eyes` 再在眼睛局部坐标中画瞳孔和高光。

`de(p)` 是总距离函数。它先做身体摆动旋转，再计算各部件距离，用 `smin/smax` 平滑合并身体、眼睛、鳍、尾和嘴。函数还设置 `heye/hmouth/hfinns/htail` 等命中标志，供颜色函数按部位切换材质。

背景 `fractal(p)` 是水下分形雾。`march` 最多 80 步，命中后求 normal、阴影、反射方向和部位颜色；未命中或反射部分混合水色 glow、分形背景和沿路近表面积累 `v`。相机默认围绕鱼缓慢运动，鼠标可控制观察方向。

## 重写简介

一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。

## 可复用技巧

- 角色 SDF 可以在距离函数里同时记录“哪个部件命中”，让材质函数不用重新判断所有形状。
- `smin/smax` 组合适合把生物部件柔和接入主体，避免硬拼接。
- 水下氛围可通过命中前的近表面积累和背景分形共同营造。

## 局限

- 角色细节大量依赖经验形变和全局变量，拆改成本较高。
- 本地截图中主体偏小，细节需要较大窗口或不同时间点更容易观察。
