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

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间与日期秒数：标量，用于当前帧随机种子
    当前鼠标：状态，当前帧，控制轨道相机并在按下时重置累计
    Buffer A：采样器，读取上一帧累计；RGB=缩放后的样本和，A=累计样本数
    环境立方体纹理：采样器，世界空间方向，提供路径终端辐亮度

输出
    Buffer A：状态，当前帧写回；RGB=上一帧和加当前样本/4096，A=上一帧计数+1
    最终颜色：RGBA，平方根显示空间

核心数据
    路径射线：状态，世界空间；含起点、单位方向、内外标记和随机哈希
    最近命中：记录；含近似距离、世界空间位置、世界空间法线和材质标识
    介质栈：状态，当前像素样本内读写；栈顶含 RGB 滤色与单位距离碰撞概率
    命中列表：状态，当前像素样本内最多 7 槽；每槽保存漫反射权重和发光颜色
    累计状态：状态，跨帧反馈；上一帧 Buffer A 读取、当前帧 Buffer A 写回

Pass/模块依赖
    Buffer A：读取上一帧 Buffer A、当前鼠标、时间、日期秒数和环境立方体；写当前帧累计状态
    路径循环：每段读取并更新路径射线、介质栈和命中列表；环境未命中或固定 6 段时停止
    Image：读取当前帧 Buffer A；按累计样本数恢复均值并输出，不再追踪射线

顶层流程
    Pass Buffer A：
        累计状态 = f读取上一帧路径累计(Buffer A, 当前像素 / 屏幕尺寸)
        如果 当前鼠标处于按下状态：累计状态 = (0, 0, 0, 0)
        主射线 = f建立鼠标轨道相机射线(当前像素, 屏幕尺寸, 当前鼠标)

        循环 1 个像素样本：
            f用全局空气初始化介质栈()
            f清空七槽路径命中列表()
            路径射线 = f给相机射线加入高斯抗锯齿抖动(主射线, 时间)

            [1] 最多执行 6 段路径：
                路径射线 = f追踪单段随机光路(路径射线)
                如果 路径射线.内外标记 = 0：停止继续反弹

            [2] 当前路径颜色 = f从深到浅回传路径命中颜色(命中列表, 7 个槽位)

        [3] 写入 Buffer A = 累计状态
                            + (clamp(当前路径颜色 / 4096, 0, 1), 1)

关键子过程
    函数 f追踪单段随机光路(
        输入射线：状态<世界空间，含内外标记>
    ) -> 状态<下一段世界空间射线>：
        [4] 解析命中 = f从十五个解析球中选择最近命中(输入射线)
        [5] 距离场命中 = f沿射线寻找水体距离场命中(
            输入射线,
            脱离贴面循环最多 16 次,
            主步进最多 111 次,
            命中阈值=1/128,
            最远距离=48
        )
        最近命中 = f选择解析与距离场的较近命中(解析命中, 距离场命中)
        当前介质 = f读取介质栈顶部属性()
        散射距离 = f按介质碰撞概率采样射线寿命(当前介质, 输入射线.随机哈希)

        [6] 如果 散射距离 < 最近命中.距离 且 散射距离 < 1024：
            下一射线 = f在介质寿命终点随机散射射线(输入射线, 散射距离)
            漫反射权重 *= 当前介质.rgb
        否则如果 最近命中.距离 >= 1024：
            发光颜色 = f从环境立方体采样终端辐亮度(环境立方体纹理, 输入射线.单位方向)
            下一射线.内外标记 = 0
        否则：
            材质 = f按命中标识读取表面材质(最近命中.材质标识)
            [7] 反射概率 = f用Schlick近似采样表面反射概率(材质, 输入射线, 最近命中.法线)
            如果 随机数 < 反射概率：
                下一射线 = f沿命中法线生成镜面反射射线(输入射线, 最近命中)
            否则如果 材质允许折射：
                下一射线 = f按内外折射率生成透射射线(输入射线, 最近命中, 材质)
                f按射线进出更新介质栈(输入射线.内外标记, 材质)
            否则：
                下一射线 = f在命中法线半球采样漫反射射线(最近命中, 输入射线.随机哈希)
                漫反射权重 *= 材质.漫反射颜色
                发光颜色 = 材质.发光颜色

        如果 输入射线位于物体内部：
            漫反射权重 *= f按内部行进距离施加材质滤色(材质, 最近命中.距离)
        f把本段权重与发光写入命中列表(漫反射权重, 发光颜色)
        返回 下一射线

顶层流程（续）
    Pass Image：
        当前累计 = f读取当前帧路径累计(Buffer A, 当前像素 / 屏幕尺寸)
        [8] 最终颜色 = f从缩放累计恢复平方根显示颜色(
            当前累计.rgb,
            当前累计.a,
            缩放系数=4096
        )
        输出 最终颜色
```

### 逻辑梳理

一句话心智模型：每帧为每个像素追踪一条最多六段的随机光路，把各段材质权重和终端发光反向回传成一个样本，再通过 Buffer A 跨帧平均噪声。

1. **恢复或重置跨帧累计。** Buffer A 先读取自身上一帧：RGB 是除以 4096 保存的样本和，A 是累计样本数；鼠标按下时四通道清零。该累计状态会在本帧样本完成后继续写回，使静止相机逐帧降噪，但相机变化只有鼠标按下这一种历史失效信号。
2. **建立当前像素的随机主射线。** 当前像素和鼠标位置先确定轨道相机射线，再用时间种子加入高斯抗锯齿抖动；同时为这个单像素样本初始化介质栈与 7 槽命中列表。产出的路径射线带世界空间方向、内外标记和随机哈希，供后续各段共享随机决策。
3. **统一两类几何命中。** 每一段路径都固定测试 15 个解析球，并独立运行水体 SDF 的脱离与主步进，然后按距离选出最近命中记录。下一步只消费统一的位置、法线和材质标识，无需关心几何来源；代价是即使球体已很近，昂贵的水体步进仍照常执行。
4. **让介质寿命与表面距离竞争。** 介质栈顶给出单位距离碰撞概率，由此采样散射距离；若它比几何命中更近，射线就在介质内部改成随机方向并乘滤色。否则路径进入表面或环境处理，产出的下一射线仍携带正确内外状态，保证透明体内部的连续传播。
5. **按材质选择反射、折射或漫反射。** 表面命中先用 Schlick 近似得到反射概率；未反射时，透明材质按进出方向翻转折射率并更新介质栈，其他材质采样法线半球方向。该步骤产出下一段射线、漫反射权重与发光颜色，决定玻璃、金属、水体和漫反射球的可见差异，也集中承担随机分支成本。
6. **按明确条件结束路径。** `NUM_ITERS=7`，但第 7 次循环在追踪前就退出，所以最多执行 6 段；若射线未命中几何且介质寿命也未先到达，则采样环境立方体并把内外标记设为 0 提前停止。这里没有 Russian roulette，未到环境或发光体就耗尽段数的路径会保持黑色。
7. **从光源端回传路径颜色。** 每段只把漫反射权重和发光颜色写入命中列表，路径结束后从槽 6 向槽 0 执行“已有颜色乘本段权重，再加本段发光”。得到的线性 RGB 是当前帧唯一像素样本，反向回传清楚表达嵌套滤色，但需要保存整条短路径。
8. **累计并显示收敛结果。** 当前样本除以 4096、钳制后加到历史 RGB，A 增加 1；Image 随即读取当前帧 Buffer A，以 A 求均值、乘回 4096 并开平方输出。随着静止帧增加，随机噪声逐渐平均；Image 只做一次纹理读取和显示变换，不再追踪光路。

### 关键算法

下文第 1、2 项把[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)实现为最多 6 段的命中列表反向回传，第 3 项把[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)实现为缩放样本和、alpha 计数与鼠标重置。

本节事实核对自本地 [buffer_a.glsl](../../../assets/love-top-1000/000174-4ddcRn-stochastic_path_tracer_v1/buffer_a.glsl)、[image.glsl](../../../assets/love-top-1000/000174-4ddcRn-stochastic_path_tracer_v1/image.glsl) 与 [shader.json](../../../assets/love-top-1000/000174-4ddcRn-stochastic_path_tracer_v1/shader.json)。

**1. 路径深度的可执行上限是 6，不是宏注释所说的 7 次。** 主循环为 `for(i=0;i<NUM_ITERS;i++)`，但首先执行 `if(i==(NUM_ITERS-1)) break`，因此 `TraceOneRay` 只可能在 `i=0..5` 被调用。每像素每帧 `NUM_SAMPLES=1`，终止条件只有环境 miss 把 `outside` 置 0，或固定 6 段耗尽；没有 Russian roulette。`colorHits` 仍保留 7 个槽，反向回传从槽 6 扫到 0，未写槽以 `emission.x=-1` 跳过。

**2. 颜色回传与常见正向 throughput 等价地表达嵌套滤色，但只在有终端发光时亮起。** 每段 `SaveHit(diffuse, emission)`，随后按深到浅执行 `C_i=C_{i+1}*diffuse_i+emission_i`。立方体 `iChannel1` 是 6 张共享 `_media` 图片组成的庭院 cubemap，只有路径 miss 时 `GetEnvMap` 才采样 1 次，并对纹理做平方解码后增强顶部亮区；若路径达到固定上限且没遇到环境或发光材质，初始为 0 的回传结果保持黑色。完整调用链没有独立阴影、AO 或曲率射线。

**3. 渐进累计的缩放和重置都写在 Buffer A。** 当前样本先执行 `saturate(colorSum/4096)`，再与上一帧 `backpixel` 相加，alpha 每帧加 1；Image 再计算 `sqrt(sumScaled*4096/count)`。这遵循[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的历史读取/更新/显示分层，但重置条件只有 `iMouse.z>0`，首帧依赖运行时把 buffer 初始化为 0，也没有分辨率或其他场景变化检测。局部变量 `randomState` 遮蔽同名全局却不会改变随机函数使用的全局状态；高斯抖动种子只含 `int(iTime*60)`，同一帧跨像素高度相关。

**4. 解析几何每段固定测试 15 个球并取最近正交点。** `SceneIntersect` 先测试 8 个哈希位置/半径球，再测试围成一圈的 7 个材质球，使用[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)的球根和最近记录协议。`SphereIntersect3` 依据 `outside` 选进入根或离开根，法线始终朝外；每条完整 6 段路径最多 **90 次解析球求交**。`BoxIntersect`、`SphereIntersect` 和 `MakeBasis` 已定义但当前可执行调用链未使用。

**5. SDF 水体每段都执行，即使解析球已经很近。** `SceneMarch` 是[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的非标准变体：先用从 `1/128` 翻倍的 jump 脱离贴面区域，再做最多 111 次 `t += distance*0.975`，以 `abs(distance)<1/128` 命中、`t>48` 超距。有效命中后法线用中心值加 X/Y/Z 三个负向偏移，共 4 次 `DistanceToObject`。脱离段虽声明 16 次，但连续翻倍会在第 13 次查询后越过 48；把可继续进入主循环的 13 次、111 次主 march 和 4 次法线合并，单段紧上限为 **128 次场查询**，完整路径最多 **768 次**。当前返回几何只有 `waterBox` 与球平滑并；`cyl`、`pool`、`room`、旋转盒 `d` 仍被计算却没有合入 `water`，属于有成本的死结果。

**6. 介质散射按随机寿命与表面距离竞争。** `RayLifetime(p)=log(u)/log(1-p)`，`p` 是栈顶介质每单位距离的碰撞概率，`u` 是钳离 0 的均匀随机数。若寿命短于几何命中，射线在该距离处改成球面随机方向并乘介质颜色；否则才处理表面或环境。进入折射材质时 `PushScatter(material.scatter)`，离开时 `PopScatter()`，所以嵌套介质依赖严格成对的 inside/outside 翻转。

**7. 表面分支把 RGB Fresnel、折射和漫反射混在一次随机决策里。** Schlick 近似为 `R=R0+(1-R0)(1-cosθ)^5`，再乘 `refMult`。若 RGB 的 `R0` 不同，代码随机只保留一个颜色通道并乘 3，以时间平均恢复能量；反射不再除以选择概率，折射按 `1/IOR` 或 `IOR` 翻转。漫反射方向实际来自均匀球面点翻到法线半球，源码计算了 `intensity=dot(bounce,n)` 却未乘入权重，因此不是标准余弦加权估计；`refract` 也明确留有“检查全反射”的 TODO，零折射向量可能导致无效归一化。

**8. Image 是单次 Buffer 读取和平方根显示。** Image 的 `iChannel0` 读取当前帧 Buffer A，而 Buffer A 的同名通道读取上一帧；每帧固定有 1 次历史纹理读取、至多 1 次 cubemap 读取和 Image 的 1 次累计纹理读取。平方根近似显示 gamma，不是新的采样或 tone mapping；提高 4096 会减小 Buffer 单帧写入值，但因 Image 乘回同一常数，未钳位时均值亮度不变。

### 难点效果怎样形成

画面可信度来自四层叠加：解析球给出精确轮廓，SDF 水盒补充连续波面；Schlick/折射/内部滤色决定球体材质差异；介质栈让进入和离开透明体时散射状态连续；庭院 cubemap 提供最终环境辐亮度，Buffer A 再跨帧平均高方差的单样本路径。这里没有单独的阴影射线，遮挡只由路径本身是否能抵达环境或发光体产生。

可执行删层验证：在 `TraceOneRay` 中只保留 `SceneIntersect`、不调用 `SceneMarch` 后，15 个解析球、反射/折射、介质栈、cubemap 和逐帧收敛都仍工作，但水盒与波面会完全消失；反过来把 `GetEnvMap` 返回值改为黑色，几何轮廓仍在，非发光路径却失去主要终端辐亮度，玻璃和金属会迅速变暗。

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
