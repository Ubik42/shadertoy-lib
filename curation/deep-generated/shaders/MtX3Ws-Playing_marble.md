# Playing Marble

```yaml
id: MtX3Ws
name: Playing marble
author: guil
source_url: https://www.shadertoy.com/view/MtX3Ws
local_folder: assets/love-top-1000/000794-MtX3Ws-Playing_marble
render_sample: artifacts/render-samples/MtX3Ws-Playing_marble.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_internal_volume_marble_quality
```

## 视觉判断

截图是一个占满画面的透明绿色玻璃弹珠，内部有白绿云状/纤维状大理石纹理，外层有 Fresnel 边缘和环境反射，背景像木质桌面。整体是“折射球体中的三维纹理”。

## 代码理解

单 Image pass，输入是 cubemap。`iSphere` 做球体求交，`map` 生成球体内部的三维 marble/fractal 纹理，`raymarch` 在球体内部前进采样。未命中球体时采样 cubemap 做背景；命中时用法线/反射方向采样 cubemap，并叠加 Fresnel 反射。

## 重写简介

一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。

## 可复用技巧

- 把“几何外壳”和“内部体积纹理”分开处理，能做出玻璃/宝石/弹珠。
- cubemap 对透明球体很重要，能快速提供环境反射可信度。
- 体内 march 不需要完整场景，只要纹理层次足够丰富。

## 局限

- 依赖 cubemap 环境，换环境后观感会大变。
- 只适用于球体，复杂透明形体需要更完整折射路径。

## 二次复查记录

这篇适合放在“透明外壳 + 内部体积纹理”的章节。它的结构很干净：几何外壳只是一个球，视觉复杂度来自球内部的三维分形/大理石纹理和外部 cubemap 反射。对学习者来说，它比复杂玻璃场景更容易看懂，因为只有一个求交对象和一个内部 raymarch。

`iSphere(ro, rd, vec4(0,0,0,2))` 先求 ray 与半径 2 球体的进入/退出距离。命中后，`raymarch(ro, rd, tmm)` 只在球体内部前进 64 步；每步调用 `map(p)`。`map()` 反复执行 `p=.7*abs(p)/dot(p,p)-.7`、复数平方式 `csqr(p.yz)` 和轴置换，把点折叠成高频分形纹理，再用 `exp(-19.*abs(dot(p,c)))` 累积亮丝。最终颜色偏绿色，形成弹珠内部云状/纤维状纹理。

外壳材质很简洁。未命中球时直接采样 cubemap 做背景；命中球时用命中点法线反射视线，再采 cubemap 加 Fresnel 强度。这里并没有完整的入射/出射折射路径，也没有 Beer-Lambert 吸收，但对于正球体弹珠，内部体积纹理加边缘反射已经足够建立“玻璃球里有东西”的视觉。

手册中可把它和 `Spout` 对照：`Spout` 重点是透明 SDF 水体的双面折射和场景透射；`Playing marble` 重点是封闭球体内部体积纹理。复用时如果换成宝石、眼球、液态玻璃球，可以保留“球体求交 + 内部 march + cubemap Fresnel”三段式。

## 质量审计记录

这篇应放在“反射/折射/Fresnel 材质”的基础核心样本里，但教学标题最好写成“封闭透明球体里的体积纹理”，避免学习者期待完整物理折射。预览里最强的视觉来自绿色玻璃弹珠内部的白色纤维状分形体积，以及边缘 cubemap 反射。

源码结构很适合拆成三段：`iSphere` 给出球体进入/退出距离，`raymarch` 只在这个区间内采样 `map(p)`，`map` 通过反复 `abs(p)/dot(p,p)`、复数平方和轴置换生成高频亮丝；命中球体后用近似法线反射视线采样 `iChannel0` cubemap，并用 Fresnel 强度叠加外壳高光。它没有真正计算入射折射、出射折射和吸收，因此更像“玻璃外壳 + 内部发光/散射纹理”的视觉近似。

授权是 CC BY-NC-SA，且依赖 cubemap 环境。手册中可把它作为液态玻璃、宝石、眼球晶状体等效果的结构参考：先限定透明体边界，再在内部做体积纹理积分，最后用环境反射补真实感。分类上不要放到纯噪声抽象图案，因为球体求交和材质边界是它区别于普通 fractal/nebula shader 的关键。
