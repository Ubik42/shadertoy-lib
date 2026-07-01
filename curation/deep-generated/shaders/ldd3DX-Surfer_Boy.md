# Surfer Boy

```yaml
id: ldd3DX
name: Surfer Boy
author: iq
source_url: https://www.shadertoy.com/view/ldd3DX
local_folder: assets/love-top-1000/000205-ldd3DX-Surfer_Boy
render_sample: artifacts/render-samples/ldd3DX-Surfer_Boy.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是高完成度的卡通冲浪男孩，夕阳海滩背景、皮肤次表面感、头发和脸部造型都接近动画电影风格。人物正对镜头抱着冲浪板，光照是暖色侧逆光加冷色补光，背景有景深模糊。它是这一批里最像“完整插画”的 shader。

## 代码理解

源码明确说明该作品只能用于教育链接和未改动截图等非常有限用途，且不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。

技术上它是被拆开的多 pass 大型 SDF 插画。Common 放 camera 和基础函数；Buffer A 画背景；Buffer B 对背景做模糊；Buffer C 画男孩主体但不含手和板；Image 画手、指甲、冲浪板并叠到模糊背景上。作者也说明这是“painted to camera”，也就是形体和透视是为当前相机定制的，换视角不成立。

Image pass 中的 `map` 只处理手、指甲和冲浪板：手由多段 capsule 平滑连接，指甲是 ellipsoid，板是拉长 ellipsoid 并加条纹。`shade` 根据材质 ID 切换皮肤、板、指甲的漫反射、粗糙度和高光，组合 key/fill/bounce/fresnel/soft shadow/AO。最终从 blurred background 采样底图，再把手板 raymarch 结果覆盖上去。

## 重写简介

一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。

## 可复用技巧

- 超复杂 SDF 人物可以按遮挡层拆 pass，降低单 pass 编译压力。
- “painted to camera” 是写实/角色 shader 的可行捷径：不追求任意视角，只为目标镜头塑形。
- 角色材质可用少量材质 ID 加专门纹理噪声和多方向光照获得很强完成度。

## 局限

- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。
- 结构严重绑定当前镜头，不适合当通用 3D 人物模型使用。
