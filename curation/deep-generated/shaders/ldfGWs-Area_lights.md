# Area lights

```yaml
id: ldfGWs
name: Area lights
author: ben
source_url: https://www.shadertoy.com/view/ldfGWs
local_folder: assets/love-top-1000/000115-ldfGWs-Area_lights
thumbnail: assets/love-top-1000/000115-ldfGWs-Area_lights/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_karis_area_lights_gloss_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一个低角度观察的粗糙地面，画面上方有白色球形光和条状光，地面出现宽而柔的高光反射。它不像点光源那样只有一个尖锐 specular spot，而是把光源尺寸体现在高光形状和亮度分布里。

这个 shader 的主题是面积光近似。场景几何很简单：raymarch 出一个带贴图和 bump 的地面，同时把球灯和管灯也作为 SDF 几何放进场景。材质部分参考 Brian Karis 的 SIGGRAPH 2013 course 思路，用 GGX/Trowbridge-Reitz、Schlick Fresnel 和可见性函数近似 glossy reflection 下的 area light。

它适合放在“面积光与微表面高光”章节。学习价值不在于完整 PBR，而在于看懂点光模型如何扩展到有半径的球光和有长度的 tube light：高光不再只朝向光源中心，而要找光源形体上最接近反射方向的点。

源码顶部标注 area light 部分为 Creative Commons CC0 1.0 Universal；下半段 raymarch primitive 基于 iq 示例并带有 CC BY-NC-SA 3.0 说明。作为知识库条目应记录这种混合来源。

## 代码理解

面积光核心由三个微表面函数组成。`specTrowbridgeReitz` 是 GGX/Trowbridge-Reitz 法线分布项，`visSchlickSmithMod` 是 Schlick-Smith 可见性近似，`fresSchlickSmith` 是 Schlick Fresnel：

```glsl
float specD = specTrowbridgeReitz(HoN, alpha, alphaPrime);
float specF = fresSchlickSmith(HoV, f0);
float specV = visSchlickSmithMod(NoL, NoV, roughness);
return specD * specF * specV * NoL;
```

`sphereLight` 的关键是找球形光源上最接近反射射线的点。它先从表面点指向球心得到 `L`，再用反射方向 `r` 计算球心到反射射线的最近点，然后按球半径 clamp：

```glsl
vec3 centerToRay = dot(L, r) * r - L;
vec3 closestPoint = L + centerToRay * clamp(sphereRad / length(centerToRay), 0.0, 1.0);
```

这样高光方向会落在球面上，而不是固定指向球心。随后 `alphaPrime = sphereRad / (distL * 2.0) + alpha` 把光源角半径并入粗糙度，让面积越大的光源产生越宽的高光。

`tubeLight` 做类似事情，但光源是从 `tubeStart` 到 `tubeEnd` 的线段加半径。代码先估算 tube 对法线方向的 `NoL`，再在线段上找最接近反射射线的点，并按 tube 半径修正到管状光源表面。它比 sphere light 更复杂，因为需要处理线段方向、端点距离和投影参数 `t`。

`areaLights` 函数把光照应用到地面材质上。`iChannel0` 提供 albedo 和 bump，`iChannel1` 提供多频 noise，粗糙度由 albedo 亮度估算：

```glsl
float roughness = 0.7 - clamp(0.5 - dot(albedo, albedo), 0.05, 0.95);
```

它不是严谨材质模型，而是让贴图明暗影响 glossy 程度。最终颜色是 Lambert 漫反射 `albedo * 0.3183 * (NdotLSphere + NdotLTube)` 加上两个面积光 specular。

几何部分是简单 SDF raymarch。`map` 返回地面、球灯、管灯三者中最近者；地面是 `pos.y + bump`，球灯和管灯的 material id 为 2。`render` 如果命中灯本身就直接返回白色；如果命中地面，就计算法线并调用 `areaLights`。`updateLights` 让球灯半径、位置、tube 半径和方向随时间变化。

## 重写简介

一个 raymarched 场景中的面积光和 glossy reflection 近似示例。它把球灯和管灯作为 SDF 几何渲染出来，同时在地面材质上用 Karis 风格微表面近似计算宽高光：球光/管光先找光源形体上接近反射方向的点，再把光源尺寸折算进有效粗糙度，形成比点光更宽、更柔的反射。

在学习地图里，它是“点光源之后怎么理解面积光”的案例。它不完整模拟全局照明，但很好地展示了面积光大小、粗糙度、Fresnel、normal、albedo 如何共同影响地面高光。

## 教学拆解

建议按六步读：

1. 先读 `specTrowbridgeReitz`、`visSchlickSmithMod`、`fresSchlickSmith`。这是微表面高光骨架。
2. 再读 `sphereLight` 的 `closestPoint`。理解球光高光为什么不只看球心。
3. 再读 `tubeLight`。它把同样思想推广到线段/管状光源。
4. 再读 `areaLights`。看 albedo、roughness、diffuse 和 specular 如何合成。
5. 再读 `map`。灯本身也是场景几何，地面 bump 则来自纹理。
6. 最后读 `updateLights`。动态光源能帮助观察高光形状如何变化。

练习时可以先打开 `DISABLE_ALBEDO` 或 `DISABLE_ROUGHNESS`，把材质变量固定；再分别注释 `specSph` 和 `specTube`，观察球灯和管灯对高光形状的差异；最后调整 `sphereRad`、`tubeRad`，体会光源尺寸对高光宽度的影响。

## 可复用技巧

- 面积光高光可以通过“光源形体上最接近反射方向的点”来近似。
- 光源半径可折算到有效 roughness，形成更宽的 specular lobe。
- 球灯和管灯作为 SDF 几何渲染，有助于教学和调参。
- 地面 albedo、noise、bump 与面积光结合后，比纯白材质更容易观察 glossy 变化。
- 微表面函数分开写，便于替换 D/F/V 各项。

## 局限

- 这是面积光近似，不包含完整多重散射、遮挡和严格能量守恒。
- 源码注释也提到 attenuation 还需要完善，场景中的光照衰减比较简化。
- 主要演示地面 glossy，不是复杂多物体 PBR 渲染器。
- 代码来源包含 CC0 和 iq CC BY-NC-SA 片段，复用时要按各自许可处理。

## 二次复查记录

### 学习定位

这个 shader 应该放在“面积光高光近似 / Karis 风格 glossy reflection”这一类。它的重点不是完整 PBR，而是把点光源 specular 扩展到球形光和管状光：反射方向不再只找光源中心，而是在光源形体上找最接近反射射线的位置。

### 源码确认

面积光核心由三项组成：`specTrowbridgeReitz`、`visSchlickSmithMod`、`fresSchlickSmith`。`sphereLight` 先计算表面点到球心的向量 `L`，再用反射方向 `r` 找球心到反射射线的最近偏移 `centerToRay`，最后按 `sphereRad` clamp 到球面附近。`alphaPrime = sphereRad/(distL*2.0) + alpha` 把光源角半径折算进有效粗糙度。

`tubeLight` 把同样思路推广到线段光：先在线段 `tubeStart -> tubeEnd` 上找最接近反射射线的点，再按 `tubeRad` 推到管状光源表面。`areaLights` 把两个光源的 diffuse 和 specular 加到地面材质上，albedo/bump 来自纹理，roughness 则由 albedo 亮度经验推导。`map` 同时包含地面、球灯和管灯，灯本身命中时直接显示白色。

### 和相邻案例的区别

它和 `Analytic Direct Lighting` 都研究面积光，但一个是 2D 角域可见性积分，一个是 3D glossy 表面的微表面近似。这里最值得学的是“有尺寸的光如何改变高光形状”，不是 shadow 或全局照明。

### 学习建议

建议先只读 `sphereLight`，确认 closest point 和 `alphaPrime` 的意义；再读 `tubeLight`。改参数时先固定 roughness 和 albedo，只改 `sphereRad/tubeRad`，这样能直接看到光源尺寸如何扩宽高光。

## 质量审计记录

- 分类确认：保持在 `material.pbr-brdf` 下是合理的。它的核心不是 SDF 场景本身，而是球形面积光、管状面积光与 GGX/Schlick/Fresnel 高光近似的组合。
- 技术可信度：现有分析抓住了 `sphereLight`、`tubeLight`、`alphaPrime` 和 closest point 这几个关键点。需要在教学书里明确它是实时近似，不是严格面积光积分，也不包含完整遮挡、能量守恒或多重散射。
- 学习价值：适合作为“点光源高光 -> 有尺寸光源高光”的过渡案例。读者可以直接观察光源半径、粗糙度、法线扰动和环境贴图式地面细节如何共同改变高光形态。
- 对照关系：可和解析直接光照、Fresnel 透明材质、普通 Blinn/Phong 高光案例并排讲。它补上的知识点是“反射方向命中的是光源形体上的最近点，而不是抽象点光中心”。
