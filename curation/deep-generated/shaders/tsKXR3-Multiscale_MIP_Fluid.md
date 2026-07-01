# Multiscale MIP Fluid

```yaml
id: tsKXR3
name: Multiscale MIP Fluid
author: cornusammonis
source_url: https://www.shadertoy.com/view/tsKXR3
local_folder: assets/love-top-1000/000698-tsKXR3-Multiscale_MIP_Fluid
render_sample: artifacts/render-samples/tsKXR3-Multiscale_MIP_Fluid.png
deep_status: reviewed_code_render_inconclusive
```

## 视觉判断

本地截图不可信，目前只有灰屏。这个 shader 依赖多 buffer 反馈、mipmap 采样和多尺度读写；当前预览链路虽然能打开 pass，但没有正确呈现最终流体状态。因此视觉结论主要来自源码和作者注释，截图只记录“本地渲染失败/不完整”。

## 代码理解

这是一个五段结构：Common、Buffer A/B/C/D、Image。它不是简单反应扩散，也不是只对上一帧做 blur 的视觉 trick，而是把流体拆成多种尺度量来近似：

- Common 定义 11 层 turbulence、vorticity 和 Poisson 尺度，以及 advection、divergence、damping、pump、mouse 参数。
- Buffer B 用 mipmap 多尺度计算 turbulence 和 curl，类似 large eddy simulation 的思路。
- Buffer C 根据 Buffer B 的 curl 做 vorticity confinement，给漩涡边缘补能。
- Buffer D 做多尺度 Poisson 压力近似，用于降低速度场散度；它并不追求精确收敛，而是取梯度修正。
- Buffer A 汇总 turbulence、confinement、pressure gradient、velocity laplacian，执行多步 advection 和速度更新。
- Image 根据压力/高度场梯度做 bump、occlusion 和高光，把模拟结果显示成有起伏的液体表面。

代码最有价值的地方是把昂贵的大尺度采样转移到 mipmap 层级：不同尺度通过 `textureLod` 读取，不用在单 pass 里做大核随机采样。

## 重写简介

一个实验性多尺度流体模拟 shader。它用 mipmap 金字塔近似不同空间尺度上的湍流、curl、vorticity confinement 和 Poisson 压力修正，再把结果反馈到主速度场中进行 advection。最终图像把压力场当作可着色的液面高度，产生涡旋、水波和高光。适合研究实时流体近似、mipmap scale-space 和 GPU 反馈模拟；在本地复现时必须保证多 buffer、mipmap 和反馈顺序正确。

## 可复用技巧

- 用 mipmap 表示尺度空间，可以用较少采样读取大范围信息。
- 把 turbulence、confinement、pressure 分开 pass 计算，便于调试和替换。
- Poisson 解不一定要精确，视觉流体里梯度修正足够有用。
- 用 `textureLod` 读压力高度差，可以直接变成法线和遮蔽感。

## 局限

- 强依赖 Shadertoy 的多 buffer/mipmap 行为，本地渲染器兼容性要求高。
- 参数很多，稳定性和视觉效果都对调参敏感。
- 当前本地截图不可用于判断最终视觉质量，需要后续改进预览器再复测。
