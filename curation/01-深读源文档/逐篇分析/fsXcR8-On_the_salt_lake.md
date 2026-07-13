# On the salt lake

```yaml
id: fsXcR8
name: On the salt lake
author: iapafoto
source_url: https://www.shadertoy.com/view/fsXcR8
local_folder: assets/love-top-1000/000146-fsXcR8-On_the_salt_lake
thumbnail: assets/love-top-1000/000146-fsXcR8-On_the_salt_lake/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_character_walk
```

## 简介

On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨骼点和基础形体搭出可读的人物动画。

## 视觉理解

On the salt lake 是一个风格化徒步人物走在粉灰色盐湖平面上的 SDF 角色动画。缩略图中角色戴绿色帽子、背橙绿色背包，正在侧向行走，地面有柔软噪声纹理，前景有一根白色骨头。画面不是海面水体，而是近似无边盐湖/荒地平面上的人物行走小场景。

原始标签包括：animation, walk, human, bone。

原始描述线索：作者说明这是改进后的 red hiker，灵感来自 Nguyen Nhut 的作品，背包里还有一个程序化 teapot。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为单 Image pass，无外部输入，复杂度 high。它通过一组关键帧骨骼点驱动 SDF 人物：头、肩、肘、腕、髋、膝、踝、脚等数组存 8 个步态关键姿势，`getPos` 按时间插值并把人物沿 x 方向持续推进。角色、背包、帽子、茶壶、骨头和地面石块都在同一个 `map` 里组合。

主要技术归类为：SDF character modeling、keyframed walking animation、capsule/ellipsoid body parts、procedural backpack props、Bezier teapot SDF、bone SDF、salt flat noise material、AO/SSS-like shading。

- GLSL 行数：610
- GLSL 字节数：21697
- 主要函数名：`getPos`, `sdMan`, `sdBone`, `sdTeapot`, `sdBezier`, `sdCap`, `sdCap2`, `map`, `Trace`, `doColor`, `doBumpMap`, `normal`, `calcAO`, `setCamera`

- bufferReads: 0
- textureSamples: 0
- loops: 4
- noiseMentions: 8
- raymarchMentions: 0
- sdfMentions: 61
- lightingMentions: 4
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- 顶部 `HEAD`、`SHOULDER`、`ELBOW`、`WRIST`、`HIP`、`KNEE`、`ANKLE`、`FOOT` 存步行动画关键帧，每组 27 个整数代表 9 个三维点。
- `gTime = iTime*6`，`it=floor(gTime)`，`kt=fract(gTime)`，`getPos` 对相邻关键帧做线性插值，并用 `floor(gTime/8.)*168.` 让人物循环步行但位置不断前移。
- 左右腿/手臂用 `it` 和 `it+4` 相位错开，再根据当前关节向量构建 `baseArm`、`baseBag`、`baseFoot` 局部坐标系。
- `sdMan` 用 capsule、tapered capsule、ellipsoid、round box 和 Bezier 组合皮肤、鞋、短裤、衣服、背包、水壶/睡袋、帽子和一个小茶壶。
- `sdTeapot` 用多段二次 Bezier 描述茶壶剖面、把手和壶嘴，再作为背包附属物放入人物局部空间。
- `map` 先生成周期性小石块，再加入 `sdBone`，最后只在离角色髋部 2 米以内计算完整 `sdMan`，这是重要的性能裁剪。
- `Trace` 做最多 128 步 sphere tracing，命中阈值随距离 `1e-3*t` 放宽。
- `doColor` 根据材质 id 分配皮肤、鞋、裤子、背包、衣服、红茶壶、金属/水壶、骨头/地面等颜色；地面用 `fbm` 和 tri-planar bump 做盐湖细纹。
- 光照包含漫反射、specular、fresnel、AO、简化 SSS 和天空反射地光；最后做 gamma 和暗角。

### 教学拆解建议

- 可归入 SDF character、procedural animation、water-terrain-nature/salt-flat material 三类检索入口。
- 如果后续做“人物走路 shader”生成，应优先复用骨骼关键帧思路，而不是复制具体数组。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景。难度 5，定位：参考样本。

学习说明：

On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨骼点和基础形体搭出可读的人物动画。

学习要点：
- 顶部关节数组就是手写动画数据：头、肩、肘、腕、髋、膝、踝、脚按关键帧插值，替代传统骨骼蒙皮。
- 左右手脚通过步态相位错开采样，`getPos` 同时负责循环步态和人物沿 x 方向前进。
- `sdMan` 用 capsule、ellipsoid、Bezier、smooth min 组合身体、衣服、背包、帽子、茶壶等部件，可读性来自关节关系。
- 手脚、背包和道具需要先建立局部 basis，再在局部空间建模，否则随动关系会错乱。
- `map` 先用髋部附近的包围距离裁剪完整人物 SDF，避免远处每一步都计算角色全部细节。

练习方向：
- 第一阶段画 stick figure。用 8 个关节点和 capsule 只做一帧站立姿势，输出每个关节点、肢体 capsule 和材质 id 调试色。
- 第二阶段加入步态关键帧。增加 4 到 8 帧走路关键帧，用线性插值让 stick figure 循环步行，并把左右手脚相位错开，观察重心节奏和脚底接触感。
- 第三阶段建立局部 basis。为脚、背包、帽子或手持物建立局部坐标系，确认道具能跟随身体运动而不是停在世界坐标里；输出 basis 轴向调试线。
- 第四阶段扩展角色 SDF。用 capsule、ellipsoid、Bezier 和 smooth min 组合身体、衣服、背包、帽子、茶壶等部件，每个部件先用纯色材质 id 检查。
- 第五阶段接正式材质和环境。给皮肤、衣服、背包、鞋、茶壶、骨头和地面输出 material id 后，再切换到 `doColor`、盐湖 bump、天空光和地面反射。
- 第六阶段加入空间裁剪。用髋部附近包围距离裁剪完整人物 SDF，比较关闭/开启裁剪时角色外远处采样成本，理解复杂角色 SDF 为什么需要裁剪。
- 第七阶段写复用边界。保留 CC BY-NC-SA 3.0 限制；复用应学习“手写关键帧关节 -> 局部 basis -> capsule/Bezier 角色”的方法，不复制数组和造型。
- 做步态时间线表：每帧列出髋、膝、踝、脚、肩、肘、腕的位置，标记支撑脚、摆动脚和脚底接触阶段。没有这张表，关节数组很难被人类学习和修改。
- 增加脚底接触调试：显示脚底点到地面的距离、脚滑速度、膝盖弯曲和身体重心高度，判断走路是否可信。SDF 角色步态的关键不是形体多复杂，而是脚是否站住。
- 为背包、帽子、茶壶和手脚输出局部 basis 轴向。道具随动失败通常不是 SDF 公式错，而是局部坐标系方向错。
- 做性能热力图：在 `map` 中显示是否进入完整 `sdMan` 计算、当前采样点到髋部包围体距离和裁剪前后步耗。复杂单 pass 角色需要让裁剪收益可见。
- 前端学习视图建议同时显示角色主画面、骨架点、材质 ID 和裁剪区域。这个案例适合做“shader 内小型角色动画系统”的教学，而不是单张沙漠截图。

### 学习拆解与前端展示补充

- 增加 walking-keyframe timeline。逐帧显示 HEAD/SHOULDER/ELBOW/WRIST/HIP/KNEE/ANKLE/FOOT 关节点、左右相位、支撑脚、摆动脚和沿 x 前进位移。
- 做 skeleton-to-SDF construction view。先显示 stick figure capsule，再依次打开 torso/head、clothes、backpack、hat、teapot、bone 和 salt-flat ground。
- 建 local-basis debugger。输出脚、背包、帽子、茶壶局部坐标轴，标注随动失败时的方向问题。
- 做 performance-culling heatmap。显示是否进入完整 `sdMan`、到髋部包围体距离、裁剪前后 map 成本和远处地面/石块路径。
- 前端展示建议：提供 skeleton overlay、joint keyframe table、material-id view、local-basis axes、foot-contact chart、culling heatmap、CC BY-NC-SA badge 和“纯 shader SDF 角色步行动画非 IK/mesh 角色系统”提示。

## 其他信息

### 可复用技巧

- 角色 SDF 可用关键帧关节点驱动，不必在 shader 内实现完整骨骼蒙皮。
- 对手脚、背包这类随身体局部运动的部件，先构建局部 basis，再在局部空间建模。
- 复杂角色距离场可以按包围距离裁剪，只在角色附近计算完整细节。
- Bezier 距离适合做茶壶把手、背包绳、曲线饰件等小道具。
- 材质 id 与距离同时返回，方便统一 raymarch 后按部件上色。

### 局限

- 源码标注 CC BY-NC-SA 3.0，公开复用和再分发要遵守非商业和相同方式共享限制。
- 步行动画是手工关键帧插值，不是物理步态或 IK 系统。
- 人物比例、装备和相机强绑定；换角色姿态需要重写大量数组和局部 basis。
- 单 pass 角色 SDF 计算成本较高，作者用髋部包围距离做了简化裁剪。
- no external media dependency detected

### 二次复查记录

这条应放在“SDF 角色与程序动画”的章节，而且非常适合讲“没有骨骼系统时如何手写一套小型骨架”。源码顶部的 `HEAD`、`SHOULDER`、`ELBOW`、`WRIST`、`HIP`、`KNEE`、`ANKLE`、`FOOT` 数组不是随意参数，而是二维关键帧表；`getPos` 根据步态时间插值出当前关节位置，再在 `mainImage` 中为左右手脚错相采样。换句话说，这个 shader 把动画数据直接塞进 GLSL 常量数组，用非常原始但可控的方式实现循环步行动画。

几何构造集中在 `sdMan`。肢体主要由 `sdCap`/`sdCap2` 连接关节点，头、帽子、背包、鞋、茶壶等小物件由 capsule、cylinder、Bezier SDF 和 smooth min 拼出来。`map` 做了一个实用优化：先用接近髋部的粗包围判断是否进入人物细节，避免每个远处采样点都展开完整人体 SDF。渲染层面则用 `Trace`、`normal`、`calcAO`、`doBumpMap` 和 `doColor` 完成 raymarch、盐湖地面 bump、材质分组和接触阴影。

这条的独特亮点是“角色可读性来自关节关系，而不来自模型资源”。它没有 mesh、skin、动画曲线资源，却用少量关节表、局部基向量和胶囊体让人物走起来，还通过茶壶/背包等道具强化轮廓。教学时可以让学习者按三步拆：先只画 stick figure capsule，再加 torso/head/props，最后加地面材质和相机跟随。它的边界是动画维护成本高，关键帧数组不可视化，复杂动作和自碰撞很难扩展；但作为“纯 shader 角色动画”的学习样本非常清晰。

### 质量审计记录

审计结论：这是纯 shader SDF 人物步行动画与盐湖场景案例，源码标注 CC BY-NC-SA 3.0。它应放在 SDF 角色动画章节，重点是手写关键帧关节、局部坐标系和包围裁剪，而不是盐湖地貌本身。

教学拆解应按角色管线走：顶部关节数组存步态关键帧，`getPos` 插值并让人物沿 x 推进；左右手脚错相采样后建立肢体、脚、背包等局部 basis；`sdMan` 用 capsule、ellipsoid、Bezier 和 smooth min 组合身体、衣服、背包、帽子、茶壶；`map` 用髋部距离裁剪人物细节，再和骨头、石块、盐湖地面合成。

质量边界：动画是手工关键帧，不是 IK/物理步态；角色比例、装备和相机耦合很强，完整源码不可直接产品复用。手册中应拆成 stick figure capsule、props、地面材质三步练习。
