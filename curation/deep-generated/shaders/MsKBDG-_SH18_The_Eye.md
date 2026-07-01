# [SH18] The Eye

```yaml
id: MsKBDG
name: "[SH18] The Eye"
author: knarkowicz
source_url: https://www.shadertoy.com/view/MsKBDG
local_folder: assets/love-top-1000/000219-MsKBDG-_SH18_The_Eye
render_sample: artifacts/render-samples/MsKBDG-_SH18_The_Eye.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高度写实的眼部近景：皮肤有雀斑、毛孔和高光，眼球湿润，虹膜有绿色和黄褐色层次，眼睑边缘带血色。它不是贴图模型渲染，而是 SDF 形体、程序纹理和环境反射组合出的局部人脸。

## 代码理解

Buffer A 是完整主体渲染。`Scene` 用 `Sphere`、`Box`、`UnionSoft`、`SubstractRound` 拼出脸部、眼眶、眼睑、眉骨、面颊和眼球；`EyelidCutSDF` 控制眼睑开口，`EyeballSDF` 加眼球和角膜隆起，`IrisScene` 专门用于虹膜折射后的二次 march。`CastRay` march 外部形体，命中眼球后如果落在虹膜区域，会用 `refract` 得到折射方向并用 `CastIrisRay` 找到虹膜 UV。

材质层也很细：`IrisTexture` 用噪声做放射状虹膜纹理，`VeinTexture` 多次旋转线段制造血丝，`SkinHeight` 把皮肤和石化纹理混合成 bump，`EnvBRDFApprox` 加移动端 PBR 近似和 cubemap 反射。时间轴里有眼球转动、眨眼、镜头推进、石化 fade。Image pass 只做色差、vignette 和 gamma。

## 重写简介

一个程序化眼部特写。它用 SDF 拼出脸部和眼球结构，用折射 raymarch 找虹膜位置，再叠加虹膜噪声、血丝、皮肤 bump、环境反射、眨眼动画和后期色差，形成接近写实的单眼近景。

## 可复用技巧

- 写实眼睛要分清几何层：眼白/角膜、虹膜凹面、眼睑切口、眼角和皮肤。
- 虹膜不只是贴色，折射后的二次 raymarch 能显著提升湿润深度。
- 表情动画可以由少量全局参数驱动 SDF 组合，而不是逐点手调。

## 局限

- 依赖噪声纹理、石材/皮肤纹理和 cubemap。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
