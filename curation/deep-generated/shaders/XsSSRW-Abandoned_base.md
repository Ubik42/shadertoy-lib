# Abandoned base

```yaml
id: XsSSRW
name: Abandoned base
author: reinder
source_url: https://www.shadertoy.com/view/XsSSRW
local_folder: assets/love-top-1000/000173-XsSSRW-Abandoned_base
render_sample: artifacts/render-samples/XsSSRW-Abandoned_base.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条昏暗的废弃基地通道，画面上下有黑边，走廊里有黄褐色灯光、反射水面和远处模糊结构。它的重点是潮湿地下设施的空间氛围，而不是单个物体。

## 代码理解

Image pass 加 Sound pass。Image 中 `xoffset(z)` 让走廊中心随 z 缓慢左右摆动，`getSectorId` 每 12 个单位划分一个随机 sector。`map` 把空间折回当前 sector，组合倾斜盒壳、内盒差集、平行管道、水面、滴水波纹、可选天花圆柱缺口和旋转十字结构。`mapMaterial` 用同一几何返回材质 id。

`intersect` 先做 128 步主 raymarch，命中后计算法线并发射一次反射光线，最多 64 步。`shade` 根据 sector hash 选择灯位置和颜色，用三向纹理、bump、AO、soft shadow、距离雾和水面反射系数组织材质。Sound pass 复用 sector 概念，合成 lamp buzz、ceiling wind 和 step/drop 类脉冲，并按 z 位置混合前后几个 sector 的声音。

## 重写简介

一个带程序化音频的废弃基地走廊。它按 z 方向重复 sector，用 SDF 组合通道、管道、水面和随机天花结构，再通过一次反射 ray、sector 灯光、雾和 sound pass 建立潮湿地下空间感。

## 可复用技巧

- 走廊类场景适合用 `mod(z, sectorLength)` 做局部重复，再用 sector hash 控制差异。
- 主命中后再追一次反射 ray，是水面/金属通道性价比很高的增强。
- 视觉 sector 和声音 sector 共用 id，可以让程序化音频跟空间结构同步。
- 黑边构图、固定前进相机和雾能强化“短片镜头”感。

## 局限

- 反射只追一次，水面多次反射和折射被简化。
- 固定镜头和黑边构图很强，交互自由视角下可能暴露重复结构。
- Sound pass 与画面参数耦合，单独复用画面时需要清理音频逻辑。
