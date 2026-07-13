# Page Curl Effect on Ball

```yaml
id: XtX3R2
name: Page Curl Effect on Ball
author: aiekick
source_url: https://www.shadertoy.com/view/XtX3R2
local_folder: assets/love-top-1000/000121-XtX3R2-Page_Curl_Effect_on_Ball
thumbnail: assets/love-top-1000/000121-XtX3R2-Page_Curl_Effect_on_Ball/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_page_curl_on_displaced_sphere_deep
```

## 简介

Page Curl Effect on Ball 是一个把 2D 卷页算法嵌入 3D SDF 球体的 shader。它先用圆柱模型计算页面正面、背面、透视、边缘阴影和抗锯齿，再把这个 2D 结果作为球面位移和材质输入，最后通过 raymarch、cubemap 反射折射、AO 和软阴影渲染成卷页球。它的独特之处在于把“图像变形”提升成了“几何表面变形”。

## 视觉理解

画面是一颗带环境反射/折射的球体，球面上像贴了一张正在卷起的页面：白色纸面从球体上掀开，露出下方纹理，边缘有阴影和背面灰色。它不是普通 2D page curl，也不是普通玻璃球，而是把 2D 卷页效果作为球体位移和材质的一部分。

这个案例适合学习“2D 图像变形如何驱动 3D SDF 物体”：先在平面 UV 上计算卷页颜色，再把颜色转换成球面 displacement，最后用 raymarch、cubemap 反射折射和光照把它渲染成三维物体。

原始标签包括：curl, effect, ball, page。

原始描述线索：Page Curl Effect from shader ... displaced on Ball；Mouse control activated。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，依赖一个 cubemap 和两张 2D texture。源码注释声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，学习分析时需要保留归因和非商业限制意识。

- GLSL 行数：331
- GLSL 字节数：10123
- 主要函数名：`effect`, `hitPoint`, `antiAlias`, `distanceToEdge`, `seeThrough`, `seeThroughWithShadow`, `backside`, `displacement`, `map`, `march`, `calcNormal`, `calcAO`, `softshadow`, `mainImage`
- 关键技术：2D page curl、圆柱卷页模型、纹理采样、SDF sphere displacement、raymarch、cubemap reflection/refraction、AO 和 soft shadow

### 2D 卷页模型

`effect(uv)` 是从 2D page curl 逻辑开始的。它先把输入 uv 缩小并移到 0 到 1 附近，再根据时间或鼠标计算 `curlExtent`。卷页本质上被建模为一个圆柱：

- `amount` 控制卷起程度。
- `cylinderCenter` 控制卷页圆柱中心。
- `cylinderAngle` 控制页面绕圆柱转过的角度。
- `cylinderRadius` 是固定半径。

代码通过旋转矩阵把页面坐标转到卷页局部空间，判断当前点位于平面区域、卷曲区域、背面、透视区域还是背景区域。

### 正面、背面、透视和阴影

卷页区域有几种分支：

- `seeThrough`：页面卷走后看到背景或原纹理。
- `seeThroughWithShadow`：页面边缘越靠近越压暗，模拟投影。
- `backside`：采样纸面纹理后转成偏灰背面，并按弯曲位置增加亮度。
- `antiAlias`：在纸边和卷曲边缘混合颜色，避免硬断裂。

这些函数共同解决了 page curl 最难的地方：纸面不是简单 UV 偏移，还要区分正面、背面、被遮挡区域和边缘阴影。

### 把 2D 效果接到 3D 球体上

`displacement(p)` 用球体表面位置的 xz 作为 2D uv 输入 `effect`，得到卷页颜色。然后它把颜色亮度压成一个位移值，返回“距离位移 + 材质颜色”。

`map(p)` 里先调用 displacement，再用位移值改变球体半径。也就是说，页面卷曲不是只贴在球面上的颜色，它还会影响 SDF 表面距离，让球上出现隆起、掀起和纸边形体。

### Raymarch 和玻璃感

`march` 最多走 60 步，沿 SDF 找球面交点。命中后：

- `calcNormal` 对 `map` 做差分，得到带卷页位移的法线。
- `calcAO` 采样法线方向估计环境遮蔽。
- `softshadow` 沿光线采样 SDF 估计阴影。
- 反射和折射都从 cubemap 采样，制造玻璃/湿润球体感。
- 最终颜色在 cubemap 光照结果和 `map(p).yzw` 的卷页/纹理颜色之间混合。

视觉上，白色卷起纸面、球体环境反射和底层纹理混在一起，就是这两套材质合成的结果。

### 教学拆解

1. 先在 2D UV 空间实现可独立运行的 page curl。
2. 用圆柱参数描述卷曲程度、中心、角度和半径。
3. 明确区分正面、背面、透视背景、纸边和阴影区域。
4. 把 2D 卷页颜色转换成 displacement 值。
5. 在 SDF `map` 中用 displacement 改变球体距离。
6. 用 cubemap 反射/折射和 AO/soft shadow 强化三维材质感。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。

学习说明：

Page Curl Effect on Ball 是一个把 2D 卷页算法嵌入 3D SDF 球体的 shader。它先用圆柱模型计算页面正面、背面、透视、边缘阴影和抗锯齿，再把这个 2D 结果作为球面位移和材质输入，最后通过 raymarch、cubemap 反射折射、AO 和软阴影渲染成卷页球。它的独特之处在于把“图像变形”提升成了“几何表面变形”。

学习要点：
- `effect(uv)` 是可独立学习的 2D page curl，核心是圆柱局部坐标，而不是简单旋转或平移 UV。
- 卷页逻辑需要区分正面、背面、透视背景、纸边阴影和抗锯齿，否则纸张空间关系会混乱。
- `displacement(p)` 把球面位置映射回 2D curl，再将颜色/亮度转成 SDF 位移和材质颜色。
- `map(p)` 用卷页位移改变球体距离，因此效果不是“贴在球上的图”，而是实际参与 raymarch 命中表面。
- 对位移后的 SDF 必须从最终 `map` 差分求法线，再叠 cubemap 反射/折射、AO 和 soft shadow 才能支撑三维感。

练习方向：
- 第一阶段独立复现 2D page curl。把 `effect(uv)` 单独拿出来，用圆柱局部坐标计算正面、背面、透视背景、纸边阴影和抗锯齿，先不要进入 3D raymarch。
- 第二阶段参数化卷页模型。把 `amount`、`cylinderCenter`、`cylinderAngle`、`cylinderRadius` 做成鼠标或 UI 参数，输出卷起程度、纸边位置、背面区域和 see-through mask。先看清纸张空间关系。
- 第三阶段把卷页变成球面信号。把球面 `p.xz` 映射到 2D curl，分别做三版：只贴图颜色、只作为 bump、高度真正进入 SDF `map` 改变球半径。比较三者在轮廓、光照和遮挡上的差异。
- 第四阶段重新计算最终法线。对位移后的 `map` 做差分法线，单独显示法线变化、位移高度和命中步数，确认纸边隆起参与 raymarch 命中，而不是后期贴上去的图。
- 第五阶段加入玻璃/反射材质。叠 cubemap 反射、折射、AO、soft shadow 和 Fresnel，逐层开关观察材质如何放大卷页三维感。注意不要让强反射掩盖 page curl 结构。
- 第六阶段写迁移边界。总结它的可迁移方法是“语义化 2D 图像变形 -> 几何位移信号”，可用于贴纸翘边、UI 面片卷曲和材质剥离；原源码为 CC BY-NC-SA，复用需保留授权边界。
- 增加 2D curl region debugger。为正面、背面、see-through、shadow、edge anti-alias 和背景区域分别上色，先把卷页分支读清楚再接 3D。
- 做球面映射面板。显示球面点 `p.xz` 到 curl UV 的映射、UV 越界区域和卷页亮度到 displacement 的转换曲线，解释为什么它不是普通球面贴图。
- 建位移三版本对照。只贴颜色、只做 bump、真正进入 SDF `map` 改半径三栏并排，观察轮廓、遮挡、法线和阴影差异。
- 做资源敏感度测试。替换 cubemap、正面纹理和背面纹理，记录卷页结构是否仍可读，提醒读者强反射可能掩盖几何位移。
- 前端展示建议：提供 2D curl、region mask、sphere UV mapping、displacement mode compare、normal/AO/shadow layers 和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 2D 变形算法可以作为 3D SDF 的材质和位移输入。
- Page curl 的核心是圆柱局部坐标，而不是简单旋转 UV。
- 纸张背面、透视区域和边缘抗锯齿要分开处理。
- 对 SDF 位移表面，法线必须从最终 `map` 差分得到。
- cubemap 反射折射能快速给抽象 SDF 物体增加环境质感。

### 局限

- 依赖 cubemap 和两张纹理，资源替换会明显改变效果。
- 球体位移来自颜色亮度，不是物理纸张厚度模拟。
- march 精度和 normal epsilon 较粗，细纸边在近景下可能不够稳定。
- 代码把 2D page curl、SDF、材质和光照写在一个 pass 中，可读性和复用性有限。

### 二次复查记录

### 学习定位

这个 shader 应该放在“2D 图像变形驱动 3D SDF 位移”这一类。它的独特性不在普通卷页，也不在普通反射球，而是在二者之间搭桥：先在 2D UV 空间计算 page curl 的正面、背面、透视和阴影，再把结果转换成球体 SDF 的位移和材质。

### 源码确认

`effect(uv)` 是完整的 2D page curl。它根据时间或鼠标计算 `curlExtent`，再推导 `amount`、`cylinderCenter`、`cylinderAngle` 和固定 `cylinderRadius`，把页面卷曲建模为圆柱局部空间。分支中 `seeThrough`、`seeThroughWithShadow`、`backside`、`antiAlias` 分别处理看到背景、边缘阴影、纸张背面和边界抗锯齿。

3D 接入点是 `displacement(p)` 和 `map(p)`。`displacement` 用球体表面位置 `p.xz` 调用 `effect`，再用颜色亮度得到 `dist`；`map` 把这个位移变成球半径变化：`osphere(p, +5. - y)`。因此 page curl 不只是贴图颜色，它会改变最终 marching 命中的表面。命中后，`calcNormal` 对最终 `map` 差分，cubemap 反射/折射、AO 和 soft shadow 再把这个位移球渲染出玻璃感。

### 和相邻案例的区别

它和普通 2D page curl 的区别是结果会进入三维几何距离场；它和普通 SDF displacement 的区别是 displacement 来源不是噪声，而是一套带语义的 2D 图像变形算法。这个思路可以迁移到贴纸翘边、UI 面片卷曲、表面贴图剥离等效果，但原 shader 授权为 CC BY-NC-SA，复用时要保留归因和非商业/相同方式共享限制。

### 学习建议

读这个案例时先把 `effect(uv)` 当成独立 2D shader 理解，不要一开始进入 raymarch。等卷页分支清楚后，再看 `displacement` 如何把颜色压成几何位移，最后才读 cubemap 材质。这样能避免被 2D 卷页、SDF、反射折射三套逻辑同时干扰。

### 质量审计记录

- 分类确认：应放在 SDF primitive/表面位移与材质组合章节。它不是普通 2D page curl，也不是普通玻璃球，而是 2D 变形算法驱动 3D 距离场。
- 技术可信度：现有分析准确覆盖圆柱卷页模型、正背面/透视/阴影分支、`displacement`、SDF 球面位移、最终法线差分与 cubemap 反射折射。需保留 CC BY-NC-SA 3.0 许可提醒。
- 学习价值：适合讲“图像空间算法怎样成为几何信号”。学习者可以把卷页、贴纸翘边、剥离材质等 2D 效果迁移到 3D 表面。
- 对照关系：可与普通 SDF displacement、液态玻璃/反射球、2D UI 卷页案例对照；本例的独特性是语义化 2D 效果进入 SDF `map`。
