# Fur Distance Field

```yaml
id: XsfSR8
name: Fur Distance Field
author: hat
source_url: https://www.shadertoy.com/view/XsfSR8
local_folder: assets/love-top-1000/000122-XsfSR8-Fur_Distance_Field
thumbnail: assets/love-top-1000/000122-XsfSR8-Fur_Distance_Field/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_sdf_radial_fur_density_deep
draft_source: curation/generated/shaders/XsfSR8-Fur_Distance_Field.md
```

## 视觉判断

画面是一个黑底上的毛绒球状物：中心较暗，边缘和外层有大量细密径向毛发，整体像把一个变形 SDF 球包上一层半透明毛发壳。它不是传统表面 shader，也不是普通体积雾，而是在命中距离场表面后继续沿射线积分毛发密度。

这个案例适合学习“如何把 SDF 表面的形变映射到毛发密度”。它的思路比真实毛发渲染简单很多，但结构清楚。

原始标签包括：raymarching, distancefield, fur。

原始描述线索：apply the deformations from the distance field to the fur density in the radial direction, and the shading from the original field.

## 代码理解

这是 single image pass，依赖一张噪声纹理作为毛发分布。核心分两段：先 raymarch 基础 SDF，命中后在毛发壳层中做 front-to-back 体积合成。

- GLSL 行数：195
- GLSL 字节数：4799
- 主要函数名：`map`, `ray_marching`, `gradient`, `cartesianToSpherical`, `furDensity`, `furNormal`, `furShade`, `shading`, `ray_dir`
- 关键技术：deformed sphere SDF、spherical UV、fur shell density、density gradient normal、front-to-back alpha accumulation

### 基础 SDF

`map(p)` 是一个变形球。它先对 p 做 y 偏移和 y 轴旋转，再计算 `length(p) - r`，并叠加三角函数扰动。这个扰动让球面不完全圆，后续毛发层也会跟着变形。

先有基础 SDF 是关键：毛发不是独立漂浮的体积，而是围绕这个距离场表面组织。

### 球面 UV 和径向参数

`cartesianToSpherical(pos)` 把空间点转换成球面 uv，同时根据半径计算 `t`：当前位置在毛发层中的深度比例。uv 的 y 还会根据 `t*t*elevation` 做偏移，让毛发图案受球体形变/动画影响。

也就是说，同一张噪声纹理不是简单贴在屏幕上，而是贴在变形球的球面坐标中。

### 毛发密度

`furDensity(pos)` 先用球面 uv 采样纹理，再用 smoothstep 把纹理值转成毛发是否存在。随后根据径向位置 `t` 乘上 `(1 - t)`，让毛发越靠外越稀薄。

这就是毛绒边缘成立的原因：靠近表面密度高，外层逐渐透明。

### 毛发法线和着色

`furNormal` 对 `furDensity` 做三维差分，得到密度场法线。`furShade` 用这个密度法线、光源和视线计算 diffuse/specular，并根据径向 `t` 调整亮度。

这不是逐根毛发的 tangent shading，而是密度场近似；成本低，但能形成毛发方向感。

### 合成流程

主函数先 raymarch 命中基础 SDF。命中后，从表面位置开始，沿射线继续走 `furLayers = 50` 层。每层采样密度、计算颜色和 alpha，用 front-to-back 方式合成，alpha 接近 1 时提前退出。

## 重写简介

Fur Distance Field 是一个 SDF 表面毛发壳 shader。它先 raymarch 一个带三角扰动的球形距离场，再把命中点周围的径向空间解释成毛发层：球面纹理决定毛发密度，径向深度决定透明度衰减，密度差分提供毛发法线，最后沿射线 50 层 alpha 合成出毛绒体积。它的核心价值是把“表面距离场”和“体积毛发密度”连接起来。

## 教学拆解

1. 先写一个基础 SDF，并让它有可见表面形变。
2. 命中 SDF 后，不立即结束，而是在表面外层继续采样。
3. 把采样点转成球面 uv，并采样毛发噪声纹理。
4. 用径向深度衰减密度，让毛发从内到外变稀。
5. 对密度场差分得到毛发法线。
6. 用 front-to-back alpha 合成多层毛发颜色。

## 可复用技巧

- 毛发可以先做成 density shell，而不是逐根曲线。
- SDF 的变形应同时影响表面和毛发密度，否则会脱节。
- 球面/柱面 UV 很适合给体积壳层提供稳定纹理。
- 密度差分是低成本毛发/烟雾/云层光照法线。
- 分层 alpha 合成比单次表面着色更能表现边缘蓬松感。

## 局限

- 这是毛发密度近似，不支持真实毛束、梳理方向和自阴影。
- 纹理决定毛发分布，资源替换会直接改变毛绒形态。
- 50 层体积合成有固定成本，复杂场景中需要优化。
- 毛发沿视线采样，近距离或强运动下可能出现层状感。

## 二次复查记录

### 学习定位

这个 shader 应该放在“SDF 表面外壳体积 / 毛发密度层”这一类。它不是逐根毛发，也不是普通云雾，而是把一个变形球 SDF 当作内核，在命中表面后继续沿视线采样一层径向毛发壳。学习价值在于：表面距离场可以提供毛发附着的形体，体积密度可以提供蓬松边缘。

### 源码确认

`map(p)` 先对点做 elevation 和 y 轴旋转，再用 `length(p) - r` 加三角扰动得到变形球，返回值还乘了 `0.5` 让 marching 更保守。命中这个基础 SDF 后，主循环没有立刻输出表面颜色，而是在 `furLayers = 50` 层里沿射线继续前进，每层调用 `furDensity(pos)`。

`furDensity` 的关键是 `cartesianToSpherical(pos.xzy)`：采样点先转成球面 uv，再用 `iChannel0` 噪声纹理决定毛发是否存在。随后代码重新计算径向深度 `t`，并乘上 `(1. - t)`，所以靠近表面的毛发更密，越向外越透明。`furNormal` 对密度做三维差分，`furShade` 用这个密度法线做近似高光和漫反射。

### 和相邻案例的区别

它和 `Sky001`、`Anatomy of an explosion` 都使用体积式 alpha 合成，但体积空间不同：云和爆炸是在包围体内部积分密度，这个案例是在一个 SDF 表面外侧积分壳层密度。它也不同于真实毛发渲染，没有 strand 曲线、梳理方向和深层自阴影；它更像一个可读、可改的“毛绒材质近似”模板。

### 学习建议

读这个案例时先把基础球体 SDF 跑通，再单独观察 `furDensity` 随径向深度衰减的方式。真正的连接点是“命中表面后继续走 50 层”，这一步把 SDF 表面 shader 变成了半透明外壳 shader。改效果时优先调 `furDepth`、`furThreshold`、`uvScale` 和 `furLayers`，它们分别控制毛长、稀疏度、纹理尺度和采样质量。

## 质量审计记录

- 分类确认：应归入自然体积/表面外壳材质的核心案例。它不是云雾，也不是真实毛发模拟，而是围绕 SDF 表面的径向毛发密度层。
- 技术可信度：现有分析准确说明了基础变形球、球面 UV、纹理密度、径向衰减、密度差分法线和 front-to-back 合成。需要强调外部噪声纹理对毛发分布的影响。
- 学习价值：适合作为“命中 SDF 后继续采样外层空间”的教学节点。它能帮助学习者从纯表面着色过渡到半透明壳层和体积材质。
- 对照关系：可与体积云、爆炸体积、wax/subsurface 案例对照；本例的体积空间绑定在表面外侧，而不是填满包围盒或实体内部。
