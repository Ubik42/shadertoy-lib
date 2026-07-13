# Fractal Texturing

```yaml
id: mds3R4
name: Fractal Texturing
author: Xor
source_url: https://www.shadertoy.com/view/mds3R4
local_folder: assets/love-top-1000/000157-mds3R4-Fractal_Texturing
render_sample: artifacts/render-samples/mds3R4-Fractal_Texturing.png
deep_status: reviewed_visual_and_code_tutorial
```

## 简介

一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。

## 视觉理解

截图是左右分屏的地面纹理对比。左侧是普通 mipmapping，远近纹理细节会明显变化；右侧使用 fractal texturing 后，近处和远处都保留更均匀的自然纹理尺度，中间有一条垂直分界线。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，是一个纹理 LOD 技巧教学。`fractal_texture` 根据传入的 `depth` 计算 `LOD=log(depth)`，取 `floor(LOD)` 和小数部分，构造三个不同尺度的 uv：`exp(LOD_floor-1)`、`exp(LOD_floor)`、`exp(LOD_floor+1)`。然后采样三次纹理，将中间尺度与前后尺度的插值平均，得到连续尺度过渡。

`fractal_texture_mip` 是实际展示使用的版本。它在相同三尺度采样基础上，用 `dFdx(uv)/depth*exp(1)` 和 `dFdy(uv)/depth*exp(1)` 构造连续导数，再通过 `textureGrad` 显式传入梯度，避免自动 mip 在多尺度 uv 上跳变。

主函数构造一个伪透视地面：`perspective=1/abs(5-uv.y*8)`，`coords=uv*perspective*scale`，其中 `scale=exp(cos(iTime*.5)*2.5)` 做缩放动画。`depth=length(vec3(uv,1))*scale*perspective` 再按分辨率校正。左半屏采样普通 `texture(iChannel0, coords*4)`，右半屏调用 fractal texture，并加顶部亮度和中线。

### 教学拆解建议

- 标签建议：fractal texturing、LOD blending、textureGrad、mipmap、procedural material scale、tutorial。
- 手册中建议配 `log(depth) -> floor/fract -> uv/exp(level)` 的示意。
- 可和 Filtered Grid 对比：一个混合尺度，一个解析过滤周期线条。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本。

学习说明：

一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。

学习要点：
- 自然纹理可按深度在多个尺度间混合，减少近看糊、远看碎的问题。
- 多尺度采样配 `textureGrad` 更稳定，避免硬件自动导数在缩放纹理上失真。
- 左右分屏是展示纹理算法差异的高效形式。
- `log(depth)` 给出连续尺度索引，比手动阈值切换平滑；`floor/fract` 决定当前、前后尺度的混合比例。
- 它适合草、泥、噪声等自然纹理，不适合砖、文字、UI 这类有固定语义尺寸的纹理。

练习方向：
- 第一阶段先搭伪透视地面。左半屏只用普通 mipmapped texture 采样，加入向前移动或 UV 缩放动画，让近处糊、远处碎、尺度感不连续的问题明显暴露。
- 第二阶段根据深度生成连续尺度索引。计算 `LOD = log(depth)` 或类似深度函数，输出 `floor(LOD)`、`fract(LOD)` 和当前采样尺度调试色；学习重点是用连续深度驱动纹理尺度，而不是手写几个距离阈值。
- 第三阶段实现三尺度采样。根据 LOD 小数部分生成前一层、当前层、后一层三个指数尺度 UV，并用平滑权重混合；单独显示三次采样结果、权重条和最终混合，确认过渡不是硬切。
- 第四阶段从普通 `texture` 改成 `textureGrad`。显式传入连续梯度，和硬件自动导数版本比较锐度、闪烁和远景稳定性；这一步要解释“多尺度改 UV 后，导数仍然要代表正确的屏幕 footprint”。
- 第五阶段保留左右分屏教学结构。左屏普通 mip，右屏 fractal texture，中间画分界线，并在底部画当前像素的 LOD、三尺度权重、采样频率；让学习者边看画面边读算法状态。
- 第六阶段做纹理适用性测试。用草、泥、岩石、噪声这类自然纹理，再用砖、文字、UI、带明确图案尺寸的纹理测试；记录自然纹理适合多尺度混合，语义固定纹理会出现尺度混乱。
- 第七阶段分析成本与收益。三次纹理采样加显式梯度有成本，记录低端分辨率、高频纹理和远景大面积覆盖时的性能；判断什么时候普通 mip 已经足够，什么时候值得使用 fractal texturing。
- 最后把它和 no-tile texture、smooth contour、解析网格 AA 放在纹理章节对照：本条解决自然纹理远近尺度连续性，不解决平铺重复、语义图案对齐或几何边缘抗锯齿。

### 学习拆解与前端展示补充

- 这篇应作为纹理 LOD/尺度混合教程。前端要保留左右分屏：普通 mip、fractal texture、差异图和中线拖拽对比。
- LOD 链路要可视化：`depth`、`log(depth)`、`floor/fract`、三个指数尺度 uv、三次采样结果、混合权重和最终颜色。
- `textureGrad` 是重点。前端应对比自动导数、多尺度普通 `texture`、显式梯度 `textureGrad` 三种版本的锐度、闪烁和远景稳定性。
- 适用性测试要做成纹理矩阵：草、泥、岩石、噪声适合；砖、文字、UI、规则图案容易破坏语义尺度。
- 前端展示建议：做成“Fractal Texturing LOD 实验台”，包含左右分屏、LOD/权重条、三尺度采样预览、gradient 对照、纹理适用性矩阵和采样成本提示。

## 其他信息

### 可复用技巧

- 自然纹理可按深度在多个尺度间混合，减少近看糊、远看碎的问题。
- 多尺度采样配 `textureGrad` 更稳定，避免自动导数在缩放纹理上失真。
- 左右分屏是展示纹理算法差异的高效形式。
- `log(depth)` 给出连续尺度索引，比手动阈值切换平滑。

### 局限

- 作者说明砖块等结构性纹理不一定适合，会破坏固定尺度语义。
- 需要额外 3 次纹理采样，成本高于普通 mip。
- 这只是平面伪透视示例，实际 3D 材质还要接入真实深度或 footprint。

### 二次复查记录

这条应放进“纹理采样与 LOD：fractal texturing、三尺度混合与显式梯度”章节。`fractal_texture` 的核心是把 `depth` 转成连续尺度 `LOD=log(depth)`，用 `floor(LOD)` 和小数部分生成三个指数尺度的 uv，并在当前尺度、前一尺度、后一尺度之间平滑混合。

更实用的是 `fractal_texture_mip`。它不只缩放 uv，还用 `dFdx(uv)/depth*exp(1)` 与 `dFdy(uv)/depth*exp(1)` 构造显式梯度，再交给 `textureGrad`。这避免多尺度 uv 让硬件自动 LOD 推断混乱，也是它比普通三次 texture 更稳定的原因。

教学上应强调它解决的是自然纹理的尺度连续性，不是所有纹理的通用增强。草、泥、噪声类材质可以接受尺度混合；砖、字、UI 这类具有固定语义尺寸的纹理会被破坏。左右分屏是非常好的算法展示形式。

### 质量审计记录

审计结论：这是一个纹理 LOD/尺度混合教学案例，源码没有明确统一许可证。它适合放在 texture sampling 章节，解释自然纹理如何通过多尺度混合维持远近细节。

教学拆解应按 `depth -> log(depth) -> floor/fract -> three uv scales -> textureGrad` 讲：三次指数尺度采样负责尺度连续性，显式梯度负责稳定 mip 选择。左右分屏展示普通 mip 与 fractal texturing 的区别，是很好的教学结构。

质量边界：砖、文字、UI 等有固定语义尺寸的纹理不适用；额外三次采样有成本。手册中应强调它解决的是自然纹理尺度问题，不是通用纹理增强器。
