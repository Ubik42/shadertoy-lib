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

## 二次复查记录

这条应作为“程序写实器官 / 多层 SDF 材质管线”的重点案例。它不是把一张眼睛贴图包在球上，而是先用 SDF 把脸部局部结构拆开：皮肤体块、眉骨、眼睑切口、眼角、眼白、虹膜凹面各自有距离场和软布尔关系。眼睛的可信度来自这些层互相遮挡、相切和挤压，而不是单一球体的高光。

最值得教学展开的是虹膜处理。主 ray 命中眼球后，并不直接用命中点算颜色；如果落在虹膜区域，代码会按角膜法线折射出二次 ray，再对 `IrisScene` 做小范围 march。这样虹膜像被湿润透明层覆盖，空间位置也比普通 UV 贴色更深。皮肤部分则通过 `SkinHeight`、石化 mask、血丝、眼睑内侧颜色和 cubemap 反射组合，形成多材质 mask 管线。

动画也值得单独讲。眼球转动、眨眼、镜头推进、石化 fade 都由少量全局时间参数驱动，再反馈到 SDF 切口和材质混合里。对学习者来说，它展示了“复杂表情不是后期动画叠上去的，而是几何场、材质场和时间控制共同变化”的写法。

## 后续复查重点

- 标签建议：程序眼睛、解剖式 SDF、角膜折射、虹膜二次 march、皮肤材质 mask、多 pass 后期。
- 教学中应拆成三层图：几何 SDF 层、眼球折射层、材质/后期层。
- 资源依赖需要保留：噪声纹理、皮肤/石化纹理、cubemap 对最终质感影响很大。

## 质量审计记录

审计结论：这篇应归入 procedural realistic organ / cornea refraction and iris raymarch / multi-material SDF closeup。它不是贴图眼球，而是几何、折射、材质 mask、时间动画共同构成的写实眼部案例。

教学手册中建议拆成三层：几何层用 `Scene`、`EyelidCutSDF`、`EyeballSDF` 和 soft/subtract 布尔构成眼眶、眼睑、眼角、眼球；光学层在虹膜区域用 `refract(RayDir, Normal, 0.5)` 得到角膜内 ray，再 `CastIrisRay` 到 `IrisScene` 求真实虹膜 UV；材质层用 `IrisTexture`、`VeinTexture`、`SkinHeight`、stone mask 和 `EnvBRDFApprox` 组合湿润反射、皮肤 bump、血丝、石化 fade。

质量边界：源码未见明确许可证，并依赖 noise/texture/cubemap 多种资源。前端索引应把它放在高级材质与写实器官案例，不应仅按“眼睛贴图”或“普通 SDF 人脸”分类。
