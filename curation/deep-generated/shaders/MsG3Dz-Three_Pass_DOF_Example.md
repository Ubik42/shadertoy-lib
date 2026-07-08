# Three Pass DOF Example

```yaml
id: MsG3Dz
name: Three Pass DOF Example
author: mu6k
source_url: https://www.shadertoy.com/view/MsG3Dz
local_folder: assets/love-top-1000/000159-MsG3Dz-Three_Pass_DOF_Example
render_sample: artifacts/render-samples/MsG3Dz-Three_Pass_DOF_Example.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是暗色空间里的大量镜面球体，焦点附近清晰，前后景出现明显散焦光斑。整体像一个用于展示多 pass 景深 blur 的反射球测试场。

## 代码理解

这是四级渲染链：Buffer A 先渲染场景并把 defocus 半径写入 alpha，Buffer B/C/D 连续做三次方向不同的景深模糊，Image pass 做色差和后处理。

Buffer A 的场景是重复排列的球或盒子，默认使用 `SPHERE`。它用 SDF raymarch 命中物体和地板，并做多次反射：第一次主追踪最多 80 步，后续反射逐步减少到 20、10、5 步。每次命中都计算 Fresnel 和局部着色，再把反射颜色累积回来。焦距信息由 `abs(distance(p,pos)-FOCUS_DISTANCE)*DEFOCUS_PER_UNIT` 得到，并钳制到 `BLUR_LIMIT` 后写入 alpha。

Buffer B/C/D 是同一类 blur kernel，只是方向分别为 `(0.02,0.02)`、`(0.02,-0.02)`、`(0,0.04)`。每 pass 采样 21 个 tap，偏移量与当前像素 alpha 表示的散焦距离相关，权重使用 `1-x^4`。为了避免前景颜色被背景大半径 blur 拉走，采样时会比较邻近像素的 alpha，当前景更清晰时降低权重。

Image pass 从最终 blur buffer 读取三次略微缩放的 UV，形成简单 chromatic aberration。之后做 `color/(1+color)` 风格 tone mapping，并用 `DISPLAY_GAMMA=1.8` 做显示伽马校正。

## 重写简介

一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。

## 可复用技巧

- 把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。
- 三个不同方向的一维 blur 可以近似圆形/多边形散焦核。
- blur 时比较邻居 alpha，能减少前景边缘被背景散焦污染。
- 反射步数逐级降低，是实时多反射 raymarch 的常见折中。

## 局限

- 景深是后处理近似，不是真实透镜积分。
- 多 pass blur 成本较高，分辨率越高越明显。
- alpha 同时承担 blur 半径，若后续需要透明度要另存通道。

## 二次复查记录

这条应放进“后处理景深：场景 pass、defocus alpha 与多方向 blur”章节。Buffer A 先做 raymarch 反射球/盒场景，并把焦点信息写到 alpha：`abs(distance(p,pos)-FOCUS_DISTANCE)*DEFOCUS_PER_UNIT` 经 `BLUR_LIMIT` 截断后成为后续 pass 的散焦半径。

Buffer B/C/D 是三个方向的 blur pass，方向分别是 `(0.02,0.02)`、`(0.02,-0.02)`、`(0,0.04)`。每个 pass 采样 21 tap，偏移量由 alpha 控制，权重近似 `1-x^4`。采样时比较邻居 alpha，避免前景清晰区域被背景大模糊半径过度污染，这一点比普通均匀 blur 更值得讲。

Image pass 只做最后包装：三次轻微缩放 UV 得到色差，随后 tone mapping 和 `DISPLAY_GAMMA`。手册中应明确这是实用后处理 DOF 近似，不是真实光圈积分；但“把 defocus 存 alpha，再多 pass 近似散焦核”的架构非常适合学习。

## 后续复查重点

- 标签建议：depth of field、multi-pass blur、defocus alpha、chromatic aberration、raymarch reflection、CC BY-NC-SA。
- 手册中建议画出 Buffer A/B/C/D/Image 的数据流，标明 alpha 含义。
- 可补充透明度通道冲突风险：alpha 被占用后不适合同时表达物体透明。
