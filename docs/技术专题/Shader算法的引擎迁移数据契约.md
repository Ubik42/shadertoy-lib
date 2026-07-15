# Shader 算法的引擎迁移数据契约：从 `mainImage` 拆成可接线模块

Shadertoy 迁移到 UE、Unity 或自研引擎，核心不是 GLSL 改 HLSL，而是把“一个像素函数里隐含的整套世界”拆成真实渲染管线能调度的模块。纯数学函数往往容易迁移；相机、几何、场景缓冲、历史资源、Pass 生命周期和材质输出才是主要工作量。

## 1. 先给算法分型

| 模块类型 | 输入 | 输出 | 常见引擎落点 | 迁移价值 |
|---|---|---|---|---|
| 纯函数 | 坐标、参数 | 标量/向量 | Material Function、Shader include | ⭐⭐⭐ |
| 表面函数 | UV/世界点/法线/视线 | BaseColor、Normal、Roughness、Emission | 模型材质 | ⭐⭐⭐ |
| 顶点/几何函数 | 顶点、实例、时间、状态纹理 | 新位置/法线 | Vertex/WPO/Mesh/Compute | ⭐⭐⭐ |
| 场景查询器 | Ray、场、预算 | HitRecord/密度积分 | Custom Pass、Global Shader、Compute | ⭐⭐/⭐⭐⭐ |
| 状态更新器 | 上一状态、输入、dt | 下一状态 | Compute、Render Graph、RT ping-pong | ⭐⭐⭐ |
| 屏幕重建器 | Color/Depth/Normal/Motion/History | 后期结果/新历史 | Post Process、Renderer Feature | ⭐⭐⭐ |
| 完整演出 | 固定相机、程序场景、时间轴 | 最终画面 | 独立 Pass、视频/演示 | ⭐ |

## 2. Shadertoy 隐含提供了什么

典型 `mainImage` 隐含以下契约：

```text
全屏三角形
+ 当前像素坐标 fragCoord
+ 分辨率 iResolution
+ 绝对时间/帧号
+ 鼠标、键盘、音频
+ iChannel 纹理和 Buffer
+ 固定 Pass 执行顺序
+ 输出 Render Target
```

引擎材质没有义务提供 Scene Color、线性深度、运动向量、上一帧自身或任意 UAV。迁移前必须把每个隐含输入改成显式资源依赖。

## 3. 最小迁移卡

每个算法先写一张卡，再决定代码放哪里：

```yaml
name: ShorelineFoam
kind: surface_function
execution: pixel
space:
  input_position: world
  input_normal: world
inputs:
  waterHeight: meters
  terrainHeight: meters
  flowNormal: tangent_or_world
  time: seconds
outputs:
  foamMask: linear_0_1
  normalOffset: tangent
resources:
  - flowMap: RG16_SNORM
history: none
quality:
  low: 2_noise_octaves
  high: 5_noise_octaves
debug:
  - water_depth
  - shoreline_distance
  - foam_mask
```

这张卡强制说明坐标、单位、格式、生命周期和调试图。没有它，AI 或开发者只能看到局部公式，无法判断接线是否正确。

## 4. 坐标迁移是第一关

| Shadertoy 写法 | 可能真实含义 | 引擎替代 |
|---|---|---|
| `fragCoord / iResolution` | 屏幕 UV | Screen Position/Viewport UV。 |
| `(2*fragCoord-iResolution.xy)/iResolution.y` | 保持纵横比的相机平面坐标 | 自建全屏 ray 或后处理 UV。 |
| `p` | 可能是局部/世界/相机空间点 | 明确命名 `positionOS/WS/VS`。 |
| `iTime` | 绝对秒数 | Game Time、Real Time 或可暂停特效时间。 |
| `iMouse` | 屏幕像素 | 输入系统、世界 raycast、交互 RT。 |
| `iChannel` | 纹理、历史、状态、LUT 或媒体 | 按真实资源类型拆分。 |

一个函数若同时混用屏幕 UV、世界点和纹理 UV，迁移时应拆成三个显式阶段，不要只把变量名从 `p` 改成 `uv`。

## 5. 输出迁移：`fragColor` 不是材质

Shadertoy 最终输出一张 RGBA 图；模型材质输出多个语义：

```text
Base Color
Normal
Roughness / Metallic / Specular
Emission
Opacity / Opacity Mask
World Position Offset
Custom Data
```

迁移时先找到原作中形成这些语义的中间量。若原作先完成 lighting 再写 `fragColor`，不应把 lit color 直接塞进 Base Color；否则引擎会再次照明。可选择：

- 把原作拆回材质参数，接引擎 lighting。
- 明确做 Unlit，全部结果进 Emission。
- 做后处理/Custom Pass，消费 Scene Color 和 G-buffer。

## 6. 五类资源替换

### 6.1 普通纹理与 Cubemap

保留 UV、导数、mip、颜色空间和 sampler 语义。Shadertoy 默认资源与引擎导入设置可能不同，尤其是 sRGB、normal map、wrap、filter 和 HDR cubemap。

### 6.2 Scene Color/Depth/Normal

屏幕折射、NPR、景深、SSR 和雾依赖场景缓冲。需要确认读取时机：不透明前、透明后、tone map 前还是后。Unity 的 Opaque Texture、URP/HDRP Custom Pass 与 UE SceneTexture 的可用范围不同。

### 6.3 历史纹理

历史不是普通输入纹理。必须由渲染图声明 persistent resource、双缓冲、分辨率、clear/reset 和 frame version。

### 6.4 状态/UAV

流体、粒子和可编辑高度应进入 Compute/RT，而不是隐藏在材质节点里。状态格式优先表达真实数据，避免为了 RGBA 强行打包不相关字段。

### 6.5 外部输入

音频、视频、键盘和鼠标需要 CPU/引擎侧上传。输入延迟、采样率、暂停行为和无资源 fallback 都属于协议。

## 7. Pass 图必须显式化

把 Shadertoy 的 Buffer 关系画成资源版本：

```mermaid
flowchart LR
  H0[Height Prev] --> U[Compute Height Update]
  S[Contact Stamps] --> U
  U --> H1[Height Current]
  H1 --> N[Build Normal / Material Weights]
  N --> M[Surface Material]
  H1 --> H0
```

上图中 `Height Prev` 和 `Height Current` 是同一逻辑资源的两个版本，不应在同一 dispatch 中读写同一纹理。`Build Normal` 是当前帧派生 Pass，不一定需要跨帧保存。

## 8. 四个代表性迁移

### 8.1 `Seascape`：从全屏求交改成水面系统

保留：

- 波形/fBM/Gerstner 或其他高度函数。
- 低频几何与高频法线的预算分层。
- Fresnel、太阳高光、水色与视距雾的组合思想。
- 远景频率退化。

替换：

- 全屏相机 ray 与高度场求根 -> 水面网格、顶点位移或专用水体网格。
- 手写天空 -> 场景 sky/reflection probe。
- 假折射色 -> Scene Color + Scene Depth + 吸收。
- 固定镜头参数 -> 引擎 camera/world origin。

详细算法见[水体渲染方法全景](水体渲染方法全景.md)。

### 8.2 `Noise Contour`：从自建场景 G-buffer 改成 NPR 后期

[Noise Contour](../../curation/01-深读源文档/逐篇分析/MscSzf-Noise_Contour.md) 的高价值结构是“先输出法线/深度/明暗，再做稳定边缘，最后加入手绘噪声”。迁移时：

- 用引擎 Scene Depth、Normal、Object ID 替换原作 SDF G-buffer。
- 用 Renderer Feature/Post Process 做邻域比较。
- 把纸张、时间抖动和线色留在最后。
- 给透明物和自定义深度单独策略。

### 8.3 `Campfire at night`：拆成实体、体积、照明、TAA、Bloom

原作在一次场景 march 中让木柴/石块实体遮挡发光介质，再以区域光照亮周围，随后独立做历史与 Bloom。生产引擎中可拆为：

- 网格/实例实体材质。
- 粒子或局部体积火焰。
- 动态灯/发光代理与 GI 策略。
- 引擎 TAA/TSR reactive mask。
- 标准 Bloom。

保留的是层次关系和调试方式，不是 128 步全屏 SDF 成本。

### 8.4 `Mouse-Paint Eroded Mountains`：改成世界空间交互表面

保留 raw height 与解释层分离，改为：

- 角色接触事件生成 world-space stamps。
- Compute 更新局部高度/新鲜度/湿度。
- 材质读取状态生成 normal、roughness、积水和颜色。
- 按 Clipmap 或局部 RT 管理移动区域。

详见[地表形态、侵蚀与交互印记](地表形态、侵蚀与交互印记.md)。

## 9. 质量档位不是简单减少循环

质量档位应围绕可见误差设计：

| 模块 | 低档 | 高档 | 应保持不变 |
|---|---|---|---|
| 水面 | 少 octave、单 reflection probe | 更多近景法线、SSR/平面反射 | 大尺度波形与岸线逻辑。 |
| 体积 | 低分辨率、少步、历史重建 | 更细步长、光向采样 | 有界区间与透射率公式。 |
| SDF | 代理体、少阴影/AO 查询 | 高精度局部距离 | HitRecord 与材质 ID。 |
| 流体 | 低模拟分辨率、少 pressure iteration | 更高分辨率/迭代 | 状态 schema、dt 单位、边界。 |
| NPR | depth/normal 基础边缘 | object ID、更多线层和媒介 | 内容信号与风格层分离。 |

减少循环后若连数据模型都改变，就不是同一算法的质量档位。

## 10. 性能预算写法

不要只写“最多 128 步”。按主项列预算：

```yaml
budget:
  full_screen_pixels: 1920x1080
  sdf_steps_max: 64
  scene_queries_per_step: 6
  normal_queries: 4
  shadow_steps_max: 16
  texture_reads_after_hit: 8
  history_reads: 1
  postprocess_taps: 13
```

还要记录早停率、代理体覆盖率、平均 step、最坏 tile 和带宽。对 Compute，记录 dispatch 尺寸、UAV 格式、迭代次数与 barrier；对材质，记录 shader variants、overdraw 和透明排序成本。

## 11. 调试与验收

每个迁移模块至少交付：

1. 输入资源表与坐标/单位说明。
2. Pass/Render Graph 图。
3. 中间量 debug view。
4. 首帧、相机切换、分辨率变化和参数热更新测试。
5. 低/高质量档对比与 GPU 时间。
6. NaN/Inf、越界、历史失效和预算耗尽可视化。
7. 与 Shadertoy 原作相同算法层的 A/B，而不是只比较最终构图。
8. 源码授权与独立重写说明。

## 12. AI 辅助分析为什么需要工程上下文

只给 AI 一段引擎 HLSL，它通常看不到：

- 哪个 C++/C# Pass 创建和绑定纹理。
- 材质图在调用前后做了哪些空间变换。
- 宏变体选择了哪条真实路径。
- 深度、法线和 Scene Color 处于什么阶段与编码。
- 历史资源何时 reset，上一帧来自哪个视图。

因此分析包应包含：

```text
shader source
+ material graph/exported node connections
+ render pass registration and order
+ resource descriptors and formats
+ parameter values and keyword variant
+ one captured frame with debug buffers
```

这批 Shadertoy 公共逻辑能提供“算法模板”，但只有把模板与上述工程证据对齐，AI 才能判断当前实现是同一算法、近似变体还是仅视觉相似。

## 13. 一条可执行的迁移流程

1. 从逐篇报告提取整体伪代码和公共逻辑引用。
2. 删除作品专属相机、构图、调色与时间轴，留下纯算法层。
3. 写迁移卡：类型、执行阶段、空间、输入、输出、状态、预算、debug。
4. 选择 Material/Vertex/Post/Compute/Render Graph 落点。
5. 用最小场景实现中间量，不追求成片外观。
6. 接引擎深度、法线、光照、历史或交互资源。
7. 加质量档、边界和重置协议。
8. 用原作做算法层 A/B，再按项目需求重新 LookDev。
