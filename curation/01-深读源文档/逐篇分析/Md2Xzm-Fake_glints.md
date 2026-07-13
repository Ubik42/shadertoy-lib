# Fake glints

```yaml
id: Md2Xzm
name: Fake glints
author: nimitz
source_url: https://www.shadertoy.com/view/Md2Xzm
local_folder: assets/love-top-1000/000161-Md2Xzm-Fake_glints
render_sample: artifacts/render-samples/Md2Xzm-Fake_glints.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个伪 glints 材质 demo。它在解析圆角形体上用噪声构造切向各向异性方向，并按 half vector 与屏幕导数偏移噪声采样，合成两层细碎闪点。

## 视觉理解

截图是一个蓝紫色圆角高光物体放在环境贴图背景上。表面有细碎的闪点和方向性高光，像光泽塑料、珠光或带微划痕的材质。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，注释说明 glints 是伪造的：真实 glints 通常需要每像素多次求解，这里用两层 noisy anisotropic highlights 近似。各向异性代码基于 TekF 的 Anisotropic Highlights。

几何很简单。`map(p)` 先用 `length16(p)-.5` 生成 superquadric/圆角盒形状，再与拉伸后的球体距离混合，得到截图中的圆角蓝块。Raymarch 最多 60 步，法线用四点 tetrahedral 差分，并按 TekF 的方式减掉朝向 ray 的错误分量。

`shade` 是核心。先得到半角向量 `h=normalize(ligt-rd)` 和反射向量 `rf`。表面坐标 `coord` 做几次 45 度混合旋转，形成各向异性采样空间。随后用 `fwidth(pos)` 按屏幕导数和 half vector 偏移噪声坐标，让 glint 随视角和像素覆盖变化而闪动。

第一层 glint 使用高频噪声生成切向向量 `aniso`，投影到切平面后计算 `ah=abs(dot(h,aniso))` 和 `nh=abs(dot(normal,h))`，通过高次幂得到内层集中闪点。第二层用另一套坐标和更强的 `pow(1.-ah2*anisotropy,150.)` 生成外层更细的亮点。

如果未定义 `NO_REFLECTIONS`，材质会从 `iChannel1` 立方/环境贴图采样反射。最终结果是环境反射、Fresnel、基础光和两层 glints 的叠加。

### 教学拆解建议

- 标签建议：fake glints、anisotropic highlight、noise tangent、fwidth、environment reflection、CC BY-NC-SA。
- 手册中建议把 inner glints 和 outer glints 两层公式分开说明。
- 可与真实 microfacet/glint 渲染比较，强调成本和正确性的取舍。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个伪 glints 材质 demo。它在解析圆角形体上用噪声构造切向各向异性方向，并按 half vector 与屏幕导数偏移噪声采样，合成两层细碎闪点。

学习要点：
- 这个 shader 的主体几何很简单，重点在“假微闪”材质：先用普通环境反射和菲涅尔建立光滑底材，再把 glints 作为额外的闪点层叠上去。
- 微闪点不需要真实求解微表面分布，可从噪声生成切向方向，投影到切平面后与半角向量比较，再用高次幂压出尖锐亮点。
- `fwidth(pos)` 参与噪声坐标偏移，让闪点与像素覆盖和视角变化发生关系，避免纹理像固定贴图一样死在表面上。
- 两层频率、方向混合和集中度不同的 glints 可以同时得到较大的内部闪点与外层细碎火花，是学习风格化珠光/亮片材质的好样本。

练习方向：
- 第一阶段先搭一个圆润 superquadric、拉伸球或椭球体，写出稳定法线、基础漫反射、Fresnel 和环境反射。确保完全关闭 glints 时，底材已经像光滑珠光或抛光物体，否则后面的闪点会像浮在表面的噪声。
- 第二阶段从噪声生成切向方向。把噪声向量投影到表面切平面，与 half vector 做对齐度测试；分别输出切向方向色、`ah`、`nh`、指数压缩前后的亮度图。这个练习要看清闪点不是随机白点，而是各向异性高光近似。
- 第三阶段加入第一层 glints。调节噪声频率、各向异性强度和高次幂指数，观察闪点从宽泛珠光到尖锐火花的变化。记录指数过高时会闪烁、过低时会变成普通高光的问题。
- 第四阶段叠加第二层外部细碎 glints。让两层使用不同频率、方向混合和指数，比较单层、多层、低指数、高指数、不同颜色权重下的闪点密度和刺眼程度。目标是做出有层次的亮片感，而不是一层平铺噪声。
- 第五阶段加入 `fwidth(pos)` 或像素覆盖相关扰动。旋转相机、改变分辨率和缩放物体，观察闪点是否随视角和像素覆盖变化；如果像固定贴图一样死在表面上，就失去了 glints 的“闪烁”读感。
- 最后写清对照边界：这是 fake glints，不是完整 microfacet/glint 分布求解，也不保证能量守恒。它适合低成本珠光、亮片、糖果涂层和风格化首饰材质，不适合作为 PBR 标准模型。
- 增加 glint layer inspector。分别显示底材反射、Fresnel、inner glints、outer glints、两层合成和 tone 后结果，让读者看到闪点不是一张噪声贴图。
- 做切向方向调试图。输出噪声生成的 tangent/aniso、投影到切平面后的方向、`dot(h, aniso)` 和指数压缩前后亮度，解释各向异性从哪里来。
- 建 pixel footprint 实验。改变物体大小、分辨率和相机角度，显示 `fwidth(pos)` 对噪声坐标和闪点稳定性的影响，专门观察闪烁与 aliasing。
- 做 fake/physical 对照。用普通 Blinn 高光、GGX 高光、fake glints 三种版本比较成本、可控性和物理可信度，明确它的应用边界。
- 前端展示建议：提供 inner/outer layer toggles、tangent field、fwidth footprint、environment reflection compare 和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 微闪点不一定要真实求解微表面分布，可用噪声切向方向和高次幂高光近似。
- `fwidth(pos)` 参与噪声坐标偏移，可以让 glints 与像素覆盖和视角变化绑定。
- 用两层频率和集中度不同的 glints，可同时得到大闪点和细碎外层火花。

### 局限

- 作者明确称为 fake glints，不是物理正确的 glint 渲染。
- 授权为 CC BY-NC-SA，商业复用需另行处理。

### 二次复查记录

这条应放进“高光近似：噪声各向异性、屏幕导数与 fake glints”章节。形体只是 `length16(p)-.5` 的 superquadric/圆角体与拉伸球体混合，真正的教学重点在 `shade`：它用噪声生成切向方向，再用 half vector 与切向方向的关系伪造微表面闪点。

第一层 glints 从 `noise(coord*pw)` 得到 `aniso`，投影到切平面后计算 `ah=abs(dot(h,aniso))` 和 `nh=abs(dot(normal,h))`，通过高次幂形成集中亮点。第二层换一套坐标和更高指数 `pow(1.-ah2*anisotropy,150.)`，生成更细的外层火花。`fwidth(pos)` 参与噪声坐标偏移，让闪点和像素覆盖/视角变化绑定。

如果没有 `NO_REFLECTIONS`，材质还会采样 `iChannel1` 环境反射，并用 Fresnel 与基础光混合。手册中应明确它不是物理 glints，也不求解真实法线分布，而是用两层各向异性噪声高光在视觉上模拟闪烁珠光。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 fake glints 材质案例。作者明确把它定义为视觉近似：用两层噪声各向异性高光模拟微闪点，而不是求解真实 glint 分布。

教学拆解应先讲简单 superquadric 形体，再重点进入 `shade`：噪声生成切向方向，投影到切平面后与 half vector 比较，内层用一套频率和指数产生集中闪点，外层用更高指数产生细碎火花。`fwidth(pos)` 参与噪声坐标偏移，让 glints 与屏幕覆盖和视角变化绑定。环境贴图反射与 Fresnel 是第二层质感来源。

质量边界：依赖 cubemap/texture 输入；不是物理 microfacet/glint 渲染。手册中应以“成本换正确性”的角度讲解，避免把它写成 PBR 标准模型。
