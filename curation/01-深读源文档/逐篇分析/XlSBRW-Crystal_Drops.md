# Crystal Drops

```yaml
id: XlSBRW
name: Crystal Drops
author: spolsh
source_url: https://www.shadertoy.com/view/XlSBRW
local_folder: assets/love-top-1000/000146-XlSBRW-Crystal_Drops
thumbnail: assets/love-top-1000/000146-XlSBRW-Crystal_Drops/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optical shader”的参考。

## 视觉理解

本地缩略图是电影画幅中的透明晶体液滴：前景大水滴折射出环境，远处多个小液滴被景深虚化，画面带蓝冷色调、色差、暗角和黑边。它应归入 refractive droplets、metaball raymarching、DOF/bokeh postprocess、chromatic aberration，而不是太空或火焰。

原始标签包括：3d, raymarching, metaballs, dof, bokeh, chromatic, aberration, pulfrich, sharpen, multipass, tonemaper, klos。

原始描述线索提到 UE4 Protostar demo、Virgill 的 Liquid Carbon、鼠标相机和 Pulfrich effect，说明它是光学/后处理导向的多 pass 演示。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f缓冲区A(像素坐标):
    屏幕坐标 = f换算居中等比例坐标(像素坐标)
    如果 f位于电影黑边(屏幕坐标): 返回 (黑色, 深度1)
    射线起点, 射线方向 = f鼠标时间相机(屏幕坐标)
    [1] 行进距离 = 0；最多循环50次:
        命中点 = 射线起点 + 行进距离 * 射线方向
        表面距离 = f液滴场(命中点, 1个主球, 12个平滑并集小球)
        行进距离 += 表面距离
        如果 表面距离 < 0.01: 结束循环
    颜色 = f环境立方体采样(射线方向)
    输出深度点 = 命中点
    如果 行进距离 < 25:
        法线 = f四面体差分法线(命中点, f液滴场)
        反射方向 = f反射(射线方向, 法线)
        折射方向 = f折射(射线方向, 法线, 0.19)
        [2] 吸收权重, 输出深度点 = f原视线定步占据(射线起点, 射线方向, 行进距离, 25次, 步长0.02)
        颜色 = f环境立方体采样(f线性插值(折射方向, 反射方向, 吸收权重))
    相机深度 = 0.01 * f点积(射线方向, 输出深度点 - 射线起点)
    返回 (f色调映射(颜色), 相机深度)
函数 f缓冲区B(像素坐标, 当前帧BufferA):
    如果 f位于电影黑边(像素坐标): 返回 未定义边缘值
    [3] 景深遮罩 = f深度转遮罩(f采样(当前帧BufferA, 像素坐标).深度)
    锐化色 = f五点锐化(当前帧BufferA, 像素坐标)
    [4] 散景色, 混合量 = f黄金角散景最大值(当前帧BufferA, 像素坐标, 景深遮罩, 80次)
    返回 f线性插值(锐化色, 散景色, 混合量)
函数 f图像输出(像素坐标, 当前帧BufferB):
    如果 f位于电影黑边(像素坐标): 返回 黑色
    [5] 畸变坐标 = f桶形畸变(像素坐标, 0.1, 0.96)
    最多循环4次: 分别在 畸变坐标+偏移、畸变坐标、畸变坐标-偏移 采样当前帧BufferB
    颜色 = f合并偏移后的红绿蓝通道()
    返回 f暗角(f伽马(f胶片颗粒(颜色)))
```

### 逻辑梳理

1. Buffer A 把像素变成以画面高度归一化的相机射线；鼠标和时间控制相机，电影黑边像素直接结束。
2. `map` 在世界空间把一个主球与 12 个移动小球做多项式 smooth-min，再叠加两层正弦细扰动；主射线最多推进 50 次，距离低于 `0.01` 时提前停止。
3. 液滴命中后，四次场查询重建法线，反射和折射方向读取同一张 `iChannel0` cubemap；沿原始视线的 25 个固定间隔样本生成吸收权重。Buffer A 的 RGB 是透明液滴近似，alpha 是相机方向深度。
4. 同一帧的 Buffer B 读取 Buffer A：先由中心深度生成焦外遮罩，再做 5 点锐化和最多 80 个黄金角散景采样，输出已经完成景深的颜色；这里没有上一帧反馈。
5. Image 同一帧读取 Buffer B，先改写屏幕 UV 为桶形畸变坐标，再用 4 轮、每轮 3 次的偏移采样拆分 RGB，最后叠胶片颗粒、gamma、暗角和画幅裁切。
6. 最终看到的“晶体液滴”因此同时依赖世界空间 metaball 轮廓、cubemap 方向变化、深度驱动的焦外高光，以及屏幕空间镜头包装，并非单一玻璃公式。

### 关键算法

**1. 有预算上限的 metaball 距离步进。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的距离控制步长思想，但源码没有在循环内检查最大距离，也没有保存明确命中布尔值：它只在 `d < 0.01` 时停，循环后再用 `t < 25.0` 判“命中”。所以 50 步耗尽但累计距离仍小于 25 时也会进入着色，这是实现边界。`map` 每次计算 1 个主球和 12 个小球；一条着色命中路径最多调用 `map` 50 次主追踪、4 次法线、25 次内部占据，共 79 次，即最多 1027 次球距离计算；未着色路径最多 50 次 `map`。smooth-min 的 `k=0.4` 越大，液滴连接越软、整体越像黏连液体，但也越偏离严格 SDF，单位步长更容易跨过细部。

**2. 原视线占据控制方向混合。** 25 次循环不是内部折射 raymarch，而是从主命中的 `t` 开始，沿原始 `rd` 每次前进 `0.02`，将 `d <= 0.008` 的样本各加 `0.005`，再计算 `a=exp(-25a)`。随后源码做的是 `env(mix(rr, rl, a))`：`rr` 是 `refract(rd,n,0.19)`，`rl` 是 `reflect(rd,n)`，`a` 在两个方向之间插值后只采一次环境，并非按 Fresnel 混合两份颜色。该近似便宜且能让厚处改变环境方向，但没有出口法线、路径长度吸收、TIR 或能量守恒。Buffer A 对命中像素实际会采 cubemap 两次，第一次背景采样会被第二次覆盖；未命中只采一次。

**3. 深度到焦外遮罩和 5 点锐化。** Buffer A 将 `0.01*dot(rd,p-ro)` 写入 alpha；命中时这里的 `p` 已在 25 次占据采样中沿原始视线推进到最后一个采样点，约比表面参数多 `0.48`，所以它是供景深使用的近似深度而非严格首命中深度。Buffer B 把它放大 100、减焦平面 8.5、取绝对值并升到 6 次方，快速把离焦区域推向 1。`sharpen` 读取四个对角邻点和中心共 5 次。连同主函数读取一次中心深度、`bokeh` 的一次中心色，Buffer B 在进入 80 个散景 tap 前已有 7 次 Buffer A 采样，因此每像素最多是 87 次当前帧 Buffer A 读取。

**4. 黄金角最大值散景。** `bokeh` 用 `2.399` 弧度旋转采样方向，半径按 `rad += 1/rad` 扩张，并在固定 80 轮内读取螺旋 tap。颜色用逐通道 `max` 而不是加权平均，alpha 则取中心与 tap 的景深遮罩最大差，所以它偏向保留并扩张高光，是艺术化散景而非镜头卷积。tap 越多圆盘越均匀、成本越高；越过黑边的 tap 只 `continue`，循环仍执行但不采样。`rad` 接近 0 时 `1/rad` 没有保护，是数值边界。

**5. RGB 偏移与镜头收尾。** Image 在桶形坐标上固定循环 4 次，每轮对红、绿、蓝位置各采一次 Buffer B，共 12 次有效色差采样；循环前的 `texture(iChannel0,uv)` 随后被完整覆盖，是一次死采样，所以源码实际发出 13 次 Buffer B 读取。偏移随离画面中心的距离增大，红蓝向相反方向分离；关闭的 `FPS_COUNTER` 也使 `SampleDigit`、`PrintInt` 默认成为死代码。Buffer B 在黑边早退前没有初始化 `fragColor`，但 Image 会在同一区域先返回黑色，通常把这个未定义边缘值遮住。

### 难点效果怎样形成

难点是区分主体光学和摄影包装。第一层是主球与 12 个小球的平滑并集，负责大滴、小滴和黏连轮廓；第二层是四面体法线与 cubemap 方向采样，负责让轮廓内部出现可读的环境扭曲；第三层是近似占据权重，让厚处在反射、折射方向之间变化；第四层是 Buffer A 深度驱动的锐化与高亮最大值散景；第五层才是桶形畸变、色差、颗粒、gamma、暗角和 letterbox。稳定性来自每个 Pass 都消费同一帧固定协议，完全没有历史纹理；代价是 50 次场步进和最多 87 次 DOF 输入采样都直接落在当前帧预算上。

可验证删层：删除 Buffer B 中 `dof = bokeh(...)` 并令输出只等于 `sharp`，Buffer A 的 metaball 轮廓、cubemap 折反射和深度数据仍然保留，Image 的色差、颗粒和暗角也仍在；消失的是远近液滴的高亮圆斑扩张和焦平面分离。继续删除 Image 的 4 轮 RGB 偏移，透明液滴与景深仍成立，但边缘红蓝分离和明显的电影镜头感会消失。这两次删层能分别验证“透明主体”“景深”和“镜头色差”是三套独立机制。

## 其他信息

### 可复用技巧

- 主形体和多个小球用 smooth min 组合，可以快速生成液滴聚合/晶体泡泡质感。
- 透明材质不一定要完整路径追踪；用环境 cubemap + 反射/折射混合 + 内部吸收 mask 就能得到强烈光学感。
- 第一 pass 输出 depth，第二 pass 用 depth mask 做 DOF，是 Shadertoy 多 pass 后处理的清晰模板。
- Golden angle spiral bokeh 适合有限采样下做柔和散景。
- 色差、桶形畸变、胶片颗粒和 letterbox 对“电影镜头”观感贡献很大，应作为整体设计的一部分。

### 局限

- 环境折射依赖 cubemap 输入，换环境会显著改变液滴视觉。
- DOF pass 有 80 次 bokeh 采样，分辨率高时成本不低。
- 光学是近似方案，没有真实多次折射、焦散或厚玻璃能量守恒。

### 教学拆解建议

- 用本地 viewer 验证鼠标控制相机和 Pulfrich/景深观感。
- 可把 A/B/Image 三段整理成“液滴渲染 -> DOF -> 电影化后处理”的流程图。
- 若用户要求“液态玻璃”，这条可以作为透明液滴/折射材质的重要参考。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optical shader”的参考。

学习要点：
- 主形体和多个小球用 smooth min 组合，可以快速生成液滴聚合/晶体泡泡质感。
- 透明材质不一定要完整路径追踪；用环境 cubemap + 反射/折射混合 + 内部吸收 mask 就能得到强烈光学感。
- 第一 pass 输出 depth，第二 pass 用 depth mask 做 DOF，是 Shadertoy 多 pass 后处理的清晰模板。
- Golden angle spiral bokeh 适合有限采样下做柔和散景。

练习方向：
- 第一阶段只实现 Buffer A 主体。用一个主球加 12 个移动小球通过 `smin` 形成 metaball 液滴群，先输出基础颜色、法线和 depth，暂时关闭 DOF、色差、畸变和胶片颗粒，确认透明主体的形体和深度通道稳定。
- 第二阶段拆透明近似。用 cubemap 分别显示反射方向 `rl`、折射方向 `rr`、Fresnel 权重和内部吸收 mask，再合成最终液滴材质。这样能确认“液态玻璃”不是只靠 alpha，而是环境反射、折射方向和吸收共同形成。
- 第三阶段把 Buffer A 的第四通道 depth 交给 Buffer B。先单独输出 `depthToMask` 和 CoC 半径调试图，检查前景液滴、背景和焦平面是否分开；再打开 golden-angle bokeh，观察深度如何控制散景扩散。
- 第四阶段比较后处理成本。分别测试 sharpen 关闭/开启、bokeh 采样数 16/40/80、不同散景半径和不同输入分辨率，记录锐化边缘、散景质量、噪点和性能之间的关系。
- 第五阶段逐层打开 Image pass 镜头效果。单独测试 barrel distortion、RGB 色差、film grain、letterbox、gamma 和暗角，记录每个镜头层对“液态玻璃电影感”的贡献，避免把主体材质和镜头包装混在一起解释。
- 最后写清边界：它是 cubemap 环境近似、有限内部吸收和 depth-aware bokeh 组合出的透明液滴，不是物理正确玻璃，没有真实焦散、多次能量守恒或完整折射路径追踪。适合做液态玻璃参考和多 pass 光学教学。

### 二次复查记录

这条是“液态玻璃/透明液滴”方向里非常完整的多 pass 样本。Buffer A 负责真实主体：`map` 以一个主球为基础，用 12 个移动小球和 `smin` 拼成 metaball 液滴群，再叠加微小 sine 扰动让表面不完全光滑。raymarch 命中后，`calcNormal` 给法线，`env` 从 cubemap 取环境，反射 `rl` 与折射 `rr` 通过内部步进得到的吸收 mask 混合，第四通道写入深度。这个 pass 可以独立当作“透明液滴近似渲染”的模板。

Buffer B 是景深/锐化层。`sharpen` 先增强主体边缘，`depthToMask` 把 Buffer A 的深度转成 DOF 半径，`bokeh` 用 80 次 golden angle spiral 采样扩散高光，并用 alpha 记录深度差异造成的散景强度。Image pass 再做镜头语言：`barrelDistortion`、RGB 分离采样形成色差，`filmGrainColor` 加胶片颗粒，letterbox/crop 避免边缘污染。这种分工非常适合教学“主体渲染和镜头后处理不要混在一个函数里”。

它的独特亮点是把近似透明材质做成完整镜头结果，而不是只停留在折射球。学习者可以从它拆出三套可复用模块：metaball 液滴形体、cubemap 环境反射/折射、depth-aware bokeh 后处理。客观边界也要写清：它不是物理正确玻璃，没有焦散、没有严格能量守恒，液滴内部折射是有限步进近似；cubemap 质量和 DOF 采样成本会强烈影响观感。作为“液态玻璃”参考时，它适合提供材质和镜头味道，不适合宣称能真实模拟复杂光学。

### 质量审计记录

审计结论：这是透明液滴/metaball、cubemap 环境折反射、depth-aware bokeh 和电影镜头后处理的多 pass 案例，源码没有明确统一许可证。它应作为“液态玻璃/透明液滴”方向的重要参考。

教学拆解应按 pass 切开：Buffer A 用主球加 12 个小球的 smooth min 生成液滴群，raymarch 后计算法线、反射/折射方向、内部吸收 mask 和 depth；Buffer B 先 sharpen，再用 depthToMask 和 golden angle bokeh 做景深；Image pass 做 barrel distortion、RGB 色差、film grain、letterbox、gamma 和暗角。

质量边界：光学是 cubemap 环境近似，没有真实多次折射、焦散或能量守恒；DOF 80 次采样成本较高，环境 cubemap 决定观感。手册中应拆出 metaball 液滴、环境折反射、depth bokeh 三个可复用模块。
