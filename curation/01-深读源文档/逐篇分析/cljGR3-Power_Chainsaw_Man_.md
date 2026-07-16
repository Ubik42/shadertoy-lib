# Power (Chainsaw Man)

```yaml
id: cljGR3
name: Power (Chainsaw Man)
author: panna_pudi
source_url: https://www.shadertoy.com/view/cljGR3
local_folder: assets/love-top-1000/000257-cljGR3-Power_Chainsaw_Man_
render_sample: artifacts/render-samples/cljGR3-Power_Chainsaw_Man_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。

## 视觉理解

截图是一个高完成度的 2D 动漫角色肖像：红色皮肤、浅紫头发、尖牙、绿色背景和滴落的绿色液体都由硬边色块与黑色描边构成。整体不像贴图照片，而是程序化矢量插画，边缘有轻微噪声和帧间抖动。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::屏幕导数阈值抗锯齿

输入
    像素坐标、画面分辨率、时间
    iChannel3 音乐流采样器（已绑定但未读取）
输出
    当前像素的不透明角色插画颜色
核心数据
    uv: 按画面高度归一化的二维构图坐标
    Params: 当前像素共享的时间、周期位移、噪声位移与描边宽度
    final_color: 按画家顺序持续 alpha over 的不透明颜色
    dhead/dmouth/dbody/dbhair: 后续前发裁切复用的二维近似距离
Pass/模块依赖
    Common模块 -> 提供噪声、二维距离、覆盖率和alpha合成函数
    Image Pass -> 只消费Common函数与内建输入；不采样iChannel3，不读取上一帧

f建立角色共享参数(uv, 时间) -> Params:
    [1] 用两次3-octave fBM产生全画面抖动，再组合周期位移、2-octave逐像素位移与fwidth描边
    返回 抖动后的uv与Params

f求复对数流动背景(uv, 时间) -> RGB颜色:
    复对数坐标 = (log(length(uv)), atan(uv.y, uv.x)) 并沿x随时间平移
    [2] 组合5+5+4+5个fBM octave，再查询3乘3 Voronoi
    返回 经多层颜色混合后的背景

f按距离叠加图层(final_color, 距离, 图层颜色, 描边与遮罩) -> 更新后的颜色:
    用fwidth控制距离零线的覆盖率，并生成填充、描边或高光alpha
    返回 图层按alpha over合成到当前不透明底图后的颜色

顶层流程
    uv = f按画面高度归一化并调整构图(像素坐标, 画面分辨率)
    uv, Params = f建立角色共享参数(uv, 时间)
    final_color = f求复对数流动背景(uv, 时间)
    [3] dbhair = f绘制后发并合成(final_color, uv, Params)
    dbody = f绘制身体并合成(final_color, uv, Params)
    [4] 所有填充、描边和高光调用f按距离叠加图层，以fwidth覆盖率更新final_color
    dhead = 1e9; dmouth = 1e9
    如果 uv.y > -0.1:
        [5] dhead = f绘制头部并合成(final_color, uv, Params)
        dmouth = f绘制嘴、牙齿与舌头并合成(final_color, uv, Params)
        final_color = f绘制鼻子与血迹并合成(final_color, uv, Params, dhead, dmouth)
    final_color = f绘制前发并合成(final_color, uv, Params, dhead, dbody, dbhair)
    [6] final_color.rgb = f做底部渐隐、通道幂调色、暗角与高频噪声(final_color.rgb, uv)
    输出颜色 = (final_color.rgb, 1)
```

### 逻辑梳理

一句话心智模型：Common 提供一套二维距离与覆盖率画笔，Image 用固定画家顺序把背景、身体、脸和头发逐层覆盖成一张动态海报。

1. **建立共享构图参数。** 像素按屏高归一化并放大 1.5，两次 3-octave fBM 产生全画面平移，另一次 2-octave fBM 生成逐像素 displacement；这些量与 `fwidth` 汇入 `Params`，供后续所有角色层使用。
2. **生成流动底图。** 抖动后的 `uv` 转到复对数坐标，四组 fBM 共消费 19 个 octave，再接一个 3×3 Voronoi；时间沿对数 x 轴平移，使结果围绕画面中心流动并成为不透明合成底图。
3. **装配后层轮廓。** 后发先写入，身体再消费同一 `uv` 和 `Params`，用 Bezier、线段、三角和胶囊距离组合轮廓、锁骨、手臂、胸部与高光；两者返回的距离继续供前发遮罩使用。
4. **条件绘制脸部。** 仅当 `uv.y>-0.1` 时，头、嘴、鼻和血迹依次覆盖身体；嘴部沿两条二次 Bezier 的局部切线坐标重复牙齿，血迹还增加 4-octave fBM。下半屏保留 `1e9` 距离占位，明确关闭相关前发裁切。
5. **以前发封闭层次。** 前发始终执行，消费头、身体和后发距离决定卷发、阴影与皮肤遮挡；由此完成“后发 -> 身体 -> 脸 -> 前发”的前后关系，无需深度缓冲。
6. **把距离变成覆盖率。** 每个填充、描边和高光都经 `AAstep` 使用 `fwidth` 转成 alpha，再覆盖到从 alpha=1 开始的 `final_color`；这一步让几何距离真正变成可见边缘，也暴露三根分支把平方距离误作 Bezier 参数的源码缺陷。
7. **完成海报调色。** 合成色先在底部渐隐，再经多轮分通道幂、四边暗角和 500 倍频噪声输出；绑定的 `iChannel3` 音乐流始终未采样，整个结果也没有反馈或上一帧依赖。

### 关键算法

**1. 时间抖动与参数总线。** 主函数固定调用两次 fbm(...,3) 生成全局 xy 抖动，再调用 fbm(...,2) 得 p.displacement；p.shift=0.5*cos(time)+0.5 驱动头部轻微位移、嘴唇、牙齿和发梢。p.stroke=fwidth(uv.y)*0.5+displacement*0.05，把像素尺度和噪声厚度合并。输入只有像素、分辨率和时间，输出 Params 被所有角色子过程共享。

**2. 复对数背景的噪声预算。** background 先执行 clog，令半径变 log(r)、角度变 atan，再沿 log 轴滚动；四次 fbm 共 19 次 noise，Voronoi 的 9 个邻居又各调用一次 noise。连同主函数的 8 次 noise 和末尾 1 次，普通像素固定 37 次 noise；上半屏 make_blood 再加 4 次，最多 41 次。每个 noise 读取 4 个 hash21 角点，因此最多约 164 次 hash21，不读取外部纹理。

**3. 二维距离图元与曲线装配。** 这一层对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)：圆、盒、有限线、hook、三角、非均匀胶囊、蛋形和二次 Bezier 先返回距离，再用 min/max/smin/smax 和 intersection 组合。sd_bezier_base 解析三次方程找最近参数；但在 h<0 的三根分支中，源码最后写 t=res（平方距离），而不是获胜的 tt.x/tt.y，sd_bezier_rep 随后会把它当曲线参数。嘴部牙齿重复和部分发丝宽度因此带有实现误差，移植时应先修正并做视觉对照。

**4. 屏幕导数覆盖率和描边。** 本例对应[屏幕导数阈值抗锯齿](../公共逻辑/屏幕导数阈值抗锯齿.md)：AAstep 把 -d 除以 min(0.03,fwidth(d))，再在 -0.5..0.5 平滑。render 用它生成填充 alpha，render_stroked_masked 分别生成黑色外描边、彩色内层和 mask。这里 0.03 是过渡宽度上限而非最小保护；p.stroke 还叠加正值 displacement，所以轮廓厚度会随噪声改变，并非纯一像素线。

**5. 上半屏条件裁剪成本。** uv.y>-0.1 时依次调用 make_head、make_mouth、make_nose、make_blood；下半屏将 dhead/dmouth 保持 1e9，但 make_hair_front 仍始终执行，并用这些大距离使相关裁切失效。该分支省掉最复杂的脸部曲线和 4 octave 血迹噪声，却不改变身体、前后发和背景成本。边界只按像素坐标切换，脸部图形本身位于上方，因此正常构图不会看到断层。

**6. 非物理调色与暗角。** final_color 先钳制，再依次做 1/1.9、smoothstep 和 vec3(1.74,1.71,1.48) 的通道幂，最后乘四边乘积暗角，并加 uv*500 的细噪声。它会改变中间层 alpha 合成后的色彩关系。删掉此段，SDF 轮廓、角色层次和动画均保留，但亮红/紫阴影会变平，边缘失去海报式压暗和颗粒。

### 难点效果怎样形成

- **角色结构层。** 身体、头、耳、嘴和头发不是一张贴图，而是大量局部坐标中的距离图元和 Bezier 裁切。删掉 make_hair_front 后脸、嘴和身体仍完整，但遮脸卷发与前后层次消失；删掉 make_head 只保留嘴鼻并会产生悬浮五官，说明头部填充承担主轮廓。
- **牙齿与表情层。** 上下唇 Bezier 同时提供嘴形距离、切线坐标和沿曲线参数，sd_teeth 再做有限重复和犬齿长度变化。把 teeth_upper/lower 两层替换为纯嘴内色后张嘴轮廓与舌头仍在，但角色最强的尖牙识别点消失。
- **线稿层。** 每个部件通常包含皮肤/头发填充、黑描边、阴影 mask 和窄高光，fwidth 让缩放时边缘相对稳定。把所有 LayerStroked 改为 LayerFlat 后色块和动画不变，但发束、面部和身体边界会相互粘连，失去漫画墨线。
- **动态层。** p.shift 负责周期摆动，时间 fBM 负责镜头抖动，displacement 负责细线起伏，背景在复对数空间慢速流动。把时间固定后仍是一张完整肖像；只将 iChannel3 静音或移除不会产生任何画面变化，因为该 musicstream 是 metadata-only。

## 其他信息

### 可复用技巧

- 用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。
- 复杂角色不一定需要纹理或模型，可由局部坐标、圆/胶囊/Bezier/mask 分层拼出。
- 黑色描边可通过同一距离场的 fill 区和 stroke 区分别着色实现。
- fbm 用在背景和坐标微扰上，能让硬边插画少一点机械感。

### 局限

- 这是对既有动漫角色的 fan art，本地理解可以，公开复用需注意角色 IP。
- 源码标注 CC BY-NC-SA 3.0，不能当作可商用训练素材处理。
- 技法偏 2D 插画构图，不是通用角色动画或骨骼系统。

### 二次复查记录

这篇适合放在“2D SDF 矢量插画 / 角色肖像”的高级案例。它的重点不是还原某个 IP，而是展示 shader 如何像矢量绘图软件一样组织复杂角色：Common pass 先提供圆、盒、线段、Bezier、胶囊、hook、alpha blend、描边渲染等工具，Image pass 再按图层顺序组合。

最值得讲的是 `sd_bezier_rep()`。它不只返回曲线距离，还返回曲线局部坐标和参数 `t`，所以 `make_mouth()` 能沿上下两条 Bezier 唇线重复三角牙齿。牙齿不是贴图，而是沿曲线切线/法线空间重复 `sd_trig_isosceles()`，这很适合教学“曲线上的局部坐标”。

头部和头发体现了 2D SDF 插画的工作方式。`make_head()` 用 egg、uneven capsule 和 smooth union 做脸和耳朵；`make_hair_back()`、`make_hair_front()` 大量使用 `sd_hook()`、Bezier 曲线、圆形裁剪和 mask，把头发切成卷曲的大块面。每层都用 `LayerStroked` 或 `LayerStrokedMask` 叠加，黑色描边来自同一个距离场的 stroke 区。

动态感处理也很克制。`mainImage()` 先用 fbm 给 uv 加轻微抖动，`Params.shift` 控制头部位移、嘴唇偏移和头发高光，`p.stroke` 里混入 `fwidth` 与噪声，让边缘既有抗锯齿又有手绘不稳定感。

手册里应把它和普通 2D 图案分开讲：这不是 pattern shader，而是“程序化插画资产”。学习收益在图层顺序、距离场描边、曲线局部重复和 alpha 合成。

### 质量审计记录

审计结论：这篇应归入 2D SDF 矢量插画/角色肖像高级案例。它的重点不是音乐可视化，也不是贴图复刻，而是用 Common 工具箱把嘴、牙齿、头发、皮肤、血滴、背景按图层组织成程序化动漫插画。

教学手册中应重点讲三件事：`sd_bezier_rep()` 返回曲线距离、曲线局部坐标和参数 `t`，让牙齿能沿唇线重复；`LayerStroked`、`LayerStrokedMask` 把同一个距离场拆成填充和黑色描边；`Params.shift`、`fwidth` 和 fbm 噪声给硬边插画加入轻微抖动和手绘边缘。这个案例适合放在基础 2D SDF 图形之后，作为“shader 可以像矢量插画软件一样画角色”的样本。

质量边界：源码 CC BY-NC-SA 3.0，角色属于 fan art，公开复用还涉及 IP 风险。metadata 声明了 SoundCloud `musicstream`，但当前源码搜索没有看到对 `iChannel0` 的实际采样；前端应把它标成声明资源/运行能力信息，教学主体仍按 2D SDF 插画处理。
