# A lonely diamond...

```yaml
id: ltfXDM
name: A lonely diamond...
author: Nrx
source_url: https://www.shadertoy.com/view/ltfXDM
local_folder: assets/love-top-1000/000119-ltfXDM-A_lonely_diamond...
thumbnail: assets/love-top-1000/000119-ltfXDM-A_lonely_diamond.../thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_transparent_diamond_refraction_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面中心是一颗悬浮的多面钻石，背景是模糊的室内/环境贴图。钻石本体不是实体白色，而是由大量折射、反射和色散碎片组成：高光在切面之间反复跳跃，红绿蓝通道有轻微错位，内部看起来像真实宝石那样破碎、闪烁、透明。

这个 shader 的重点是“透明材质如何被简化到一个单 pass 里”。它不做真实光线追踪级别的焦散，也没有体积吸收，但它通过多次折射/反射、RGB 分通道折射率和 cubemap 背景采样，抓住了钻石最容易被人识别的三个特征：多切面轮廓、内部多次反弹、彩色边缘。

它适合放在“透明、折射与色散材质”章节。对学习者来说，这个案例比单纯玻璃球更有价值，因为钻石形体来自半空间切割，材质来自多 bounce raymarch，二者共同决定视觉。

依赖输入：`iChannel0` 是 cubemap 环境贴图，用于背景、反射和折射后看到的环境颜色。

## 代码理解

几何由 `getDistance(vec3 p)` 定义。它先随时间旋转点 `p`，再通过一组平面裁剪构造钻石：

```glsl
float topCut = p.y - 1.0;
float topA = dot(q, normalTopA) - 2.0;
float topB = dot(q, normalTopB) - 1.85;
float topC = dot(q, normalTopC) - 1.5;
float bottomA = dot(q, normalBottomA) - 1.7;
float bottomB = dot(q, normalBottomB) - 1.9;
return max(topCut, max(topA, max(topB, max(topC, max(bottomA, bottomB)))));
```

`max` 组合多个平面距离，相当于求多个半空间的交集，得到一个凸多面体。切面围绕 y 轴重复。`angleStep` 控制每圈有多少切面，鼠标 x 轴可以改变这个值；没有鼠标输入时默认是 8 等分。代码通过 `atan(p.x,p.z)` 找到当前点的角度，再旋转到相应扇区内，用同一组法线反复生成环绕切面。

法线使用四点 tetrahedral 采样：

```glsl
const vec2 h = vec2(DELTA, -DELTA);
return normalize(
    h.xxx * getDistance(p + h.xxx) +
    h.xyy * getDistance(p + h.xyy) +
    h.yxy * getDistance(p + h.yxy) +
    h.yyx * getDistance(p + h.yyx)
);
```

初始 raymarch 从相机出发，最多 40 步。如果没有命中钻石，就直接采样 cubemap 背景；如果命中，则先计算一次基础漫反射和高光，然后对 R/G/B 三个通道分别调用 `raycast`。

`raycast` 是透明材质的核心。每个颜色通道有不同折射率：

```glsl
#define REFRACT_INDEX vec3(2.407, 2.426, 2.451)
float refractIndex = dot(REFRACT_INDEX, channel);
```

这接近真实钻石的红绿蓝折射率差异。红、绿、蓝分别走自己的折射路径，最后合成时就会出现色散边缘。

每次 bounce 先尝试折射：

```glsl
vec3 refraction = refract(direction, normal.xyz,
    distanceFactor > 0.0 ? 1.0 / refractIndex : refractIndex);
```

`distanceFactor` 用来标记射线在物体外部还是内部。进入材质时使用 `1/n`，离开材质时使用 `n`。如果 `refract` 返回接近零向量，说明发生全反射，于是改用 `reflect`。然后继续沿新方向 raymarch，命中下一个界面后更新法线和亮度。

透明叠加由 `ALPHA`、`intensity` 和 `color` 控制。每次穿过界面，当前颜色只贡献一部分，剩余能量继续向后传播。最后如果射线逃出钻石，就用当前方向采样 cubemap：

```glsl
float backColor = dot(texture(iChannel0, direction).rgb, channel);
return color + backColor * intensity;
```

这就是为什么背景图会被钻石内部切面扭曲、重复和染色。

## 重写简介

一个 raymarch 透明钻石 shader。几何上，它用多组平面半空间交集构造可变切面数的钻石形体；材质上，它在命中表面后对 R/G/B 通道分别进行多次折射和反射，使用不同折射率模拟色散，并在射线逃出时采样 cubemap 环境。最终形成中心多面宝石、内部反射碎片和轻微彩色折射边。

在学习地图里，它是“折射材质从玻璃球走向宝石”的案例。它说明透明效果不只是调 alpha，而是要处理界面法线、折射率、内部/外部状态、全反射、多次 bounce 和环境采样。

## 教学拆解

建议按七步读：

1. 先读 `getDistance`。理解钻石是多个平面 `max` 出来的凸体。
2. 再读角度量化。`angleStep` 把一组切面绕 y 轴复制。
3. 再读初始 raymarch。它只负责找到第一层表面。
4. 再读 `getNormal`。透明材质非常依赖准确法线。
5. 再读 `raycast` 的进入/离开状态。`distanceFactor` 决定折射率比例。
6. 再读 RGB 分通道折射率。色散来自三条不同路径。
7. 最后读 cubemap 采样。透明物体的可见细节主要来自环境。

练习时可以先把三个折射率改成同一个值，观察色散消失；再把 `RAY_BOUNCE_MAX` 从 10 改成 2 或 20，比较内部复杂度；最后调整 `angleStep` 或鼠标输入，观察切面数量如何改变宝石闪烁。

## 可复用技巧

- 凸多面体可以用多个平面距离取 `max` 构造。
- 透明物体要区分射线在外部还是内部，折射率比例相反。
- RGB 分通道 raycast 是实现简化色散的有效方法。
- cubemap 环境贴图能快速提供折射/反射所需的丰富细节。
- 全反射可以用 `refract` 失败后回退到 `reflect` 处理。

## 局限

- 没有真实焦散、体积吸收或能量严格守恒。
- 每个像素最多 10 次 bounce、每次最多 40 步，成本不低。
- 几何是程序化钻石近似，不是根据真实宝石切割标准建模。
- 透明颜色主要来自 cubemap，环境贴图质量会强烈影响最终观感。

## 二次复查记录

### 学习定位

这个条目是透明材质章节里比玻璃球更进一步的案例。它把“多面体切割几何”和“多次折射/反射路径”绑定起来讲：钻石感既来自切面密度，也来自进入材质后的多次界面交互和 RGB 色散。

### 源码确认

源码中 `getDistance` 使用多个平面距离取 `max` 得到凸多面体，并用角度量化把同一组切面绕 y 轴复制。初始 raymarch 找到第一层表面后，`raycast` 对 R/G/B 三个通道分别使用 `REFRACT_INDEX` 中的折射率。`distanceFactor` 标记射线在内外侧，进入时用 `1/n`，离开时用 `n`；`refract` 失败时回退到 `reflect`，最多 10 次 bounce，逃出后采样 cubemap 背景。

### 和相邻案例的区别

它与 `Ray Marching Experiment 43` 同样采样 cubemap，但本条目真正沿折射路径多次穿过界面，并按通道拆分折射率；球壳案例更像反射折射材质近似。它与普通 alpha 透明也不同，画面主要来自背景被切面路径重新采样，而不是简单混合透明度。

### 学习建议

练习应按材质复杂度递进：先保留单通道折射，确认内外状态和全反射；再启用 RGB 三条路径看色散；最后调整 `RAY_BOUNCE_MAX` 和切面数量，观察成本、闪烁和宝石感的平衡。教学中应强调 cubemap 质量会直接决定透明物体是否有内容可折射。

## 质量审计记录

- 分类确认：应放在透明/折射/Fresnel/色散材质章节。它比玻璃球更复杂，主线是多面体切割几何与 RGB 分通道多 bounce 折射。
- 技术可信度：已有分析准确覆盖半空间 `max` 钻石、角度量化切面、tetrahedral 法线、内外折射率状态、全反射回退、cubemap 背景和 bounce 成本。需要说明没有焦散和真实吸收。
- 学习价值：适合作为透明材质进阶案例。读者能清楚看到透明不是 alpha，而是法线、折射率、路径、环境和多次界面交互的组合。
- 对照关系：可与 Creation Stone、Ray Marching Experiment 43、B-spline 透明器皿和 Raytraced Quartic Surface 对照；本例负责宝石色散与多切面内部反弹。
