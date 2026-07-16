# 20240331_Brainfiller

```yaml
id: lctGRB
name: 20240331_Brainfiller
author: 0b5vr
source_url: https://www.shadertoy.com/view/lctGRB
local_folder: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller
thumbnail: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_pathtraced_intro_sound
```

## 简介

一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压缩、解析求交 path tracing 和 `mainSound` 编曲结构。

## 视觉理解

缩略图是黑色体块、青白发光符号和强噪声路径追踪颗粒组成的 4k intro 空间。它像一座由 quadtree cell 拼出的黑色数据城市：近处有发光的圆、叉、方框和箭头，远处是层层盒体和高亮面板，整体偏冷、硬、密集，带明显 demoscene 的压缩叙事和音乐演出气质。

它不是传统 raymarch 地形，也不是普通音乐频谱可视化。视觉侧是一个低采样 path traced procedural scene，声音侧是完整 `mainSound` 程序合成。两边共享时间和 beat 结构，但视觉 pass 不依赖音频纹理采样，因此“音画同步”主要来自同一套节拍时间线，而不是从 FFT 反推画面。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::共享节拍时间轴的音画同步
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::压缩GLSL中的未初始化状态与循环求值顺序
引用 公共逻辑::SoundPass的逐采样无状态合成
引用 公共逻辑::节拍小节与包络驱动的程序编曲

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒
    当前帧号：整数；Buffer A 没有据此清空历史
    上一帧视觉状态：采样器，Buffer A 自反馈，RGBA=上一帧显示颜色
    音频采样编号：整数，Sound Pass 的当前样本
    音频采样率：标量，单位=样本/秒

输出
    Buffer A：RGBA 颜色状态，当前帧；RGB=短历史混合后的路径追踪颜色
    Image：RGBA 显示颜色，当前帧；原样采样 Buffer A
    Sound：双声道音频样本，范围钳制到 -1..1

核心数据
    连续节拍：标量，单位=拍，视觉与声音都按 135 BPM 独立推导
    路径射线：记录，起点=三维位置<世界空间>，方向=单位方向<世界空间>
    路径通量：线性 RGB 权重，随表面反弹衰减
    路径辐射：线性 RGB 累加量，当前样本
    单元记录：结构化瞬时数据，含世界空间中心、三维尺寸、随机值与代数
    最近命中：记录，含世界空间法线、非负近似距离、底色、发光、粗糙度与金属度
    声音时钟：四维时间，分别按 1、4、64、65536 拍周期取模

Pass/模块依赖
    Sound：不读视觉 Buffer；由采样编号和采样率直接生成当前双声道样本
    Buffer A 当前帧：读取 iChannel0=Buffer A 上一帧同像素，生成新的视觉状态
    Image 当前帧：读取 iChannel0=Buffer A 当前帧，只做一次直通采样

顶层流程
    Buffer A:
        居中坐标 = f把像素转换为等比例中心坐标(当前像素, 屏幕尺寸)
        [1] 连续节拍 = 当前时间 * 135 / 60
        当前帧辐射 = 线性 RGB(0)
        随机状态 = f由像素与时间初始化随机状态(居中坐标, 当前时间)

        循环 样本编号 从 1 到 15:
            段落方向 = f按节拍选择相机颜色方向(连续节拍)
            路径射线 = f建立抖动正交投影射线(居中坐标, 段落方向, 当前时间, 随机状态)
            路径通量 = 线性 RGB(1)
            样本辐射 = 线性 RGB(0)

            [2] 循环 推进编号 从 1 到 30:
                最近命中, 是否跨单元 = f查找当前单元出口与最近基元(路径射线, 连续节拍)
                如果 是否跨单元:
                    路径射线.起点 = 单元出口处
                    继续本循环
                如果 最近命中.距离 > 29:
                    结束本循环
                样本辐射 += 路径通量 * 最近命中.发光
                路径射线.起点 = 命中点沿法线偏移 0.001 世界单位
                下一方向, 材质权重 = f采样镜面或漫反射方向(最近命中, 路径射线, 随机状态)
                如果 下一方向进入表面:
                    结束本循环
                路径通量 *= 材质权重
                路径射线.方向 = 下一方向
                如果 dot(路径通量, 路径通量) < 0.01:
                    结束本循环

            样本辐射 += f按方向与四拍相位生成远处脉冲光(路径射线.方向, 路径通量, 连续节拍)
            当前帧辐射 += 样本辐射

        当前帧颜色 = sqrt(max(当前帧辐射 / 15, 0))
        [3] 历史颜色 = 采样(上一帧视觉状态, 当前像素 / 屏幕尺寸)
        Buffer A 输出 = mix(当前帧颜色, 历史颜色, 0.5)
        Buffer A 输出 *= f按第0到320拍执行片头片尾淡化(连续节拍)

    关键子过程:
        [4] 函数 f查找当前单元出口与最近基元(
            路径射线: 记录<世界空间>,
            连续节拍: 标量<拍>
        ) -> (最近命中: 记录, 是否跨单元: 布尔)

        [5] 函数 f采样镜面或漫反射方向(
            最近命中: 记录,
            入射射线: 记录<世界空间>,
            随机状态
        ) -> (下一方向: 单位方向<世界空间>, 材质权重: 线性RGB)

        f查找当前单元出口与最近基元 的步骤:
            最近命中 = f解析求交远处背景薄板(路径射线)
            [6] 单元记录 = f固定细分5层定位射线起点单元(路径射线.起点, 连续节拍)
            注意：源码首次细分先读取未初始化的 gen，第一层阈值跨驱动未定义
            单元出口距离 = f求射线到当前单元正向边界的最小距离(路径射线, 单元记录)
            局部候选 = f按单元随机值生成盒球全息板或图形块并解析求交(路径射线, 单元记录)
            最近命中 = f选择距离较小命中(最近命中, 局部候选)
            [7] 如果 单元出口距离 < 最近命中.距离:
                返回 (最近命中, 真)
            返回 (最近命中, 假)
    Sound:
        [8] 声音时钟 = f由采样编号建立多周期节拍时钟(音频采样编号, 音频采样率, 135 BPM)
        底鼓, 侧链包络 = f合成底鼓与侧链(声音时钟)
        打击声部 = f合成踩镲拍手沙锤镲片与短音(声音时钟, 侧链包络)
        加法乐句 = f累加128个滤波分音(声音时钟, 侧链包络)
        氛围持续音 = f在第224拍前累加2500个随机分音(声音时钟, 侧链包络)
        Sound 输出 = clamp(底鼓 + 打击声部 + 加法乐句 + 氛围持续音, -1, 1)
        Sound 输出 *= f在第288到320拍淡出(声音时钟)

    Image:
        [9] Image 输出 = 采样(Buffer A 当前帧, 当前像素 / 屏幕尺寸)

```

### 逻辑梳理

一句话心智模型：视觉用短历史稳定低样本路径追踪城市，声音用同一 135 BPM 拍号独立编曲，二者靠时间表同步而不交换纹理或波形。

1. **建立共同演出时钟。** 当前时间进入 Buffer A 后产生连续节拍，Sound 则从采样编号和采样率产生同速的多周期声音时钟；两者共同消费 135 BPM 和段落拍号，产出各自的视觉 cue 与乐器 cue，下一步分别生成射线和声部。
2. **为每像素发射低样本路径。** 居中屏幕坐标、时间和段落方向共同生成 15 条带亚像素抖动的正交投影射线；每条射线带着白色路径通量进入最多 30 次的推进循环，因此最坏每像素每帧有 450 次外层推进。
3. **在分层单元中寻找下一事件。** 每次推进消费当前射线，固定做 5 层局部细分并比较单元出口与盒、球、全息板或图形块的解析交点；出口更近时只移动到相邻单元，真正命中才产出法线和材质。源码首次细分读取未初始化的 `gen`，所以第一层细分阈值存在未定义行为。
4. **把表面命中变成路径贡献。** 命中记录先把“通量乘发光”加入样本辐射，再按粗糙度、金属度和 Fresnel 随机选择镜面或漫反射方向并更新通量；更新后的射线继续消费该结果，直到未命中、方向进入表面、通量平方低于 0.01 或 30 次预算耗尽。
5. **形成并稳定视觉帧。** 15 条路径的辐射相加后先除以 15、开平方，再与上一帧同像素固定各混 0.5；这产出 Buffer A 当前帧状态，Image 下一步只读取它。该反馈没有首帧重置、重投影或样本计数，作用是约两帧的短记忆而非渐进收敛。
6. **逐样本合成音乐。** 声音时钟驱动底鼓、侧链、噪声打击、128 分音加法乐句和第 224 拍前的 2500 分音 drone；各层相加后钳制并在 288 到 320 拍淡出，产出当前双声道样本，整个过程不读取视觉反馈。
7. **完成音画闭环。** Buffer A 的节拍淡入淡出、发光代数和远处脉冲与 Sound 的乐器进出使用相同拍号区间，最终画面和声音因此对齐；删除视觉历史只增加颗粒闪烁，删除 Sound 则像素完全不变，说明同步来自共享时间表而非音频响应。
### 关键算法

**1. 视觉与声音共享 BPM，而不是共享音频纹理。** 本例符合[共享节拍时间轴的音画同步](../公共逻辑/共享节拍时间轴的音画同步.md)：视觉用 `beat=iTime*135/60`，Sound 定义 `BPS=2.25`，也就是每秒 2.25 拍。两边都用 32、64、96、128、160、224、256、288、320 等拍号组织段落，但独立求值；静音不会阻止视觉演出，视觉也不会响应实际 FFT。

**2. 15 条随机路径共享固定 30 次推进预算。** 该循环是[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)的网格遍历变体：一次迭代可能只是跨过空 cell，也可能命中表面并产生新反弹，所以“最多 30 次”并不等于“固定 30 bounce”。理论最坏上限是每像素每帧 450 次外层推进；每次定位负 `z` 区域的单元还会执行固定 5 层细分。

**3. 固定 0.5 历史混合是短记忆 EMA。** 本例使用[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的固定权重策略：`mix(current,previous,0.5)` 没有样本计数、重投影或首帧重置。它的等效记忆只有约 2 帧，作用更接近抑制闪烁而非无限渐进收敛；场景持续随 `iTime` 和 beat 变化时也会保留短暂拖尾。删除历史采样后几何和平均亮度仍在，但 15 spp 的颗粒与高频闪烁显著增加。

**4. 最近命中统一比较背景板和单元局部基元。** `isectBox` 使用 slab 近远面距离，返回 `(法线,距离)`；`isectSphere` 用判别式求近根。它们接入[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)，但球函数只接受正的近根，盒函数也拒绝起点位于内部的负近面，因此这套求交器按当前从表面外偏移后的路径设计，不是通用内部出射实现。

**5. 概率分支和通量更新形成近似微表面路径追踪。** `Fn=mix(0.04,1,(1-NdotV)^5)` 给出介质 Fresnel 概率，金属材质用 `max(random<Fn,metallic)` 强制进入镜面分支。镜面通量乘 `F/Fn`、两项简化 `G1` 和半向量雅可比相关比值；漫反射通量乘 `(1-Fh)/(1-Fn)*baseColor`。这比“反射色直接相加”更接近按分支概率补偿的估计，但代码没有显式直接光采样，照明主要依赖路径碰到发光面板及循环后的脉冲环境项。

**6. 四叉树细分只在当前射线位置重建局部单元。** 初始 `cellSize=(0.5,0.5,6)`，固定 5 轮根据 `cellDice.xy` 决定每轴是否再减半；`gen` 由移动后的单元坐标和 beat 求出，再参与哈希，令城市结构沿时间方向更新。源码在第一次循环条件中读取尚未初始化的 `gen`，属于[压缩 GLSL 中的未初始化状态与循环求值顺序](../公共逻辑/压缩GLSL中的未初始化状态与循环求值顺序.md)所述的移植风险：GLSL 对局部变量没有零初始化保证，因此第一层阈值选择存在跨驱动不确定性；教学实现应显式初始化后再讨论视觉结果。

**7. 单元出口距离把稀疏场景变成逐格遍历。** 对三个轴分别计算从当前起点到单元正向边界的距离，取最小值作为 `distToNextCell`。若它小于局部几何交点，就推进 `ro += distToNextCell*rd` 并 `continue`，材质和通量均不改变；否则接受局部最近命中。删掉这一比较会让当前单元中的远候选遮住更早进入的相邻单元，城市穿插关系立刻错误。

**8. Sound 用不同周期时钟组织合成器层。** 它同时属于[Sound Pass 的逐采样无状态合成](../公共逻辑/SoundPass的逐采样无状态合成.md)和[节拍、小节与包络驱动的程序编曲](../公共逻辑/节拍小节与包络驱动的程序编曲.md)：`time` 四个分量分别按 1、4、64、65536 拍周期取模，`beats.w` 近似整首曲目的绝对拍号。底鼓先产生 `sidechain`；踩镲、沙锤、crash、ride、旋律和 drone 再乘该包络。最重的两层是每采样 128 个分音的滤波加法 riff，以及前 224 拍每采样 2500 个随机 partial 的 oidos drone，这也是 Sound pass 的主要计算成本。

**9. Image 是严格的直通 Pass。** 它只执行一次 `texture(iChannel0,fragCoord/iResolution.xy)`。开平方、历史混合和片尾淡出都已经发生在 Buffer A；把它误写成“最终降噪/色调映射”会掩盖真实 Pass 协议。

### 难点效果怎样形成

- **黑色数据城市来自“规则单元 + 随机类型”而非模型。** 四叉树给出有层级的矩形街区尺度，哈希再从普通盒、金属球、全息符号板和动态图形块中选型。删除五层自适应细分、固定为单一 cell 尺寸后，仍有盒体和发光材质，但密集的大小层级与城市感会明显变平。
- **发光符号既负责可读图案，也是真正的间接光源。** 全息板用圆环、叉号、十字、括号、点阵和方框等解析遮罩决定 emissive；图形块则用 cyclic noise、条带、网格和节拍哈希产生动态图案。删掉 `fragColor += colRem*emissive` 后符号即使仍被命中，也无法照亮后续视觉贡献，画面会接近无光的灰黑体块。
- **金属空间感来自多次反弹后的彩色通量。** 初始 `colRem` 先被借作相机朝向颜色向量，构造完相机后通过 `colRem/=colRem` 重置为白色通量；后续每次镜面/漫反射才真正衰减它。把所有材质强制为漫反射会保留结构，但冷色面板在黑色块体间的锐利镜面串联消失。
- **颗粒感是低样本路径追踪和短历史共同产生的审美层。** 单帧 15 spp 仍有明显噪声，0.5 EMA 只压住最剧烈的闪烁，同时保留动态颗粒。把历史权重提高到接近 1 会更平滑，却会在节拍切换和移动 cell 上形成明显残影。
- **音乐的密度与画面的密度使用同一段落尺度。** 128 到 160 拍间视觉面板发光发生颜色变化，Sound 同期收紧底鼓并引入打击层；288 到 320 拍两边都淡出。删除 Sound 不改变任何像素，但会失去这种由共同 cue 表产生的演出结构，而不是失去“音频驱动画面”。

## 其他信息

### 可复用技巧

- 对稀疏程序建筑群，quadtree/cell traversal 可以比全局 SDF marching 更适合。
- 单 buffer accumulation 是 Shadertoy 中表达 path tracing 的关键工程手段，低采样也能随时间收敛。
- 发光面板既是视觉符号，也是 path tracing 光源；在黑色材质场景里非常高效。
- 材质参数可以紧凑打包，但教学文档里应展开成 baseColor、emissive、roughness、metallic 四个概念。
- 程序音频适合按乐器层拆解：鼓负责节奏，噪声打击负责高频，riff 负责音高运动，drone 负责空间底色。

### 局限

- 路径追踪结果需要时间积累，单帧会有明显噪声；评估画面必须看多帧或累计 buffer。
- `mainSound` 可以从源码分析结构，但完整体验仍需要本地 viewer 正确播放 Sound pass。
- 代码是 4k intro 移植风格，变量压缩、分支密集，复用前应拆成 traversal、geometry、BRDF、audio arrangement 四个模块。
- 它没有模型资源，所有空间复杂度来自程序 cell；如果需要可编辑资产，不应直接套用这套结构。
- 源文件标注 CC BY-NC 4.0，进入商用或公开复用前需要遵守署名和非商业限制。

### 教学拆解

建议按五条主线学习：

1. 先把 Image pass 忽略，它只是 passthrough。真正要读的是 Buffer A 和 Sound。
2. 再读 quadtree traversal。这里没有一个 `map()` SDF 给全场距离，而是用当前 cell 的解析几何求交和 cell 边界距离共同推进，这和普通 sphere tracing 很不一样。
3. 再读 cell 类型生成。球、holo、grafix、普通盒体都来自 `cellDice` 分支；同一套随机数既决定形体，也决定符号 mask、发光颜色和时间段变化。
4. 再读材质反弹。`colRem` 是路径吞吐量，emissive 是主要光源；specular/diffuse 通过随机选择分支，而不是把所有光照项一次性算完。
5. 最后读声音。程序音频不是“附带音效”，而是一套小型 tracker/合成器：节拍、包络、滤波器、噪声源和 partial 共同构成完整配乐。

练习时可以先把 `SAMPLES_PER_FRAME` 降到 1、关闭上一帧混合，观察单样本噪声；再单独显示 cell 边界或 cell 类型，理解 traversal；最后逐层静音 Sound pass 的 kick、hihat、riff、drone，学习程序编曲的职责划分。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：PBR、BRDF、粗糙度与金属度、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积、体素、网格遍历与离散空间。难度 5，定位：综合案例。

学习说明：

一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压缩、解析求交 path tracing 和 `mainSound` 编曲结构。

学习要点：
- 对稀疏程序建筑群，quadtree/cell traversal 可以比全局 SDF marching 更适合。
- 单 buffer accumulation 是 Shadertoy 中表达 path tracing 的关键工程手段，低采样也能随时间收敛。
- 发光面板既是视觉符号，也是 path tracing 光源；在黑色材质场景里非常高效。
- 材质参数可以紧凑打包，但教学文档里应展开成 baseColor、emissive、roughness、metallic 四个概念。

练习方向：
- 第一阶段先做二维 quadtree/cell traversal 调试。只显示当前 ray 所在 cell、cell 尺寸、到下一个边界的距离和 traversal 次数；理解稀疏程序城市不一定要全局 SDF。
- 第二阶段加入解析几何求交。实现 `isectBox`、`isectSphere` 和发光面板相交，让 cell 中的盒体、球体、符号牌参与 path tracing；输出最近几何 id 与 cell id。
- 第三阶段拆 emissive panel lighting。把发光面板同时作为视觉符号和光源，单独显示 emissive mask、光源贡献和黑色材质环境中的反射；这类场景依赖发光物高对比。
- 第四阶段展开压缩材质。把 `mat3 material` 拆成 baseColor、emissive、roughness、metallic 四个字段，分别调试金属反射、漫反射、黑色吸光和发光符号。
- 第五阶段实现 single-buffer accumulation。用 Buffer A 存 radiance/sample count，对比单帧 15 samples、16 帧、64 帧和相机/beat 变化后的残留；说明 demo 场景靠时间收敛。
- 第六阶段拆视觉节拍。把 beat、camera、cell 切换、发光符号变化和材质事件列成时间表，形成 demoscene “导演表”，避免只看随机单帧。
- 第七阶段拆 Sound pass。把 kick、hihat、clap、riff、drone、sidechain 和滤波器分层标注，记录它们和视觉 beat 参数的关系；声音不是外部音频，而是 `mainSound` 程序合成。
- 最后把它作为 4k intro capstone：cell traversal、解析 path tracing、emissive panels、progressive accumulation 和程序音乐要分成独立小节学习。

### 学习拆解与前端展示补充

- 增加 4k-intro timeline。显示 beat、camera、cell generation、emissive panel、scene fade、Sound pass 乐器层进入/退出和 sidechain 状态，形成音画导演表。
- 做 cell-traversal debugger。逐 ray 展示当前 quadtree cell、cell size、cellDice 类型、到 cell 边界距离、解析 box/sphere hit 和 traversal step。
- 建 pathtrace-accumulation lab。对比 1 sample、15 samples、16/64 帧反馈累积、关闭上一帧混合、beat 切换后的残影和发光面板噪声。
- 做 material/audio split panels。把 `mat3` 展开成 baseColor/emissive/roughness/metallic；Sound pass 拆 kick、hihat、clap、riff、drone、filter、sidechain 和 final mix。
- 前端展示建议：提供 BufferA/Image/Sound pass split、cell-type heatmap、emissive-symbol light view、path bounce table、sound-layer mixer、CC BY-NC 4.0 badge 和“4k intro 程序音画 capstone 非普通音频可视化/外部音乐”提示。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；此前状态为 音频受限，需要补 path tracing、多 pass 反馈和 Sound pass 的二次解释。
- 视觉复查：黑色盒体/符号空间、青白发光图形、强路径追踪颗粒和冷色金属反射，符合 4k intro / demoscene 风格。
- Pass / 状态结构：Image passthrough；Buffer A 自反馈 accumulation；Sound pass 程序合成。无外部媒体输入。
- 源码关键点：`isectBox`/`isectSphere` 解析求交，quadtree cell subdivision/traversal，`mat3 material` 打包材质，Fresnel 控制 specular/diffuse 分支，Sound pass 分层生成 kick/hihat/clap/riff/drone。
- 资源判断：没有模型、贴图或音乐文件依赖；声音和画面均为程序生成。
- 后续可扩展笔记：拆成“cell traversal path tracing”“emissive panel lighting”“single-buffer accumulation”“Shadertoy mainSound arrangement”四个教学条目。

### 质量审计记录

审计结论：这是 4k intro 风格的程序路径追踪场景与完整 `mainSound` 编曲案例，源码标注 CC BY-NC 4.0。它应作为 demoscene capstone，重点是 cell traversal、emissive panel lighting、single-buffer accumulation 和程序音频 arrangement。

教学拆解应忽略 Image passthrough，直接读 Buffer A 与 Sound：Buffer A 用 quadtree/cell subdivision 和解析 box/sphere 求交生成黑色数据城市，cell 边界距离与局部几何交点共同推进 traversal；材质用 `mat3` 打包 baseColor/emissive/roughness/metallic，路径用 `colRem` 和 Fresnel 概率选择 specular/diffuse。Sound pass 则按 kick、hihat、clap、riff、drone、sidechain 和滤波器分层构成完整配乐。

质量边界：路径追踪需要时间积累，变量压缩和分支密集；Sound pass 需 viewer 支持才有完整体验。手册中应拆成四个独立教学条目，而不是只当“带声音的 shader”。
