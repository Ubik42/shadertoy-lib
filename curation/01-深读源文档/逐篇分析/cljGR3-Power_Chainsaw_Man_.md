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

函数 f绘制Power肖像(像素, 时间):
    [1] 建立纵向归一化坐标，用两组 3 octave fBM 抖动画面，并求周期 shift、局部 displacement 与 stroke
    [2] 在复对数坐标中组合 19 octave 的多层 fBM 和 3x3 Voronoi，得到流动背景
    [3] 按“后发、身体、头、嘴、鼻、血迹、前发”的顺序计算二维距离并 alpha over
    对每个填充、描边或高光距离:
        [4] 用 fwidth 控制边界覆盖率，再与当前不透明底图合成
    如果 像素位于 uv.y > -0.1:
        [5] 额外求头部、牙齿、舌头、鼻子和血迹；否则保留大距离占位
    [6] 做底部渐隐、分通道幂调色、暗角和高频噪声
    输出不透明 RGB
```

### 逻辑梳理

1. shader.json 只有 Common 与 Image。Common 提供颜色、hash/noise、圆/盒/线/三角/胶囊/蛋形/二次 Bezier 距离、平滑布尔、抗锯齿和 alpha 宏；Image 负责角色分层。绑定在 iChannel3 的 musicstream 从未被 Common 或 Image 采样。
2. 像素坐标按屏高归一化后放大 1.5。两次 3 octave fBM 只依赖时间，形成全画面小幅平移；另一次 2 octave fBM 产生逐像素 displacement，既扰动局部细节，也进入 stroke 宽度。
3. background 先转到复对数坐标，再计算 5、5、4、5 共 19 次 noise octave，并调用一个 3x3 Voronoi。时间只沿对数坐标 x 平移，所以背景读成绕中心流动的纹理。
4. 角色严格按 painter 顺序绘制：后发在身体后面；身体含轮廓、锁骨、手臂、胸部和高光；上半屏再叠头、嘴、鼻和血；前发最后压住脸与身体。
5. make_mouth 用两条二次 Bezier 的局部切线坐标重复上下牙齿；make_head 用蛋形、非均匀胶囊和平滑布尔拼头与耳；身体和头发大量使用 Bezier、有符号曲线和 hook 裁切。
6. LayerFlat、LayerStroked、LayerStrokedMask 最终都调用 alpha_blend_inplace。final_color 从 alpha=1 的背景开始，因此自定义 alpha 公式在当前路径上等价于把新层按其 alpha 覆盖到不透明底图。
7. 最后先按 uv.y 把底部压黑，再做多轮非线性颜色幂、全屏暗角与一层 500 倍频 value noise。没有反馈、raymarch 或多 Pass 资源采样。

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
