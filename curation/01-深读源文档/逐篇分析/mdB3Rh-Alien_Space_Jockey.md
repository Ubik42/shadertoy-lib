# Alien Space Jockey

```yaml
id: mdB3Rh
name: Alien Space Jockey
author: dean_the_coder
source_url: https://www.shadertoy.com/view/mdB3Rh
local_folder: assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey
thumbnail: assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_alien_scene_restricted
```

## 简介

一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科幻氛围。

## 视觉理解

画面是 Alien 风格的阴暗驾驶舱/生物机械空间：肋骨状墙体、管线、圆形平台、座椅和大型瞄具/装置被冷蓝雾气包围，整体有电影感和恐怖科幻气氛。

原始标签包括：3d, raymarching, space, fog, halloween, movie, cineshader, navigator。源码标注 CC BY-NC-SA 3.0，公开复用需遵守非商业与署名相同方式共享限制。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的大型 SDF 场景建模。基础工具包括 box、cylinder、capsule、torus、smooth min、polar repetition、弯曲 `bend()` 和 repeat。场景被拆成多个高层函数：

- `walls()`：圆筒状墙体、重复管线、侧管、骨架球状节点。
- `dais()`：中心圆形平台、齿轮状外环、径向支架。
- `chair()`：座椅、管道、椅背、躯干、肩部、手臂和头部等生物机械形体。
- `scope()` / `mounts()`：前方长管瞄具和连接支架。

`map()` 把墙体、平台、座椅、瞄具和支架组合成完整 SDF。为了性能，很多部件先做 bounding distance early return，远离时不计算细节。`scene()` 最多 120 步 raymarch，命中后 `N()` 做四点法线，`lights()` 计算主光、反向光、天光、AO、shadow、subsurface scattering 近似和噪声调制，`fog()` 按空间位置混入冷蓝雾。`mainImage()` 在 30 秒周期内移动相机并加入蓝色调、暗角和颗粒。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 做一张部件拆解图：walls、dais、chair、scope、mounts。
- 标注哪些函数是可复用 SDF primitive，哪些是场景特定造型。
- 与其他 cineshader/Alien 场景条目建立“电影级 SDF 场景”集合。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、半透明、次表面散射与有机材质。难度 5，定位：参考样本。

学习说明：

一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科幻氛围。

学习要点：
- 这是电影级 SDF 生物机械场景，学习重点是语义部件组织和气氛塑造，而不是某个单独 primitive。
- `walls/dais/chair/scope/mounts` 分别承担墙体、平台、座椅、瞄具和支架，`map` 只负责串联这些高层部件。
- capsule、cylinder、torus、box、bend、polar repetition、smooth min 很适合构建肋骨、管线、圆环平台和生物机械曲面。
- 每个复杂部件先做 coarse bounding distance / early return，可以减少远离时的细节计算。
- 冷蓝雾、AO、shadow、SSS 近似、颗粒、暗角和相机动画把几何推成 Alien 风格电影镜头；题材和授权都需按 rights-sensitive 处理。

练习方向：
- 第一阶段逐个屏蔽/开启 `walls`、`dais`、`chair`、`scope`、`mounts`，导出部件拆解图。每张图记录部件职责、主要 primitive 和材质范围，先把复杂场景拆成语义模块。
- 第二阶段复刻一个原创肋骨状圆筒墙体。使用 polar repetition、capsule/cylinder、bend 和 smooth min，确认生物机械感可以从重复管线、弯曲肋骨和圆环结构开始建立，而不是直接复刻原 IP 造型。
- 第三阶段给座椅、瞄具和支架加入 bounding sphere/box early return。对比开启/关闭 coarse bounding 时的细节函数调用范围、raymarch 步数和远处性能，理解大型 SDF 场景为什么必须分层剔除。
- 第四阶段拆电影气氛。输出 shadow、AO、SSS 近似、fog、颗粒、暗角和冷蓝调色调试层，区分“造型结构已经存在”和“电影氛围把结构推成恐怖科幻镜头”两件事。
- 第五阶段把具体 Alien 造型抽象成“生物机械驾驶舱”模块图。保留墙体、平台、座椅、管线、瞄具、冷雾、暗角这些功能关系，但替换成原创形状语言，避免复用受限 IP 形象。
- 最后保留 CC BY-NC-SA 和题材敏感说明。可迁移的是语义部件组织、coarse bounding、SDF 组合和气氛分层；不是具体 Space Jockey 场景、造型或压缩源码。
- 增加部件开关矩阵。`walls/dais/chair/scope/mounts` 五个高层函数单独开关，输出距离、材质 id、bounding 区域和最终合成，让大型 SDF 场景按语义模块学习。
- 做 coarse bounding 性能视图。显示每个部件粗包围距离、是否进入细节计算、细节 primitive 调用数量和 raymarch 步数，量化 early return 的价值。
- 建 primitive 语法图谱。capsule、torus、cylinder、box、bend、polar repetition、smooth min 分别标注在墙体、座椅、瞄具、管线中的用途。
- 做电影气氛分层截图。灰模、材质、AO/shadow、SSS、fog、grain/vignette、最终蓝调七层并排，说明成片感不是只靠建模。
- 前端展示建议：提供 rights-sensitive banner、part toggles、bounding profiler、primitive atlas、atmosphere stack 和原创替代练习提示。

## 其他信息

### 可复用技巧

- 复杂 SDF 场景适合拆成语义部件函数，而不是把所有距离逻辑堆在一个 `map()` 中。
- 每个部件先用粗 bounding distance early return，可显著减少细节计算。
- polar repetition、bend、smooth min 很适合生物机械和管线结构。
- 电影感来自建模、雾、颗粒、暗角和相机运动的组合，不只是材质。

### 局限

- 源码经过 shader shrinker 处理，变量紧凑，学习时需要重新格式化和分块。
- 许可为 CC BY-NC-SA 3.0，不适合作为商业项目直接派生。
- 所有几何都在单 pass 中实时计算，扩展更多物体会很快触碰性能上限。

### 二次复查记录

### 学习定位

这个条目应归入“电影级 SDF 场景搭建”和“生物机械形体组合”。它的学习重点不是单个 primitive，而是如何把多个语义部件组织成完整空间：墙体、平台、座椅、瞄具和连接支架共同服务同一电影氛围。

### 源码确认

源码许可标注为 CC BY-NC-SA 3.0。`map` 直接串联 `walls`、`dais`、`chair`、`scope`、`mounts`，这些函数内部大量使用 capsule、cylinder、torus、box、smooth min、bend 和 polar repetition。`scene` 最多 120 步推进，命中后由 `N` 求法线，`lights` 组合 shadow、AO、SSS 近似和方向光，`fog` 再把空间推向冷蓝色恐怖科幻气氛。

### 和相邻案例的区别

它和抽象 SDF 物体不同，几何都带明确叙事职责；也和 `Robotic Arm Hunting Lights` 不同，本条目是 SDF/raymarch 场景建模，机器人条目是解析 primitive ray tracing。它适合作为“复杂场景靠分块命名函数维持可读性”的案例。

### 学习建议

教学时先不要从 `map` 的最终结果读起，而是逐个屏蔽 `walls/dais/chair/scope/mounts`。练习可以先复刻墙体肋骨和管线，再加入座椅，最后才处理雾、颗粒和暗角。这样能把“造型结构”和“电影气氛”分开吸收。

### 质量审计记录

审计结论：这是复杂电影级 SDF 生物机械场景案例，源码标注 CC BY-NC-SA 3.0，且题材本身有明确 Alien 电影 fan-art 语境。它应放在 composition.large-scene-organization / cinematic SDF scene 节点，并保留 rights-sensitive 与非商业授权提示。

教学拆解应按语义部件讲：`walls/dais/chair/scope/mounts` 分别承担墙体、平台、座椅、瞄具和支架，内部大量使用 capsule、cylinder、torus、box、bend、polar repetition 和 smooth min；`map` 串联部件，`scene/N/lights/fog` 再负责 raymarch、法线、AO、shadow、SSS 近似、冷蓝雾和颗粒。复杂度来自“部件函数 + 电影氛围”共同组织，而不是单个神奇 primitive。

质量边界：源码经过压缩，且 IP/授权边界不适合直接复刻场景造型。手册中应抽象为“复杂 SDF 场景如何分块命名、早期剔除和气氛塑造”，而不是复用具体 Alien 空间。
