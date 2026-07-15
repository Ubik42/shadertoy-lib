# Alien corridor

```yaml
id: 4slyRs
name: Alien corridor
author: zguerrero
source_url: https://www.shadertoy.com/view/4slyRs
local_folder: assets/love-top-1000/000201-4slyRs-Alien_corridor
render_sample: artifacts/render-samples/4slyRs-Alien_corridor.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

## 视觉理解

截图是色彩强烈的异星有机走廊。红色柱状/肉质结构从上下或两侧伸出，背景有蓝绿雾和强 bloom，通道向前延伸。表面有噪声 bump，像湿润的生物洞穴或外星飞船内部。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f走廊距离(世界点, 时间, 噪声纹理):
    分段点 = 世界点
    分段点.x += 0.15 * f正弦(3*分段点.z + 5*分段点.y)
    [1] 分段点.xy = f旋转(f向下取整(2*分段点.z) * 7) * 分段点.xy
    连续点 = 世界点
    连续点.xy = f旋转(2*连续点.z) * 连续点.xy
    墙面高度 = -0.025 * 3 * f采样噪声纹理(连续点.xz)
    重复点 = f模运算(分段点 + (0.01*时间+sin(0.5*连续点.z),0,0), (0.75,1,0.5)) - (0.375,0.5,0.25)
    [2] 肋柱距离 = f缩放球距离((重复点.x, 连续点.y+0.25, 重复点.z), 动态缩放)
    墙面距离 = 0.3 - f绝对值(连续点.y) + 墙面高度
    [3] 返回 f平滑最小值(墙面距离, 肋柱距离, 0.25)

函数 fBufferA(像素, 分辨率, 时间, 噪声纹理):
    射线起点 = (0,0,-0.1*时间)
    射线方向 = f相机射线(像素, 焦距2)
    射线方向.xy = f旋转(0.1*时间) * 射线方向.xy
    行进距离 = 0; 位置 = 射线起点
    [4] 最多循环 50 次:
        场值 = f走廊距离(位置)
        行进距离 += 场值; 位置 += 场值 * 射线方向
        如果 场值 < 0.002 或 行进距离 > 30: 结束循环
    [5] 几何法线 = f六次走廊距离中心差分(位置)
    纹理法线 = f三次bump函数六次纹理采样扰动(位置, 几何法线)
    材质遮罩 = f由墙面高度关系计算红色肋柱权重(位置)
    基色 = f混合蓝绿墙面与红色肋柱(材质遮罩)
    [6] 颜色 = f环境光边缘光相机近光和高光(基色, 纹理法线)
    颜色 = f按行进距离和命中高度混入蓝雾(颜色)
    输出 (颜色, 边缘光)

函数 f方框模糊(输入Buffer, 像素, 采样间距):
    [7] 对 x=-2..2, y=-2..2: 累加 f读取输入Buffer(像素 + 采样间距*(x,y))
    返回 累加值 / 25

BufferB = f方框模糊(BufferA, 采样间距2)
BufferC = f方框模糊(BufferB, 采样间距4)
BufferD = f方框模糊(BufferC, 采样间距8)

函数 fImage(像素, BufferA, BufferD):
    原图 = f读取BufferA(像素)
    大范围模糊 = f读取BufferD(像素)
    暗角距离 = 1.5 * f长度(像素UV - 0.5)
    [8] 返回 f混合(原图, 大范围模糊², 暗角距离) + 0.5 * 大范围模糊²
```

### 逻辑梳理

1. Buffer A 只读取 `iChannel0` 的 repeat/linear 噪声纹理；它同时用于走廊 heightmap 和命中后的双层 bump，时间令各采样坐标缓慢漂移。
2. 几何使用两套坐标：连续旋转点定义上下墙和高度纹理，带 x 扰动及按 z 分段旋转的点定义重复肋柱；二者用半径 0.25 的 `smin` 融成有机连接。
3. 相机沿负 z 缓慢移动，目标始终在正 z 一单位处，屏幕射线还整体按时间旋转；场景坐标并没有用同一个路径函数跟随相机。
4. 主追踪最多 50 步，以 `d<0.002` 或累计距离 `>30` 结束；函数只返回累计距离，没有命中布尔值，预算耗尽或超距后仍继续计算材质与光照。
5. 命中点先由 6 次场查询求几何法线，再由两组滚动纹理组成的 bump 函数扰动；墙/柱遮罩并非场函数携带的 ID，而是在命中点按高度关系重新估算。
6. Buffer A 组合蓝绿墙面、红色肋柱、rim、近相机点光、高光、距离雾和高度雾，alpha 保存 rim 值但后续与 RGB 一起被模糊和平方。
7. B、C、D 各执行一次 5×5 方框模糊，采样间距依次为 2、4、8 像素；链路是 A→B→C→D，没有任何上一帧反馈。
8. Image 的 `iChannel1` 是原始 Buffer A，`iChannel0` 是 Buffer D；中心主要保留原图并叠 bloom，边缘随暗角距离更多换成平方后的大模糊图。

### 关键算法

**1. 连续扭转与分段扭转分工。** `pos.xy*=rot(pos.z*2)` 为墙面建立连续螺旋；`p2.xy*=rot(floor(p2.z*2)*7)` 则每半个 z 单位骤变一次肋柱方向，前面还叠加 `sin(3z+5y)` 的 x 摆动。输入同一世界点，输出两套局部坐标。删掉分段旋转，墙仍扭曲，肋柱会变成更规则的重复列。

**2. 动态重复椭球肋柱。** `mod(...,vec3(.75,1,.5))` 建立三轴单元，实际球距离使用重复 x/z 与未重复的 `pos.y+.25`；x/z 缩放随 `sin(p2.y*20*sin(p2.z)+5t+z)` 变化，y 缩放在 0..1 间变化。`sphere` 直接计算 `length(p*scale)-radius`，缩放没有距离补偿，所以是艺术距离估计，y 缩放接近 0 时会把肋柱拉长。

**3. 正号走廊场与平滑最小值。** `corridor=.3-abs(y)+h` 在通道内部为正、墙面为零、墙外为负；它与常规“物体外正”的封闭 SDF 语义不同，但相机从内部以正值向边界前进。`smin(corridor,columns,.25)` 把柱体近场拉向墙面，形成肉质连接；把 `smin` 换成硬 `min` 后布局不变，连接处会出现清楚锐缝。

**4. 追踪停止与越界行为。** 每轮先把 `dist` 同时加入 `totalDist` 和位置，再检查 `dist<.002 || totalDist>30`；因此命中步也已推进一次，负场值会后退后立即结束。最多 50 次，无二分精化，也不区分命中、超距和预算耗尽。超距像素通常被雾遮住，但法线仍在远端位置计算。

**5. Buffer A 的纹理采样成本。** 主 march 每次 `distfunc` 采 heightmap 一次，最多 50 次；法线 6 次场查询再采 6 次，单独 heightmap 1 次；`doBumpMap` 三次调用 `bumpmap`，每次读取两层纹理，共 6 次。最坏合计 63 次纹理采样，且 bump 的第二层 UV 缩放使用 `bumpMapParams2.x`，恰好也为 2，代码并未使用其 `.y=3`。

**6. 材质与雾是观感主体。** `m=smoothstep(-.15,.2,.3-abs(uv.y)+h*(-.05)+sin(t)*.05)` 在命中点重建肋柱权重；rim 使用 `1-dot(view,bumpNormal)`，近相机前方一单位的光提供衰减漫反射和 20 次幂高光，`clamp(dist*.2-.1+pos.y,0,1)` 同时形成距离/高度蓝雾。几何白模保留通道结构，但湿润生物感会显著减弱。

**7. 三段 25 tap 模糊是同分辨率卷积链。** 每个 Pass 都在全分辨率读取前一级 25 次，间距 2、4、8 是采样步幅而非 kernel 半径参数；串联后的有效模糊范围远大于单次 8 像素。三个 Pass 共 75 次纹理读取，没有降采样或 separable 优化。

**8. 平方 bloom 与径向替换。** Image 对 A、D 各采一次，使用 `D*D` 强化亮区并压低暗区，再按 `length(uv-.5)*1.5` 从 A 外插/混合到 D²，最后额外加 `0.5*D²`。这不是标准加性 bloom 加独立暗角；在画面角落混合量可超过 1，颜色和 alpha 都可能被外推。

### 难点效果怎样形成

有机走廊由四层协作：连续扭转保证通道有纵深流向，分段旋转和动态椭球让肋柱不机械对齐，纹理 height/bump 把低模表面打碎，红绿互补色、rim 与蓝雾再把形体解释成湿润组织。最后的三级模糊没有创造几何，只把已有高亮扩成大范围色雾并弱化硬边。

删层验证：关闭 heightmap 后上下墙仍在、肋柱也继续融合，但墙面轮廓会更平直；关闭 bump 只影响局部高光和湿润颗粒，不改变 raymarch 命中；把三级链替换为直接读取 Buffer A，完整几何和光照仍可读，但强蓝红辉光与边缘朦胧消失；保留模糊而把 Image 中 `texBlurred*texBlurred` 换成线性模糊，光晕范围不变，亮区选择性会降低、整幅图更像普通失焦。

## 其他信息

### 可复用技巧

- 有机走廊可由“上下平面距离 + 重复椭球柱体 + 平滑并集”快速搭建。
- 将相机附近光源和 rim light 结合，能让窄走廊的表面轮廓更清晰。
- 三段模糊链再平方叠加，是简单但有效的 bloom 做法。

### 局限

- 贴图噪声对表面质感贡献较大，脱离通道资源后需要替换。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 教学拆解建议

- 标签建议：多 pass、异星走廊、有机 SDF、噪声 bump、rim light、bloom blur chain、vignette。
- 教学中应把 Buffer A 的几何/材质和 B/C/D/Image 的后期流程分开。
- 可与 Biomine、Cloudy Shapes、后处理 bloom 章节互相索引。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

学习要点：
- Buffer A 的几何核心很直接：上下平面距离形成走廊，重复椭球柱体形成有机肋骨，`smin` 把两者融合成湿润外星内部。
- z 方向扭曲、分段旋转和纹理 heightmap 共同打破直管感，让走廊在空间和表面上都更像生物洞穴。
- 噪声 bump、材质 mask、近相机光、rim light、specular、雾和高度雾一起塑造红绿湿润表面；它不是单靠 SDF 几何成立。
- Buffer B/C/D 是半径递增 blur 链，Image pass 再用模糊图平方叠加 bloom，构成清楚的多 pass 后期模板。
- 教学上应把主渲染和后期分开：先理解走廊 SDF 与材质，再看 blur/bloom 如何强化强色彩氛围。

练习方向：
- 第一阶段做基础走廊 SDF。用 `planesDistance - abs(pos.y)` 控制上下平面通道厚度，再在重复空间加入椭球柱体，用 `smin` 调整柱体与墙面的有机融合半径。先输出白模距离和材质 mask。
- 第二阶段加入空间扭曲。按 z 做连续扭曲，再加入分段旋转或分段相位偏移，截图比较直管、平滑扭曲和分段打乱三种空间读感。走廊不应只是直管贴纹理。
- 第三阶段接表面 height/bump。用噪声纹理或程序噪声做 heightmap 改变墙体边界，再用 bumpmap 扰动法线；输出红色柱体 mask、蓝绿色墙体 mask、高度图和扰动法线。
- 第四阶段拆主 pass 光照。逐项打开近相机光、rim light、specular、高度雾和距离雾，确认湿润生物感来自材质/光照组合，而不是单纯几何复杂。
- 第五阶段整理颜色语义。分别调红色肋骨、蓝绿色墙面、暗部雾和高光颜色，观察外星内部空间的情绪如何由互补色、湿润高光和局部发光组成。
- 第六阶段搭 blur/bloom 链。建立三段递增 blur pass，把原图、低半径模糊、高半径模糊、平方 bloom 和 vignette 分层显示。后期链要和主渲染分开调。
- 第七阶段做依赖对照。替换噪声纹理、关闭 heightmap、关闭 bump、关闭 bloom，记录哪一层最影响有机表面。它的表面强依赖噪声纹理，不是纯函数无贴图洞穴。
- 第八阶段写模板边界。整理成“主 SDF + 纹理 height/bump + 光照雾 + 多 pass bloom”的异星走廊模板，和无贴图有机洞穴、真实生物内部建模分开。
- 增加 organic-corridor SDF inspector。显示上下平面通道、重复椭球柱体、z 扭曲、分段旋转、`smin` 融合半径和材质 mask。
- 做 texture-driven surface 面板。分别展示 heightmap、bumpmap、红色肋骨 mask、蓝绿墙体 mask、扰动法线和噪声纹理替换效果。
- 建 lighting/fog 分层。单独开关近相机光、rim light、specular、高度雾、距离雾、色彩语义和最终湿润有机表面。
- 做 blur-chain 后期图。显示 Buffer A 原图、B/C/D 三个递增半径 blur、平方 bloom、vignette 合成和关闭 bloom 的对照。
- 前端展示建议：提供 SDF corridor/column layer viewer、height-bump texture inspector、lighting/fog toggles、multi-pass blur-chain graph、texture-dependency compare 和“有机走廊多 pass 模板非无贴图真实洞穴生成”提示。

### 二次复查记录

这条应放在“多 pass 后期 / 有机走廊 SDF”的案例里。Buffer A 的场景距离函数很直接：上下走廊来自 `planesDistance - abs(pos.y)`，生物柱来自重复空间中的缩放球体，二者通过 `smin(corridor, columns, 0.25)` 融合。坐标先按 z 扭曲/旋转，再按分段旋转 `floor(p2.z*2.0)*twist.y` 打乱柱子方向，走廊因此有扭转的异星内部感。

材质主要靠噪声资源塑造。`heightmap` 改变走廊边界，`bumpmap` 通过两组不同速度/尺度纹理叠加后进入 `doBumpMap`，最后用 mask `m` 在蓝绿色地面和红色柱体之间混合。光照不是复杂 PBR，而是近相机光、rim、specular、雾和高度雾的组合，目标是把湿润轮廓和强色彩推出来。

后期链值得单独讲。Buffer B/C/D 分别用 5x5 kernel 做 2、4、8 像素半径 blur，Image pass 再把原图和模糊图按 vignette 混合，并额外叠加 `texBlurred*texBlurred*0.5` 做 bloom。它是一个清楚的“主渲染 + 递增 blur + bloom 合成”的 Shadertoy 多 pass 模板。

### 质量审计记录

审计结论：这篇应归入 organic corridor SDF / texture-driven bump material / multi-pass bloom blur chain。它的主价值是把简单走廊几何、重复柱体和递增 blur 后期组合成强色彩异星空间。

教学手册中建议按 pass 组织：Buffer A 的 `distfunc` 先按 z 扭曲/旋转空间，走廊由 `planesDistance - abs(pos.y)` 加 heightmap 形成上下边界，柱体由重复空间中的缩放球体生成，再用 `smin(corridor, columns, 0.25)` 平滑融合；材质读取噪声纹理做 `heightmap` 和 `bumpmap`，用 mask `m` 在蓝绿地面与红色柱体间混合，并叠加 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是半径递增的 blur，Image pass 把原图与模糊图按 vignette 混合，并用 `texBlurred*texBlurred` 增强 bloom。

质量边界：源码未见明确许可证，且表面质感强依赖噪声纹理。它不是复杂场景布局或真实洞穴生成，而是“主 SDF + 纹理 bump + bloom 后期”的多 pass 模板；学习书中应把它和 Biomine 的无贴图函数材质区分。
