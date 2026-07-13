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
```

## 简介

一个 raymarch 透明钻石 shader。几何上，它用多组平面半空间交集构造可变切面数的钻石形体；材质上，它在命中表面后对 R/G/B 通道分别进行多次折射和反射，使用不同折射率模拟色散，并在射线逃出时采样 cubemap 环境。最终形成中心多面宝石、内部反射碎片和轻微彩色折射边。

在学习地图里，它是“折射材质从玻璃球走向宝石”的案例。它说明透明效果不只是调 alpha，而是要处理界面法线、折射率、内部/外部状态、全反射、多次 bounce 和环境采样。

## 视觉理解

画面中心是一颗悬浮的多面钻石，背景是模糊的室内/环境贴图。钻石本体不是实体白色，而是由大量折射、反射和色散碎片组成：高光在切面之间反复跳跃，红绿蓝通道有轻微错位，内部看起来像真实宝石那样破碎、闪烁、透明。

这个 shader 的重点是“透明材质如何被简化到一个单 pass 里”。它不做真实光线追踪级别的焦散，也没有体积吸收，但它通过多次折射/反射、RGB 分通道折射率和 cubemap 背景采样，抓住了钻石最容易被人识别的三个特征：多切面轮廓、内部多次反弹、彩色边缘。

它适合放在“透明、折射与色散材质”章节。对学习者来说，这个案例比单纯玻璃球更有价值，因为钻石形体来自半空间切割，材质来自多 bounce raymarch，二者共同决定视觉。

依赖输入：`iChannel0` 是 cubemap 环境贴图，用于背景、反射和折射后看到的环境颜色。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

建议按七步读：

1. 先读 `getDistance`。理解钻石是多个平面 `max` 出来的凸体。
2. 再读角度量化。`angleStep` 把一组切面绕 y 轴复制。
3. 再读初始 raymarch。它只负责找到第一层表面。
4. 再读 `getNormal`。透明材质非常依赖准确法线。
5. 再读 `raycast` 的进入/离开状态。`distanceFactor` 决定折射率比例。
6. 再读 RGB 分通道折射率。色散来自三条不同路径。
7. 最后读 cubemap 采样。透明物体的可见细节主要来自环境。

练习时可以先把三个折射率改成同一个值，观察色散消失；再把 `RAY_BOUNCE_MAX` 从 10 改成 2 或 20，比较内部复杂度；最后调整 `angleStep` 或鼠标输入，观察切面数量如何改变宝石闪烁。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

一个 raymarch 透明钻石 shader。几何上，它用多组平面半空间交集构造可变切面数的钻石形体；材质上，它在命中表面后对 R/G/B 通道分别进行多次折射和反射，使用不同折射率模拟色散，并在射线逃出时采样 cubemap 环境。最终形成中心多面宝石、内部反射碎片和轻微彩色折射边。

在学习地图里，它是“折射材质从玻璃球走向宝石”的案例。它说明透明效果不只是调 alpha，而是要处理界面法线、折射率、内部/外部状态、全反射、多次 bounce 和环境采样。

学习要点：
- 钻石几何由多个平面半空间距离取 `max` 得到，角度量化再把一组切面绕 y 轴重复。
- 初始 raymarch 只负责找到第一层表面，真正的透明效果发生在命中后的多次 `raycast` 里。
- `distanceFactor` 区分射线在外部还是内部，进入材质用 `1/n`，离开材质用 `n`，折射失败时回退到全反射。
- R/G/B 三个通道使用不同折射率分别追踪，轻微路径差异合成后形成钻石色散边。
- cubemap 环境提供被折射/反射的内容；透明宝石的丰富细节很大程度来自环境采样，而不是 alpha 混合。

练习方向：
- 第一阶段先做多面体切割。用多个平面半空间距离取 `max` 做凸多面体，加入 `angleStep` 控制环绕切面数量；只渲染 face id、法线和截面线，确认几何来自半空间组合。
- 第二阶段实现初始 raymarch。让 raymarch 只负责找到钻石第一层表面，输出命中点、法线、进入方向和面编号；先别急着做透明效果。
- 第三阶段写单通道透明 raycast。显式保存外部/内部状态、当前折射率比例、全反射回退和 escape 状态；射线逃出后采样 cubemap 环境，先不做 RGB 色散。
- 第四阶段加入多 bounce 内部反射。调 bounce 次数、步进精度、全反射条件和环境亮度，记录内部碎片、高光层数、闪烁和成本；学习宝石感很大程度来自多次界面交互。
- 第五阶段扩展 R/G/B 色散。三条通道使用略微不同折射率，比较统一折射率与三通道折射下的边缘彩虹、内部路径差异、噪点和颜色偏移。
- 第六阶段做透明误区对照。做一版纯 alpha 混合、一版单层折射、一版多 bounce RGB 折射，说明透明宝石主要来自法线、路径、折射率、环境采样，而不是简单混合背景色。
- 第七阶段测试几何和环境参数。改变切面数、切面角、cubemap 对比度、背景复杂度和最大步数，记录“宝石感”与可控成本之间的平衡点。
- 最后列出缺少项：真实焦散、体积吸收、色散能量守恒、真实切工参数和 roughness 微表面；把它定位为实时透明宝石近似，不是物理钻石模拟。

### 学习拆解与前端展示补充

- 这篇应作为透明宝石材质进阶案例。前端要分开显示多面体切割几何、初始表面命中、单通道折射、多 bounce 内部路径、RGB 色散和最终 cubemap 采样。
- 几何层应先讲半空间 `max`：各个切割平面、角度量化、切面数量、face id 和法线。用户必须先看到钻石切面如何产生，才能理解后续内部反弹为什么有碎片感。
- 透明路径要做成 ray path 调试：外部/内部状态、折射率比例、全反射回退、bounce 次数、escape 方向和当前能量。前端可以提供统一折射率/RGB 分通道折射率对照，直接展示色散如何出现。
- 环境贴图依赖要明确：钻石的丰富细节来自 cubemap 被多次折射和反射采样。前端应允许切换低对比/高对比环境，展示透明材质不是 alpha 混合。
- 前端展示建议：做成“透明钻石 raycast 实验台”，包含半空间切割、face/normal debug、单层折射/多 bounce/RGB 色散对照、cubemap 环境切换、bounce 成本表和缺少焦散/吸收的边界说明。

## 其他信息

### 可复用技巧

- 凸多面体可以用多个平面距离取 `max` 构造。
- 透明物体要区分射线在外部还是内部，折射率比例相反。
- RGB 分通道 raycast 是实现简化色散的有效方法。
- cubemap 环境贴图能快速提供折射/反射所需的丰富细节。
- 全反射可以用 `refract` 失败后回退到 `reflect` 处理。

### 局限

- 没有真实焦散、体积吸收或能量严格守恒。
- 每个像素最多 10 次 bounce、每次最多 40 步，成本不低。
- 几何是程序化钻石近似，不是根据真实宝石切割标准建模。
- 透明颜色主要来自 cubemap，环境贴图质量会强烈影响最终观感。

### 二次复查记录

### 学习定位

这个条目是透明材质章节里比玻璃球更进一步的案例。它把“多面体切割几何”和“多次折射/反射路径”绑定起来讲：钻石感既来自切面密度，也来自进入材质后的多次界面交互和 RGB 色散。

### 源码确认

源码中 `getDistance` 使用多个平面距离取 `max` 得到凸多面体，并用角度量化把同一组切面绕 y 轴复制。初始 raymarch 找到第一层表面后，`raycast` 对 R/G/B 三个通道分别使用 `REFRACT_INDEX` 中的折射率。`distanceFactor` 标记射线在内外侧，进入时用 `1/n`，离开时用 `n`；`refract` 失败时回退到 `reflect`，最多 10 次 bounce，逃出后采样 cubemap 背景。

### 和相邻案例的区别

它与 `Ray Marching Experiment 43` 同样采样 cubemap，但本条目真正沿折射路径多次穿过界面，并按通道拆分折射率；球壳案例更像反射折射材质近似。它与普通 alpha 透明也不同，画面主要来自背景被切面路径重新采样，而不是简单混合透明度。

### 学习建议

练习应按材质复杂度递进：先保留单通道折射，确认内外状态和全反射；再启用 RGB 三条路径看色散；最后调整 `RAY_BOUNCE_MAX` 和切面数量，观察成本、闪烁和宝石感的平衡。教学中应强调 cubemap 质量会直接决定透明物体是否有内容可折射。

### 质量审计记录

- 分类确认：应放在透明/折射/Fresnel/色散材质章节。它比玻璃球更复杂，主线是多面体切割几何与 RGB 分通道多 bounce 折射。
- 技术可信度：已有分析准确覆盖半空间 `max` 钻石、角度量化切面、tetrahedral 法线、内外折射率状态、全反射回退、cubemap 背景和 bounce 成本。需要说明没有焦散和真实吸收。
- 学习价值：适合作为透明材质进阶案例。读者能清楚看到透明不是 alpha，而是法线、折射率、路径、环境和多次界面交互的组合。
- 对照关系：可与 Creation Stone、Ray Marching Experiment 43、B-spline 透明器皿和 Raytraced Quartic Surface 对照；本例负责宝石色散与多切面内部反弹。
