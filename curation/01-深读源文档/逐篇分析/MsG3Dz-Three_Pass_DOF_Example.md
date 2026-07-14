# Three Pass DOF Example

```yaml
id: MsG3Dz
name: Three Pass DOF Example
author: mu6k
source_url: https://www.shadertoy.com/view/MsG3Dz
local_folder: assets/love-top-1000/000159-MsG3Dz-Three_Pass_DOF_Example
render_sample: artifacts/render-samples/MsG3Dz-Three_Pass_DOF_Example.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。

## 视觉理解

截图是暗色空间里的大量镜面球体，焦点附近清晰，前后景出现明显散焦光斑。整体像一个用于展示多 pass 景深 blur 的反射球测试场。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::CoC载荷驱动的屏幕空间景深
函数 f场景距离(世界点):
    重复物体 = f周期复制球体或盒体(世界点.xz, 周期4, 半径1)
    地面 = 世界点.y + 1
    返回 f最小值(重复物体, 地面)

函数 f固定步数追踪(起点, 方向, 步数):
    点 = 起点 + 0.1 * 方向
    [1] 对 序号 从 0 到 步数-1: 点 += f场景距离(点) * 方向
    返回 点

函数 f缓冲区A(输出载荷, 像素坐标):
    相机位置, 射线方向 = f鼠标旋转相机(像素坐标, 输出分辨率, 鼠标)
    [2] 主命中点 = f固定步数追踪(相机位置, 射线方向, 80)
    主法线 = f三次单边距离采样法线(主命中点)
    [3] 线性场景色 = f累加最多三条反射射线(主命中点, 射线方向, 主法线, 步数=(20,10,5))
    [4] 离焦半径 = f最小值(1, f绝对值(f距离(主命中点,相机位置)-7.5) * 0.0925)
    输出载荷 = (线性场景色, 离焦半径)

函数 f方向景深(输入载荷, 像素坐标, 方向):
    纹理坐标 = 像素坐标 / 输出分辨率
    中心半径 = f采样(输入载荷, 纹理坐标).a
    累计颜色 = 0; 累计权重 = 0
    [5] 对 序号 从 0 到 20:
        核坐标 = (序号 - 10) / 10
        邻居 = f采样(输入载荷, 纹理坐标 + 方向 * 核坐标 * 中心半径)
        权重 = (1 - 核坐标^4) * f较小半径抑制(中心半径, 邻居.a, 阈值0.5)
        累计颜色 += 邻居.rgb * 权重; 累计权重 += 权重
    返回 (累计颜色 / 累计权重, 中心半径)

函数 f缓冲区B(像素): 返回 f方向景深(当前帧缓冲区A, 像素, (0.02,0.02))
函数 f缓冲区C(像素): 返回 f方向景深(当前帧缓冲区B, 像素, (0.02,-0.02))
函数 f缓冲区D(像素): 返回 f方向景深(当前帧缓冲区C, 像素, (0,0.04))

函数 f图像输出(输出颜色, 像素坐标):
    [6] 色差颜色 = f五次缩放坐标分通道采样(当前帧缓冲区D, 像素坐标)
    [7] 映射颜色 = (1.7,1.8,1.9) * 色差颜色 / (1 + 色差颜色)
    输出颜色 = (f幂(映射颜色, 1/1.8), 1)
```

### 逻辑梳理

1. 当前帧先执行 Buffer A：在中心化、以屏幕高度归一的相机坐标中建立射线，鼠标同时旋转射线和世界相机位置；世界场由周期球阵列与地面并集组成。
2. 主射线固定推进 80 轮，命中后最多再发出三条镜面反射射线，固定推进 20、10、5 轮；RGB 保存场景线性颜色，alpha 改作离焦半径而非透明度。
3. Buffer B 从当前帧 A 读取 RGBA，沿 `(0.02,0.02)` 做 21 tap 可变半径一维滤波，并原样传递中心 alpha。
4. Buffer C 立即读取当前帧 B，沿 `(0.02,-0.02)` 重复同一核；Buffer D 再读当前帧 C，沿 `(0,0.04)` 滤波。三个 Buffer 都是同分辨率归一 UV，没有上一帧反馈。
5. 每级模糊都用当前像素 alpha 缩放采样跨度，并根据邻居 alpha 抑制更小离焦半径的样本，减少清晰表面向大散焦区域泄漏。
6. Image 从当前帧 D 在五个轻微缩放的中心坐标上分取 RGB，制造径向色差；随后执行有理式 tone mapping 和 `1/1.8` 显示幂，输出 alpha 固定为 1。
7. 完整链每个最终像素最多对应 Buffer A 的 158 次场查询，以及 B/C/D 各 22 次、Image 5 次纹理调用，共 71 次中间纹理读取；它是后处理散焦近似，不是光圈上的真实多射线积分。

### 关键算法

**1. 无提前退出的固定轮数距离推进。** `RM` 宏先沿方向偏移 `0.1`，然后严格执行给定轮数，每轮 `p += df2(p)*d`；它没有 `abs(distance)<epsilon`、最大射程或负距离保护。主路径和三次反射的名义推进预算固定为 `80+20+10+5=115` 次 `df2`，但后三段只在前一段通过 `df2(p)<0.1` 时发生。未命中也会在固定终点继续估法线、着色并生成离焦半径，因此远景 alpha 不是可靠几何深度。

**2. 主命中及法线的实际查询成本。** 主推进后，`NF` 以三个单边偏移点各查一次 `df2`，没有减去中心距离；只有终点非常靠近零等值面时，归一化后的三个原始距离才近似梯度方向。默认最深路径中，主段的推进/法线/着色/命中判断为 `80+3+7+1=91` 次场查询，第二段为 31 次，第三段 21 次，第四段 15 次，总上界 158 次。每次 `df2` 又同时计算周期物体和地面。`uv`、`ar`、`df2obj` 中的 `op/p2` 是未使用变量。

**3. 逐级衰减的反射与经验局部着色。** 每次命中用反射方向继续追踪，并把后续颜色乘 `fres=1-0.9(d·n)` 的连乘系数加回；这不是能量守恒的 Fresnel。一次 `shading` 最坏执行 7 次 `df2`：1 次表面判断、3 次反法线环境遮蔽探针、3 次灯向阴影探针，再组合漫反射、极窄高光、背景和距离雾。反射层数增加亮部和重复球之间的互映，固定步数逐级缩减则控制成本。

**4. alpha 中的对称离焦半径。** 本例接入[CoC 载荷驱动的屏幕空间景深](../公共逻辑/CoC载荷驱动的屏幕空间景深.md)，但不保存线性深度，而由场景 Pass 直接把对称离焦半径写入 alpha。Buffer A 写入

\[
c=\min(1,\;|\lVert p-ro\rVert-7.5|\times0.0925).
\]

`p` 是主追踪终点，`ro` 是相机位置，7.5 是焦距，0.0925 把距离误差映射为 UV 核尺度。绝对值抹掉焦平面前后符号，所以前景和背景只有“离焦多少”，没有近远类别；alpha 被完全占用，不能同时表达物体覆盖率或透明度。

**5. 三条一维核卷积出的近六边形散焦。** 每个 Pass 先额外读取 1 次中心 alpha，再在 `fi=-1..1` 的 21 个位置读取 RGBA，故源级预算是 22 次；端点 `1-fi^4=0` 仍发生两次无贡献读取。若中心半径 `dist>=neighbor.a`，权重再乘 `max(0,1-(dist-neighbor.a)/0.5)`，使大散焦像素拒绝明显更清晰的邻居。输出 alpha 始终复制中心半径，因此三 Pass 后 CoC 场不扩散。B/C 的最大单轴 UV 位移是 0.02，D 是 0.04，换成像素后的核半径会随输出分辨率增长。三个线段核的卷积支撑域近似六边形，但不是圆盘 bokeh，也没有硬件双线性成对合并；每次 `texture` 只由线性采样器隐式混合邻近纹素。

**6. 五次读取构造轻微径向色差。** Image 在中心化且按屏幕高度归一的坐标上使用尺度 `1,.995,.990,.985,.980`，R、G、B 各从不同半径组合；启用分支固定 5 次纹理读取，各通道总系数约为 `0.99`。它改变彩边和轻微锐度，不改变 CoC 或景深核。Image 中 `uv`，以及 B/C/D 中计算的 `uvs` 均未使用。

**7. 后置有理映射与显示幂。** `k*color/(1+color)` 分通道压缩高值，`k=(1.7,1.8,1.9)` 同时引入冷暖增益，再取 `1/1.8` 次幂。场景和三个模糊 Pass 没有中途 gamma 编码，算法意图是在同一线性 RGB 数值域内卷积；但元数据把中间 Buffer 标为 `internal:byte`、`srgb:false`，宿主若严格使用 8 位归一化格式，高亮会在 tone mapping 前量化或截断，这是移植时必须明确的格式边界。

### 难点效果怎样形成

景深观感来自“场景颜色/CoC 打包 + 三个方向的空间可变线核 + alpha 邻域保护 + 最终色差与映射”。真正决定清晰范围的是 Buffer A 的 alpha，真正把亮点展开成多边形光斑的是 B/C/D 三次卷积；反射球的高亮只是给散焦核提供易观察的能量，不是景深算法本身。

删掉 Buffer C 和 D、让 Image 直接读取 Buffer B，焦平面和 alpha 仍正确，但光斑只沿单个对角方向拉成长条；把 `dist` 固定为 0，反射场景、色差和 tone mapping 都保留，所有景深模糊消失；移除邻居 alpha 的权重抑制后，核形状仍在，但清晰轮廓附近会更容易被另一深度层的颜色污染。把这三次滤波称为真实 bokeh 会越界，因为源码既没有光圈采样，也没有前后景正确遮挡与符号化 CoC。

## 其他信息

### 可复用技巧

- 把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。
- 三个不同方向的一维 blur 可以近似圆形/多边形散焦核。
- blur 时比较邻居 alpha，能减少前景边缘被背景散焦污染。
- 反射步数逐级降低，是实时多反射 raymarch 的常见折中。

### 局限

- 景深是后处理近似，不是真实透镜积分。
- 多 pass blur 成本较高，分辨率越高越明显。
- alpha 同时承担 blur 半径，若后续需要透明度要另存通道。

### 教学拆解建议

- 标签建议：depth of field、multi-pass blur、defocus alpha、chromatic aberration、raymarch reflection、CC BY-NC-SA。
- 手册中建议画出 Buffer A/B/C/D/Image 的数据流，标明 alpha 含义。
- 可补充透明度通道冲突风险：alpha 被占用后不适合同时表达物体透明。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。

学习要点：
- 把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。
- 三个不同方向的一维 blur 可以近似圆形/多边形散焦核。
- blur 时比较邻居 alpha，能减少前景边缘被背景散焦污染。
- 反射步数逐级降低，是实时多反射 raymarch 的常见折中。

练习方向：
- 第一阶段只做 Buffer A 场景 pass。渲染反射球/盒的颜色，同时把 `abs(distance-focus)*scale` 得到的 defocus 半径写入 alpha；单独显示 RGB、alpha、depth/focus error 三张调试图，确认 alpha 不再代表透明度，而是后续 blur 的控制通道。
- 第二阶段分别查看 Buffer B/C/D。三个 pass 使用 `(0.02,0.02)`、`(0.02,-0.02)`、`(0,0.04)` 三个方向做 21 tap blur；每个 pass 都保存中间结果，观察一维方向 blur 如何逐步近似更大的散焦核。
- 第三阶段比较采样权重策略。在 blur pass 中分别测试“不看 alpha 的普通 blur”“直接使用当前 alpha 半径”“比较邻居 alpha 做前景保护”三种模式，重点观察前景边缘是否被背景大散焦半径污染。
- 第四阶段调核心参数。修改 `FOCUS_DISTANCE`、`DEFOCUS_PER_UNIT`、`BLUR_LIMIT` 和权重曲线，记录焦平面位置、散焦范围、大光斑尺寸、前景保护和背景糊化之间的关系。
- 第五阶段检查通道约束。尝试在场景里加入半透明物体，观察 alpha 被 defocus 占用后会产生什么冲突；把通道约定写进笔记，理解多 pass 后处理常需要明确 G-buffer 语义。
- 最后进入 Image pass，分别打开 chromatic aberration、tone mapping、gamma 和轻微包装效果，确认这些只是成片修饰，不是景深核心。本文应归入实用后处理 DOF 近似，而不是真实光圈积分。
- 增加多 pass 数据流图。Buffer A 的 RGB/defocus alpha、Buffer B/C/D 三方向 blur、Image 色差/tonemap/gamma 按箭头显示，明确每层输入输出。
- 做 alpha 半径调试面板。显示焦点距离、focus error、DEFOCUS_PER_UNIT、BLUR_LIMIT、alpha 半径和透明度通道占用冲突。
- 建 blur kernel inspector。21 tap 采样位置、当前方向、`1-x^4` 权重、alpha 控制偏移、邻居 alpha 前景保护和本 pass 输出逐项显示。
- 做三方向核形状对照。只开 B、B+C、B+C+D、真实圆盘散焦参考四版比较散焦核近似和边缘污染。
- 前端展示建议：提供 DOF pass graph、defocus-alpha heatmap、blur-tap visualizer、foreground-protection toggle、chromatic/tone controls 和“后处理 DOF 非真实光圈积分”提示。

### 二次复查记录

这条应放进“后处理景深：场景 pass、defocus alpha 与多方向 blur”章节。Buffer A 先做 raymarch 反射球/盒场景，并把焦点信息写到 alpha：`abs(distance(p,pos)-FOCUS_DISTANCE)*DEFOCUS_PER_UNIT` 经 `BLUR_LIMIT` 截断后成为后续 pass 的散焦半径。

Buffer B/C/D 是三个方向的 blur pass，方向分别是 `(0.02,0.02)`、`(0.02,-0.02)`、`(0,0.04)`。每个 pass 采样 21 tap，偏移量由 alpha 控制，权重近似 `1-x^4`。采样时比较邻居 alpha，避免前景清晰区域被背景大模糊半径过度污染，这一点比普通均匀 blur 更值得讲。

Image pass 只做最后包装：三次轻微缩放 UV 得到色差，随后 tone mapping 和 `DISPLAY_GAMMA`。手册中应明确这是实用后处理 DOF 近似，不是真实光圈积分；但“把 defocus 存 alpha，再多 pass 近似散焦核”的架构非常适合学习。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的多 pass 景深后处理教程。它的核心是 Buffer A 输出颜色和 defocus alpha，后续三个 blur pass 用 alpha 控制散焦半径，Image pass 做色差和 tonemap。

教学拆解应画出完整数据流：Buffer A raymarch 反射球/盒并把 `abs(distance-focus)*scale` 写入 alpha；Buffer B/C/D 以三个方向采样 21 tap，权重近似 `1-x^4`，并比较邻居 alpha 以减少前景边缘污染；Image 通过多次 UV 缩放做 chromatic aberration，再做 tone mapping 和 gamma。

质量边界：这是后处理 DOF 近似，不是真实光圈积分；alpha 被占用后不能同时表达普通透明度。手册中应把它放在 postprocess 章节，强调通道约定和多 pass 成本。
