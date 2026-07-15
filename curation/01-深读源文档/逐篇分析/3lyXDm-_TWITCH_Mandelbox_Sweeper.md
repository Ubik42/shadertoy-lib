# [TWITCH] Mandelbox Sweeper

```yaml
id: 3lyXDm
name: "[TWITCH] Mandelbox Sweeper"
author: evvvvil
source_url: https://www.shadertoy.com/view/3lyXDm
local_folder: assets/love-top-1000/000194-3lyXDm-_TWITCH_Mandelbox_Sweeper
render_sample: artifacts/render-samples/3lyXDm-_TWITCH_Mandelbox_Sweeper.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。

## 视觉理解

截图像高速穿过一座黑蓝色金属分形峡谷：前景是长条状结构向远方汇聚，右侧有金橙色发光分形核心，背景带天空和强烈逆光。画面有 live coding/demoscene 的压缩感，结构复杂但方向感很强。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::距离步进中的程序载荷沿程累积

函数 f分形模块(局部点, 材质编号):
    合并蓝色盒壳白色薄壳外框盒和中心球
    返回 (距离, 最近材质编号)

函数 f场景查询(世界点):
    保存原始点并按x和时间扭转yz，再旋转轴向
    计算两个动画参数，并沿变换后的x轴做10单位重复
    分形状态 = (0.4 * 局部点, 0.4)
    [1] 固定循环 4 次:
        执行绝对值折叠盒折叠与球反演缩放
    用分形状态生成主盒壳与侧面橙色分形并保留材质编号
    合并扫光盒地形与粒子距离
    [2] 扫光辉光 += f扫光盒距离倒数平方()
    粒子辉光 += f粒子距离倒数平方()
    返回 (最近距离, 材质编号)

函数 f追踪射线(射线):
    行进记录 = (0.1, 0.1)
    [3] 最多循环 128 次:
        当前记录 = f场景查询(射线.起点 + 行进记录.距离 * 射线.方向)
        如果 当前记录.距离 < 0.0001 或 行进记录.距离 > 40: 结束循环
        行进记录.距离 += 当前记录.距离
        行进记录.材质编号 = 当前记录.材质编号
    如果 行进记录.距离 > 40: 行进记录.材质编号 = 0
    返回 行进记录

函数 f渲染像素(像素坐标, 时间):
    构造周期时间与二态切换的相机，始终朝向原点
    命中记录 = f追踪射线(相机射线)
    如果 命中记录.材质编号 > 0:
        命中点 = f按距离构点(相机射线, 命中记录.距离)
        [4] 用4次场景查询估算法线
        用2次场景查询估计AO，用1次场景查询估计光向阴影
        按材质编号选择黑蓝白橙材质并计算漫反射高光Fresnel与雾
    [5] 将粒子辉光和扫光辉光加入表面或背景，再做0.65次幂显示变换
    返回 输出
```

### 逻辑梳理

1. 单 Image Pass，没有通道或外部资源。`tt=mod(iTime,62.8318)` 让相机、扭转、重复和扫光按约 20π 秒循环。
2. 相机在 `ceil(sin(.5*tt))` 的 0/1 状态间切换两套起点，始终看原点；背景先给出蓝色渐变和 vignette。
3. `mp()` 将轴向旋转后沿 `x` 重复，局部 `vec4 np` 固定做 4 次 Mandelbox-like 折叠与反演缩放，再两次调用 `fb()` 生成不同尺度和材质的盒壳/球结构。
4. 同一个 `mp()` 还合并扫光盒、扭曲地形和程序粒子，并无条件写全局 `g2/g`。局部 `np` 遮蔽了同名全局 `vec3 np`，后者从未参与输出。
5. `tr()` 最多 128 次，以 `.0001` 命中、40 超距或预算耗尽停止；命中判断发生在材质写回之前，所以返回材质实际来自上一步，首步命中则保留初值 0.1。
6. 被视为命中后，法线 4 次、AO 2 次、光向阴影 1 次额外调用 `mp()`；所有这些查询继续增加 `g/g2`，最终与表面或背景共同输出。

### 关键算法

**1. 四轮 fold-inversion 构造 Mandelbox-like 局部空间。** 每轮先 `abs(np)-offset`，再以 `2*clamp(np,box)-np` 做盒折叠，最后乘 `1.3/clamp(dot(np.xyz,np.xyz),.1,.92)` 完成受限反演缩放；`.w` 同步跟踪总缩放，随后用它恢复距离尺度。这里只固定 4 轮，没有逃逸判断，属于风格化距离估计而非完整 Mandelbox 轨道测试。

**2. 场景查询携带两个全局辉光载荷。** 每次 `mp()` 对扫光盒执行一次 `g2+=0.1/(0.1*h.x^2*(1000-998b))`，对粒子场执行一次 `g+=0.1/(0.1*h.x^2*4000)`。它对应[距离步进中的程序载荷沿程累积](../公共逻辑/距离步进中的程序载荷沿程累积.md)，但法线、AO、阴影查询也同样累加，且载荷不按步长归一；距离调用次数直接改变曝光。

**3. 主追踪的材质记录滞后于命中。** `tr()` 在检查 `h.x<.0001` 后才执行 `t.y=h.y`，所以真正命中表面的材质从未写入返回值；通常得到前一采样点的最近材质，首步命中则是初始化的 0.1。超距显式清零，128 步耗尽但未超距仍可能保留材质并进入着色。负距离也没有最小步长保护。

**4. 次级查询同时决定法线光照和辉光成本。** 四面体法线调用 4 次 `mp()`，`a(.1)*a(.2)` 再调用 2 次，`s(2)` 调用 1 次。极限单像素为 135 次 `mp()`、270 次 `fb()`，并各做 135 次 `g/g2` 加法。每次 `mp()` 还改写全局 `bp/b/bb`；多个函数实参求值顺序未规定，最终扫光色使用的 `bp.y` 可能来自不同次级查询。

**5. 材质和双辉光建立冷暖焦点。** 材质小于 5 变黑，大于 5 变白，大于 6 再转橙红；表面用漫反射、两尺度 AO、光向遮挡、高光、Fresnel 和三次方距离雾。删除 `g` 只去掉粒子闪光，删除 `g2` 只去掉橙色扫光，Mandelbox 盒壳、地形和常规表面照明仍保留。

### 难点效果怎样形成

- **宏观通廊层**：时间扭转、轴交换和 10 单位重复把局部分形排成长通道，相机二态切换提供不同穿行构图。
- **多尺度分形层**：同一 4 轮轨道先生成主盒壳，再缩放旋转生成侧面橙色结构，材质 ID 让它们共享距离查询仍能分色。
- **发光焦点层**：粒子场提供遍布空间的冷亮点，扫光盒的分母随 `b` 剧烈变化，形成强金色焦点。
- **删层验证**：同时删除最终 `g*.2` 与 `g2*...` 后，黑蓝/白/橙分形表面、雾和高光仍可辨认，但截图中的金色核心与空间粒子闪烁会消失，画面退化为较干净的分形走廊。

## 其他信息

### 可复用技巧

- Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间。
- 短函数 live coding 风格能快速探索视觉，但后续整理要重命名。
- 逆光和高亮核心可以给复杂分形场景建立视觉焦点。
- 黑蓝冷色几何配金色发光，是分形飞行类效果的稳定配色。

### 局限

- 代码压缩明显，可读性低于教学型 shader。
- 视觉高度依赖镜头和曝光，静态截图只能覆盖一个片段。
- 语义类别混合了地形、分形、粒子和能量，不适合单标签归类。

### 原代码阅读

代码行数不多但高度压缩，函数名如 `mp`、`tr`、`fb`、`bo` 带有 live coding 风格。核心是 Mandelbox/mandelbulb 类分形距离场或密度场，`tr` 负责沿射线推进，`fb` 之类函数叠加发光、雾和后处理。标签中的 particles/beam/glow/starfield 与截图中的金色发光通道相符。

它的重点不是可维护架构，而是现场编码时用短函数快速搭出分形空间、体积发光和镜头速度感。

### 教学拆解建议

- 标签建议：Mandelbox、live coding、分形飞行、glow accumulation、material id、demoscene、压缩代码。
- 教学中应重命名讲解 `mp/tr/fb/bo` 的角色，避免学生直接模仿命名。
- 可与更清晰的 Mandelbox/Julia/fractal corridor 案例形成“效果强但可维护性低”的对照。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：案例样本。

学习说明：

一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。

学习要点：
- Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间，尤其适合高速飞行镜头。
- 短函数 live coding 风格能快速探索视觉，但后续整理要重命名 `mp/tr/fb/bo` 这类压缩函数角色。
- 距离函数内部顺手累积 sweeper glow 和粒子 glow，是 demoscene 常见 trick，但不适合未经整理直接当工程架构。
- 逆光和高亮核心可以给复杂分形场景建立视觉焦点，避免折叠细节铺满画面后失去方向。
- 黑蓝冷色几何配金色发光，是分形飞行类效果的稳定配色。

练习方向：
- 第一阶段翻译短函数角色。把 `bo/mp/tr/fb` 等 live coding 缩写改名成 box primitive、main map、trace、field/material，并画出 `vec2(distance,id)` 中 distance 和 id 的流向。
- 第二阶段实现最小 Mandelbox-like 折叠。按重复空间、`abs` 折叠、box fold、球反演缩放逐步打开，每一步输出距离场切片。
- 第三阶段建立通道空间。加一个沿管廊/峡谷方向推进的相机，把 twist、modulo、地形平面分开开关，观察速度感、方向感和空间重复分别由哪一层提供。
- 第四阶段拆材质 id。把材质 id 压在距离返回值里，区分冷色盒壳、白色高光结构、金色分形核心和地面，先用纯色 id 图检查组合关系。
- 第五阶段加入 glow trick。在距离函数评估时累积 sweeper glow 和粒子 glow，再加 fog、Fresnel、specular 和冷暖调色。
- 第六阶段保留干净版本。保留一版去 glow 的干净距离场，与强发光版本对照，说明 demoscene 强效果和可读工程结构之间的差异。
- 第七阶段做镜头速度测试。比较慢速巡游、高速穿梭、固定观察三种相机，记录 Mandelbox 细节密度和运动速度如何改变画面可读性。
- 第八阶段写学习边界。它是 live-coded Mandelbox corridor 和 glow accumulation 案例，源码许可未明且变量压缩严重，适合拆方法，不适合作为工程代码风格。

- 增加 live-coding 缩写翻译表。把 `bo/mp/tr/fb/g/g2` 等短名映射到 box primitive、main map、trace、field/material、particle glow、sweeper glow，并显示数据流。
- 做 Mandelbox 折叠 stepper。逐步显示 twist、modulo repeat、`abs` fold、box fold、球反演缩放、4 次迭代后的距离切片和局部坐标变化。
- 建材质 ID 与 glow 拆层。分别显示蓝白盒壳、橙色分形核心、水平地形、粒子、sweeper box、`g/g2` 累积和最终 fog/specular/Fresnel 合成。
- 做“干净距离场 vs 强后期”对照。关闭 glow、粒子、fog 和高曝光，只看 geometry，再逐层打开 demoscene 后期，说明强效果和可读架构的差异。
- 前端展示建议：提供 compact-name translation table、Mandelbox-folding stepper、material-id map、glow-accumulation graph、clean-vs-demoscene render compare、unknown-license badge 和“强效果低可读性 live coding 案例”提示。

### 二次复查记录

这条应放在“live coding 分形飞行 / Mandelbox 空间”的案例里。它的价值不是工程整洁，而是展示现场编码如何用少量全局变量、短函数和强后期快速搭出大型空间。`mp` 是主距离函数：先 twist 和 modulo 空间，再对 `np` 做 4 次 Mandelbox-like 折叠、box fold 和球反演式缩放，最后组合蓝/白盒壳、橙色分形、水平地形、粒子和 sweeper glow。

两个全局 glow 累积是视觉焦点：`g2` 来自 sweeper box 的 `1/(h.x^2)` 式贡献，`g` 来自粒子场 `length(cos(...))` 的高亮密度。它们不严格属于表面 shading，而是在 `mp` 评估过程中顺手积累，最后叠到 `fragColor`。这是一种 demoscene/live coding 中常见的“距离函数顺便生成体积光”的写法。

教学中需要把它当作风格化参考，而不是推荐架构。变量名短、注释口语化、材质 ID 压缩在 `vec2(distance, id)` 里，可读性差；但 Mandelbox 折叠、重复空间、glow trick、冷暖焦点构图非常值得总结。

### 质量审计记录

审计结论：这篇应归入 live-coded Mandelbox corridor / demoscene glow accumulation / compact-code case study。它的亮点是高速空间感和强烈发光焦点，不是可维护工程结构。

教学手册中建议先翻译变量角色：`bo` 是 box primitive，`fb` 组合盒壳、球洞和材质 id，`mp` 是主距离函数，`tr` 是 128 步 raymarch。`mp` 先 twist、modulo 空间，再对 `np` 做 4 次 abs 折叠、box fold 和反演缩放，形成 Mandelbox-like 通道；随后把蓝白盒壳、橙色分形、水平地形、粒子和 sweeper box 合并到 `vec2(distance,id)`。`g2 += 0.1/(h.x*h.x*...)` 和 `g += ...` 在距离函数内部顺手累积扫光和粒子 glow，最后和 fog、Fresnel、specular 一起压成 demoscene 画面。

质量边界：源码未见明确许可证，且 live coding 注释和短变量命名不适合作为教学代码风格。学习书中应把它作为“强效果、低可读性”的反例兼案例：总结 Mandelbox、重复空间和 glow trick，但不要推荐直接照抄架构。
