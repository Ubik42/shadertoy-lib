# stochastic path tracer v1

```yaml
id: 4ddcRn
name: stochastic path tracer v1
author: otaviogood
source_url: https://www.shadertoy.com/view/4ddcRn
local_folder: assets/love-top-1000/000174-4ddcRn-stochastic_path_tracer_v1
render_sample: artifacts/render-samples/4ddcRn-stochastic_path_tracer_v1.png
deep_status: reviewed_visual_and_code
```

## 简介

一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。

## 视觉理解

截图是一个灰色室内/走廊里的随机路径追踪场景，地面上有红色、青色、白色等反射/折射球体和水面块。画面带明显的 progressive path tracing 噪声，但材质反射、折射和环境光已经能读出来。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Buffer A 做路径追踪并把结果累加到自身，Image 读取 Buffer A 做 `sqrt((c.xyz*4096.0)/c.w)` 显示。Buffer A 同时支持 analytic ray tracing 和 SDF ray marching：`SceneIntersect` 测试一组随机球和材质展示球，`SceneMarch` 用 `DistanceToObject` 处理水面/水盒等 SDF 几何，最后取二者最近命中。

材质系统包含反射、折射、滤色、发光、diffuse 和散射概率。`TraceOneRay` 每次命中后用 Schlick fresnel 随机选择反射、折射或 diffuse bounce；如果材质 RGB fresnel 不同，还会随机保留单个色彩通道并乘 3，模拟波长拆分。散射介质由 `scatterStack` 管理，进入/离开折射物时 push/pop。每条路径先从相机向前追踪并记录 `colorHits`，最后从深到浅反向合成 diffuse 和 emission。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、水体与海面。难度 5，定位：参考样本。

学习说明：

一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。

学习要点：
- 路径追踪场景可以同时保留 analytic intersection 和 SDF marching，按最近命中统一进入材质系统。
- 对 RGB fresnel 做随机单通道采样，是低成本展示色散/彩色反射的一种方式。
- 介质散射用 stack 管理 inside/outside 状态，比全局布尔更能处理嵌套折射。
- Buffer 自反馈累积时，Image pass 只负责曝光/开方显示，职责分离清楚。

练习方向：
- 第一阶段先做统一 hit record。只实现 `SceneIntersect` 的解析球/盒求交，输出 hit id、distance、normal、albedo 和 roughness，不进入路径追踪；目标是确认路径追踪器上层只关心命中记录，几何来源可以暂时非常简单。
- 第二阶段把 SDF 几何接进同一套求交。实现 `SceneMarch` 的水面或水盒，返回同样格式的 hit record，并在 `TraceOneRay` 中比较 analytic hit 与 SDF hit 的最近距离；用不同颜色标出“解析命中”和“march 命中”，理解混合几何管线的边界。
- 第三阶段拆材质路径决策。逐步打开 diffuse bounce、mirror reflection、Schlick Fresnel、refraction 四类分支，并用 debug 颜色统计当前 ray 选择的路径；不要一开始追求最终画面，先让随机决策可见。
- 第四阶段专门练习折射介质。实现 inside/outside 状态、折射率切换、全反射 fallback 和 `scatterStack`，用两个嵌套透明球测试介质进入/离开是否正确；再加吸收或散射距离，观察透明体从“玻璃壳”变成“有体积的介质”。
- 第五阶段复现 RGB 单通道随机采样。每条路径随机选择一个颜色通道参与 Fresnel/滤色，再通过时间累积还原彩色效果；学习重点是它如何用低单帧成本制造色散和滤色感，同时带来更依赖累积的噪声。
- 第六阶段整理颜色回传。对比 throughput 正向累乘和 `colorHits` 反向合成两种写法，画出路径节点与颜色贡献关系；这有助于把“生成路径”和“回传光能”在概念上分开。
- 第七阶段接入 Buffer A progressive accumulation。实现相机静止时累积、相机/场景变化时重置、Image pass 开方/曝光显示三件事；记录 sample 数、bounce 数、曝光常数对噪声、亮度和收敛速度的影响。
- 最后把该 shader 归纳成一个教学型 path tracer 骨架：统一求交、材质随机分支、介质栈、环境光、progressive accumulation 五个模块都要能单独开关，方便后续把任何模块替换成更现代的实现。

- 增加统一 hit record 面板。显示 analytic sphere/box hit、SDF march hit、最近命中选择、distance、normal、material id、albedo、roughness 和命中来源。
- 做材质随机决策调试。显示 Schlick Fresnel、reflect/refract/diffuse 分支概率、RGB 单通道随机采样、路径选择 debug 色和每 bounce throughput。
- 建介质散射栈视图。显示 inside/outside、IOR 切换、push/pop、全反射 fallback、RayLifetime 散射距离和嵌套透明体状态。
- 做 progressive accumulation 面板。显示 Buffer A color sum、sample count、相机变化重置、Image pass `sqrt((c*4096)/w)`、1/8/64/512 sample 收敛序列和曝光常数风险。
- 前端展示建议：提供 analytic-vs-SDF hit-record viewer、path-branch probability debugger、medium-stack inspector、colorHits back-propagation graph、progressive accumulation strip、CC0 badge 和“教学型 path tracer 骨架非现代完整渲染器”提示。

## 其他信息

### 可复用技巧

- 路径追踪场景可以同时保留 analytic intersection 和 SDF marching，按最近命中统一进入材质系统。
- 对 RGB fresnel 做随机单通道采样，是低成本展示色散/彩色反射的一种方式。
- 介质散射用 stack 管理 inside/outside 状态，比全局布尔更能处理嵌套折射。
- Buffer 自反馈累积时，Image pass 只负责曝光/开方显示，职责分离清楚。

### 局限

- Buffer 输出用 `colorSum/4096 + backpixel`，收敛和曝光强绑定，调参不直观。
- `NUM_SAMPLES=1`、`NUM_ITERS=7` 噪声明显，单帧预览只能看结构。
- 代码是实验性 path tracer，物理准确和实时性能之间做了很多近似。

### 二次复查记录

stochastic path tracer v1 是一份很完整的早期 Shadertoy 路径追踪教学样本。它不是只画 Cornell box，而是把随机数、环境光、解析求交、SDF marching、材质、折射介质、散射和 progressive accumulation 都放进一个工程里。Buffer A 负责采样和累积，Image pass 只做 `sqrt((c.xyz*4096.0)/c.w)` 的显示转换，这个职责分离很适合作为知识库里的 path tracing 总入口。

场景求交分成两条线：`SceneIntersect` 做解析球/盒求交，用随机散布球和材质展示球测试反射、折射、金属等；`SceneMarch` 调 `DistanceToObject` 做 SDF 水面/水盒/房间一类的距离场 marching。`TraceOneRay` 同时调用两者，并取最近命中。这个结构说明 path tracer 不必在“analytic ray tracer”和“SDF raymarcher”之间二选一，命中结果只要统一成位置、法线、材质即可。

材质系统的重点是随机决策。命中后先用 Schlick fresnel 算反射概率；若反射失败且材质允许折射，就根据 inside/outside 翻转折射率并 push/pop 散射栈；否则走 diffuse bounce。金属的 RGB reflectance 不同，代码会随机保留红/绿/蓝单通道并乘 3，低成本模拟“单条路径代表某个波长”的效果。散射介质则用 `RayLifetime` 随机决定 ray 在介质中走多远后被粒子散射。

它还有一个容易被忽略的设计：路径不是边追边直接累计颜色，而是把每次命中的 diffuse/emission 存进 `colorHits`，最后从最深层往相机方向反向合成。这个写法对教学很有帮助，因为它把“路径生成”和“吞吐量/发光回传”拆开了；代价是代码更长，也不如常见 throughput 循环直观。

迁移时可以把它拆成多个章节：随机数与抗锯齿、解析球求交、SDF 与 analytic 命中统一、Schlick fresnel、折射 inside/outside、介质散射栈、buffer 累积降噪。它的 CC0 许可也让它适合做可复写教学实验；真正工程化时应重写曝光/累计权重、加入相机变化重置、改进随机种子，并用更标准的 throughput path tracing 表达减少认知负担。

### 质量审计记录

审计结论：这条应作为路径追踪章节的综合入口，而不是只归到“反射折射球”。它把 analytic intersection、SDF marching、材质采样、折射介质、散射、环境光和 progressive accumulation 都放在同一套 Buffer A 里，覆盖了 Shadertoy 中实现小型 path tracer 的主要问题。

教学拆解要把“求交统一”放在第一层。`SceneIntersect` 负责解析球体和展示物件，`SceneMarch` 负责 SDF 水面/水盒，`TraceOneRay` 把两者返回的最近命中统一送进材质系统。这个结构非常适合说明：路径追踪器关心的是 hit record，几何来自解析公式还是距离场并不是最上层问题。

材质章节应强调随机路径决策。Schlick fresnel 决定反射概率，折射分支维护 inside/outside 和散射栈，diffuse bounce 负责能量漫反射，RGB 单通道随机选择用低成本方式展示彩色反射/色散感。`colorHits` 反向合成也值得保留，它把路径生成和颜色回传分离，教学上比直接吞吐量循环更容易画图。

质量边界：`NUM_SAMPLES=1`、`NUM_ITERS=7` 导致单帧噪声明显；累积曝光写死在 `4096.0`，相机/场景变化后的重置策略也比较实验。知识库应把它标成“教学型 path tracer 骨架”，不是现代实时/离线渲染器范式的完整答案。许可证为 CC0，适合改写成我们自己的分步实验。
