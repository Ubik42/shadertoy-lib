# 4.5 星空、星云、行星与宇宙尺度

[返回教学手册目录](../README.md)

所属阶段：自然与能量现象：水、地形、云、火焰、宇宙

学习星点、分形星云、球面行星、大气边缘和空间构图。

## 学习定位

### 要掌握的概念

- star hash
- nebula density
- planet sphere
- atmospheric rim
- gravity visual
- space composition

### 练习目标

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #240 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 已深读，可直接学习（reviewed_visual_and_code） | 一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的… | [doc](../../../deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md) |
| #814 Orbital Flights / 太空、星云或天体视觉效果 | 已深读，可直接学习（reviewed_visual_and_code） | Orbital Flights 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / fold… | [doc](../../../deep-generated/shaders/4lVGRy-Orbital_Flights.md) |
| #749 Protoplanet / 程序 crater 行星 | 已深读，可直接学习（reviewed_visual_and_code_crater_planet_buffer） | 一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。 | [doc](../../../deep-generated/shaders/XsGBDt-Protoplanet.md) |
| #916 Night's Backbone / 纯程序化银河生成样本 | 已深读，可直接学习（reviewed_visual_and_code_galactic_backbone_kaliset） | 一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。 | [doc](../../../deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| #158 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。 | [doc](../../../deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) |
| #685 No Man's Starfield / 程序化星图飞行 shader | 已深读，可直接学习（reviewed_visual_and_code_mit_component） | No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和… | [doc](../../../deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md) |
| #821 Kepler 256o / 解析球体行星渲染样本 | 已深读，可直接学习（reviewed_visual_and_code_kepler_planet_cc0） | 一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。 | [doc](../../../deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| #59 Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑… | [doc](../../../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) |

### 横向比较顺序

- 云、雾、烟与体积积分：8 个。先读 #814 Orbital Flights / 太空、星云或天体视觉效果、#158 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#199 Dusty nebula 4 / 体积星云 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：6 个。先读 #831 Space Orb / 2D 风格化行星 renderer、#234 Pegasus Galaxy / 4k intro 风格的银河生成 shader、#373 Stars and galaxy / CC0 的程序星空与银河背景 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 相机射线与解析几何求交：5 个。先读 #821 Kepler 256o / 解析球体行星渲染样本、#494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#544 Black hole with accretion disk / 近似黑洞透镜 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 空间重复、镜像、折叠与分形距离估计：4 个。先读 #916 Night's Backbone / 纯程序化银河生成样本、#7 Star Nest / 体积化的 kaliset 分形星云 shader、#160 Galaxy of Universes / 极简的分形星系 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：3 个。先读 #749 Protoplanet / 程序 crater 行星、#59 Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader、#365 Jupiter and Io / billboard 行星渲染示例，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #472 Nebula Explained / 极短的反馈式体积星云 shader | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 一个极短的反馈式体积星云 shader。它把 volume 噪声与 dot(sin(pos), cos(pos.yzx)) 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。 | [doc](../../../deep-generated/shaders/DlySDD-Nebula_Explained.md) |
| #935 in space / 太空、星云或天体视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | in space 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading。它基本依靠 GLS… | [doc](../../../deep-generated/shaders/sldGDf-in_space.md) |
| #929 BlackHole / 太空、星云或天体视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | BlackHole 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedura… | [doc](../../../deep-generated/shaders/XdjXDy-BlackHole.md) |
| #853 Starship_reentry / 太空、星云或天体视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Starship_reentry 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm。它基本依靠 GLSL 程序生成画面，没有检测到非 buff… | [doc](../../../deep-generated/shaders/XX3fDH-Starship_reentry.md) |
| #991 Fur Space 3 / 太空、星云或天体视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Fur Space 3 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buff… | [doc](../../../deep-generated/shaders/4ddSDS-Fur_Space_3.md) |

本章学习目标：学习星点、分形星云、球面行星、大气边缘和空间构图。

## 本章技术分布

- Shader 数量：40
- 难度范围：1-5
- 角色结构：核心 28，案例 8，封顶 3，参考 1
- 预览能力：完整可预览 26，视觉可预览 9，媒体缺失 5
- 整理质量：已深读 35，结构化草稿 4，其他生成/未知 1

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 32 |
| 技术实现/几何生成/SDF_Raymarching | 30 |
| 技术实现/渲染与材质/体积渲染 | 29 |
| 技术实现/运行能力/依赖外部媒体 | 28 |
| 技术实现/运行能力/可完整预览 | 26 |
| 技术实现/音视频与输入/纹理采样 | 24 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 19 |
| 技术实现/程序信号/fBM_多层噪声 | 17 |
| 技术实现/程序信号/Hash_随机 | 17 |
| 技术实现/后处理/Bloom_Glow | 16 |
| 技术实现/状态与模拟/多 Pass 管线 | 13 |
| 技术实现/运行能力/依赖 Volume 资源 | 12 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 云、雾、烟与体积积分（8）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/渲染与材质/体积渲染、技术实现/音视频与输入/纹理采样、技术实现/运行能力/依赖键盘_鼠标交互。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #814 Orbital Flights / 太空、星云或天体视觉效果 | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部… |
| #158 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | 4 | 核心 | 微型星球可以用“球体半径 + 高度噪声”替代平面高度场。；云层适合限定在球体外部的高度带里，而不是直接贴图到地表。；clouds_march 和 clouds_shadow_ma… |
| #199 Dusty nebula 4 / 体积星云 shader | 4 | 核心 | 星云丝状结构可以由旋转 sin/cos 噪声叠加得到，不一定要昂贵 hash noise。；用球体相交限制体积采样范围，能减少无效步进。；密度和半径共同决定颜色，可以形成中心亮、… |
| #289 Star Nursery / 基于 IQ Clouds 的星云育星区 shader | 4 | 核心 | 云体积算法可以通过调色和星点后期转成星云视觉。；pow(abs(target-noise), high) 能从连续噪声中提取稀疏亮点。；体积 march 的 alpha earl… |
| #697 Type 2 Supernova / 太空、星云或天体视觉效果 | 4 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧… |
| #931 Aurora Explorer [re] / 太空、星云或天体视觉效果 | 4 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、… |

### Hash、随机、噪声与 fBM（6）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #831 Space Orb / 2D 风格化行星 renderer | 4 | 核心 | 对行星贴图做 posterize/floor，可以快速得到 toon 地貌。；云层和云影用同一噪声的偏移采样，能低成本制造厚度感。；2D sphere coordinate ma… |
| #234 Pegasus Galaxy / 4k intro 风格的银河生成 shader | 4 | 核心 | 星点可以用噪声的高次幂阈值化生成，越高次越稀疏锐利。；银河盘适合分为背景星云、盘面尘埃、核心高光和细星点多层叠加。；用不同频率的 fbm 控制大云雾和小颗粒，能避免单尺度噪声感。… |
| #373 Stars and galaxy / CC0 的程序星空与银河背景 shader | 3 | 核心 | 球面坐标适合做全天空星图、圆顶投影和行星边缘。；hash 星点与 fbm 星云分层，可以同时表现清晰恒星和弥散星尘。；黑体/HSV/ACES 组合能让高亮星体不过度死白。；经纬网… |
| #965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理 | 3 | 核心 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把外部纹理/音频/视频… |
| #61 Main Sequence Star / 音乐响应的程序化恒星 | 3 | 核心 | 用极坐标噪声制作火球、星云、能量盾等圆形发光体。；用音频频段驱动半径和噪声强度，可以很低成本获得“活着”的感觉。；圆盘内部的纹理加径向遮罩，比直接画纯色圆更容易读成球面。 |
| #935 in space / 太空、星云或天体视觉效果 | 2 | 核心 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Ray… |

### 相机射线与解析几何求交（5）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/依赖外部媒体、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #821 Kepler 256o / 解析球体行星渲染样本 | 4 | 核心 | 行星类 shader 可先用解析球体求交，避免 SDF march 成本。；外层大气球与内层地表球分开求交，便于做 edge glow 和散射路径长度。；双恒星只需要两组随时间变… |
| #494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | 3 | 核心 | 对规则球体优先用解析求交，性能和边缘稳定性都比 SDF marching 好。；用 noise 有限差分当作二维流场，可以把普通纹理扭成类似气体涡旋的条带。；背光边缘项 pow(… |
| #544 Black hole with accretion disk / 近似黑洞透镜 shader | 4 | 核心 | 黑洞视觉可用 ray -= force * pos 的迭代弯曲近似，不必一开始就实现完整物理。；吸积盘适合沿穿盘位置做多层 alpha 合成，内外半径用 smooth clamp… |
| #31 [NV15] Space Curvature / 空间弯曲主题的科幻 shader | 4 | 案例 | 球体这类简单几何用解析求交，复杂形变平面再交给 raymarch。；网格线可以在变形曲面命中后用局部坐标画出来。；大气辉光可用视线到球体的距离做解析近似，不必体积积分。；main… |
| #572 Dying Universe / 解析星点和反射地面的宇宙粒子 shader | 3 | 案例 | 点光/星点可用 ray 到点的最近距离直接渲染，不必建 SDF 球。；Bounce 曲线函数适合做粒子出生、弹跳和衰减动画。；地面反射可以只对点光方向做 specular 估计，… |

### 空间重复、镜像、折叠与分形距离估计（4）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #916 Night's Backbone / 纯程序化银河生成样本 | 3 | 核心 | 用时间段量化随机种子，让画面周期性刷新但每段内部稳定。；Kaliset 折叠迭代可用变化量而不是最终距离来生成星点密度。；屏幕空间的 uvd 可以作为银河盘面控制变量，再由 fb… |
| #7 Star Nest / 体积化的 kaliset 分形星云 shader | 3 | 核心 | 外层 raymarch + 内层分形迭代，是星云/尘埃场的高性价比结构。；darkmatter 这种参数可以人为压暗近处密度，避免画面糊成一团。；把亮度累积和颜色饱和度分开调，容… |
| #160 Galaxy of Universes / 极简的分形星系 shader | 3 | 案例 | 反演分形公式可以在很少代码里产生大量星尘细节。；用 1 / (length(uv)+bias) 影响旋转时间，能制造中心附近更强的旋涡透视。；多个累积通道可以分别控制亮核、星臂和… |
| #38 Simplicity Galaxy / 音乐响应的分形星云 shader | 3 | 核心 | 两个不同迭代数/尺度的 fractal field 可以快速形成深度层。；稀疏星点可由屏幕格点 hash 加高次幂筛选生成。；音频不必控制结构，调颜色和强度也能有响应感。；abs… |

### 多 Pass 管线、反馈 Buffer 与时间累积（3）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/运行能力/可完整预览。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #749 Protoplanet / 程序 crater 行星 | 4 | 核心 | 程序行星可以先把昂贵地貌预计算到 buffer，再在主 pass 中当 height map 使用。；球面经纬度映射足以做静态天体表面，便于和普通 2D 纹理管线对接。；crat… |
| #59 Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader | 5 | 封顶 | 黑洞视觉可用每步向奇点偏折 ray direction 近似实现。；吸积盘用 torus 距离和噪声密度组合即可建立基础形态。；高亮天体效果需要多尺度 bloom，不只是提高曝光… |
| #365 Jupiter and Io / billboard 行星渲染示例 | 4 | 核心 | 远景行星不一定要真 3D 几何，屏幕圆盘恢复球面法线就足够。；行星云带可用上一帧反馈加噪声导数速度场产生缓慢流动。；内嵌小调色表配合 smoothstep filtering，可… |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/依赖外部媒体、技术实现/程序信号/Hash_随机。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #100 Interstellar / 高效的星场穿越效果 | 2 | 核心 | 用“2D 网格 + 每格随机深度”替代全量星体循环，能快速生成大量星点。；星点权重可由格子内局部坐标控制，避免为每颗星保存半径。；RGB 在深度上错相可以制造廉价的速度拖影。 |
| #472 Nebula Explained / 极短的反馈式体积星云 shader | 3 | 案例 | code-golf 场景常把“噪声 + gyroid + 反比分母”压成一行来生成高亮丝状体积。；反馈 buffer 不只用于累积，也能通过通道错位产生低成本色差。；随机纹理抖动… |
| #733 Warp Speed 2 / 太空、星云或天体视觉效果 | 2 | 案例 | 把外部纹理/音频/视频等输入当作可替换资源层。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Raymarching… |

### SDF 基元、布尔组合与 Raymarching（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #86 Tiny Planet: Earth / 小型地球隐式表面渲染器 | 4 | 核心 | 球面高度场可以作为行星 SDF 的距离估计基础。；云层可以低分辨率单独 pass 渲染，再与主球体合成。；小行星/玩具星球适合夸张特征，不必追求真实比例。 |
| #929 BlackHole / 太空、星云或天体视觉效果 | 2 | 案例 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。 |
| #991 Fur Space 3 / 太空、星云或天体视觉效果 | 1 | 案例 | 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Rayma… |

### Shader 内应用、小游戏、GUI 与文字系统（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #240 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 5 | 封顶 | 高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。；对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。；… |
| #527 Cartoon Galaxy / 可调参数的体积卡通星系 | 4 | 核心 | 简单 UI 状态可以存在 feedback buffer 的首像素，Image pass 再读取控制渲染参数。；螺旋星系适合用角度减对数半径的周期函数生成旋臂距离。；先求 ray… |

### 火焰、极光、闪电、等离子与能量线（2）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：学习星点、分形星云、球面行星、大气边缘和空间构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #555 Awesome star / 程序化恒星 shader | 3 | 核心 | 球体表面效果不一定要 raymarch，射线球解析交点加球面噪声就能做出星体。；4D 噪声把时间作为一维输入，比简单平移噪声更适合做火焰流动。；日冕可以在射线垂直于视线的投影平面… |
| #853 Starship_reentry / 太空、星云或天体视觉效果 | 2 | 案例 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Ray… |

## 案例详解

### #240 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器

- 原站：https://www.shadertoy.com/view/wXdfzj
- 深读：[doc](../../../deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、键盘、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 4，image 1；input buffer 10，keyboard 2；预览 视觉可预览

**为什么读它**

一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。

**做法拆解**

Buffer A 是核心，接近 1800 行。它声明自己是 Kerr-Newman 时空实时广义相对论渲染器，参数包含自旋、电荷、吸积盘内外半径、厚度、吸积率、红化、饱和度、喷流和相机速度等。几何部分实现 Kerr-Schild 半径、ZAMO 角速度、指标升降、初始动量和解析导数。 光线不是欧式直线 raymarch，而是在 TraceRay 中用 StepGeodesicRK4_Optimized 对测地线做 RK4 积分，并在接近事件视界/内视界、径向转折、远边界时处理终止和宇宙符号切换。沿途如果穿过吸积盘区域，DiskColor 会按盘厚度、Kepler 角速度、噪声扰动、黑体温度、Doppler/引力红移和光子环 boost 累积颜色与透明度；还可加入喷流、网格和背景采样。 Buffer B 一方面保存相机/键盘状态，另一方面沿用 Sonic Ether 的 bloom/mipmap 逻辑；Buffer C/D 做水平和垂直高斯模糊；Image pass 把 Buffer A 的 HDR 结果和多层 bloom 重建到最终画面。

**独特亮点**

高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。；对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。；吸积盘不是一张贴图，而是沿光线路径体积采样噪声、温度和红移。；右上角状态面板说明它也承担教学/调参工具功能，不只是静态作品。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#814 Orbital Flights / 太空、星云或天体视觉效果、#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#527 Cartoon Galaxy / 可调参数的体积卡通星系、#697 Type 2 Supernova / 太空、星云或天体视觉效果

**边界与注意**

- 这是超复杂物理/数值 shader，后续值得单独写一篇“黑洞渲染管线”长文，不适合只抽成简单技巧。
- Buffer B/C/D 和 Image 注释说明改编自 Sonic Ether 的 Gargantua With HDR Bloom，复用需要追溯其授权。
- 本地截图能验证视觉输出，但没有验证所有键盘控制、白洞/裸奇点/网格等模式。

### #814 Orbital Flights / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/4lVGRy
- 深读：[doc](../../../deep-generated/shaders/4lVGRy-Orbital_Flights.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、键盘、鼠标、纹理采样、Bloom_Glow
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

Orbital Flights 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：1342 - GLSL 字节数：45786 - 主要函数名：CornetteSingleScatteringPhaseFunction, HenyeyGreensteinPhaseFunction, Ie_ie_params_init, RayleighScattering, add_vec6, bounce_time, calcFallOff, calc_Fr_m, calc_Fr_r, calc_Ie_shaderfunc, calc_Iv, calc_angle, calc_rho, cloudMap, cloudSphereMap, contrast, earthShader, fbm5_tiled_cloud…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#86 Tiny Planet: Earth / 小型地球隐式表面渲染器、#527 Cartoon Galaxy / 可调参数的体积卡通星系

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-4lVGRy-Orbital_Flights/thumbnail.jpg

### #749 Protoplanet / 程序 crater 行星

- 原站：https://www.shadertoy.com/view/XsGBDt
- 深读：[doc](../../../deep-generated/shaders/XsGBDt-Protoplanet.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_crater_planet_buffer）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、高度场追踪、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。

**做法拆解**

这是 Common + Buffer A + Image 的两 pass 行星渲染。Common 提供球体求交 iSphere()、hash 与 FBM。Buffer A 先把球面展开成经纬度贴图，对每个 texel 转回球面坐标 p，再用 craters() 生成程序撞击坑高度。craters() 在 5x5x5 邻域内做 cell/hash 距离查找，并用 sin(2*PI*sqrt(d)) 形成坑环。多尺度循环叠加 5 组 crater，再加少量 FBM，最终把高度写入 R 通道，并用 ZW 存分辨率标记避免重复生成。 Image pass 只做行星显示：相机绕球旋转或由鼠标控制，经 iSphere() 命中单位球后，用经纬度 map(q) 读取 Buffer A 高度。normal() 通过采样高度差对球面法线做扰动，形成 crater bump。颜色按高度在灰岩和暗褐之间混合，早期几秒用 heat = 2/pow(iTime,2) 让坑/熔融纹理发红发亮。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buf A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 |

**独特亮点**

程序行星可以先把昂贵地貌预计算到 buffer，再在主 pass 中当 height map 使用。；球面经纬度映射足以做静态天体表面，便于和普通 2D 纹理管线对接。；crater 函数可通过 cell hash + 环状距离函数生成撞击坑群。；用高度差扰动球面法线，比真正 displacement 更便宜。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#831 Space Orb / 2D 风格化行星 renderer、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#685 No Man's Starfield / 程序化星图飞行 shader、#365 Jupiter and Io / billboard 行星渲染示例

**边界与注意**

- 行星轮廓仍是完全球体，crater 只影响 shading，不改变 silhouette。
- 经纬度映射在极区会有采样拉伸。
- 热色项随时间衰减，长时间运行后画面更像冷却后的坑洼岩石行星。

### #916 Night's Backbone / 纯程序化银河生成样本

- 原站：https://www.shadertoy.com/view/fdyfDm
- 深读：[doc](../../../deep-generated/shaders/fdyfDm-Night_s_Backbone.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_galactic_backbone_kaliset）
- 技术标签：空间重复、镜像、折叠与分形距离估计、Hash、随机、噪声与 fBM、云、雾、烟与体积积分、鼠标、fBM_多层噪声、分形_空间折叠、Hash_随机、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。

**做法拆解**

这是单 Image pass，无外部纹理输入。随机性主要由 fxrand = floor(iTime / period) + iDate.z 驱动，随后派生 hash1 到 hash12，控制银河方向、旋转、色相和分形参数。 render(dir) 是核心。它沿视线做 15 层累积，每层把三维点做旋转、镜像折叠和模重复，然后执行 p = abs(p) / dot(p,p) - ... 的 Kaliset 迭代。迭代的变化量 a += abs(l - pa) 被当作星云亮度，按层数衰减后累加出细密星点和亮带。 尘埃带来自 fbm(dir.xy * 15.)，并叠加到全局 uvd.y 上，用 smoothstep 压出银河盘面。中心核光、横向亮带、灰度混合和粉紫色调都在 render() 尾部完成。mainImage() 负责屏幕坐标、宽高比和鼠标放大区域，放大时围绕鼠标点缩小 uv，相当于局部望远镜观察。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

用时间段量化随机种子，让画面周期性刷新但每段内部稳定。；Kaliset 折叠迭代可用变化量而不是最终距离来生成星点密度。；屏幕空间的 uvd 可以作为银河盘面控制变量，再由 fbm 扰动边缘。；鼠标局部缩放不需要移动相机，只需要围绕鼠标点重映射 uv。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#199 Dusty nebula 4 / 体积星云 shader、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#443 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer

**边界与注意**

- 银河结构主要是屏幕空间构图，没有真实三维星系尺度或物理散射。
- 星点和尘埃颜色是经验调色，不能直接作为天文或体渲染模型。
- iDate 参与随机种子，同一时间在不同日期会得到不同构图，做可复现实验时需要固定日期输入。

### #158 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader

- 原站：https://www.shadertoy.com/view/ldyXRw
- 深读：[doc](../../../deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、地形、山谷、沙漠与自然场景、水体与海面、高度场追踪、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。

**做法拆解**

单 Image pass，代码是一个完整的微型星球渲染器。场景先定义 planet sphere 和 atmosphere sphere，射线先与大气球相交，再在球壳内部做 terrain raymarch。地形距离 sdf_terrain_map 是球面半径加上噪声高度，水面、海岸线和地形光照都围绕球心法线计算。 云层使用 volume_sampler_t 保存吸收、透射率、颜色和 alpha。integrate_volume 按 Beer-Lambert law 更新透射率：密度越高、步长越长，透射越低；同时累积云的 radiance 与 alpha。clouds_map 用 fBM 噪声决定云密度，再用高度带 band(.2,.35,.65, cloud.height) 把云限制在大气壳的一段高度内。 render 先找到大气进入点，然后 terrain march，同时记录云层最多可以走到哪里；如果射线打到地表，就把地表颜色和云颜色按 cloud alpha 混合，并额外从地表沿局部 up 方向做少量 cloud shadow march，给地面落云影。没有命中地表时，则把背景和云层混合。

**独特亮点**

微型星球可以用“球体半径 + 高度噪声”替代平面高度场。；云层适合限定在球体外部的高度带里，而不是直接贴图到地表。；clouds_march 和 clouds_shadow_march 可以分别处理视线云和地表云影。；体积积分里同时维护 T、C、alpha，后续混合会清晰很多。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#86 Tiny Planet: Earth / 小型地球隐式表面渲染器、#289 Star Nursery / 基于 IQ Clouds 的星云育星区 shader、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理

**边界与注意**

- 单文件宏和自定义 _in/_out 风格较重，阅读成本比现代模块化 shader 高。
- 云和地形参数耦合在同一个 Image pass，想单独复用云层需要先拆出数据结构。
- 本地截图只是一帧，无法体现鼠标旋转和云层动画。

### #685 No Man's Starfield / 程序化星图飞行 shader

- 原站：https://www.shadertoy.com/view/MtcGDf
- 深读：[doc](../../../deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit_component）
- 技术标签：体素、网格遍历与离散空间、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、SDF_Raymarching、体素_网格遍历、Bloom_Glow、Hash_随机
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebula/star distribution”的参考。

**做法拆解**

代码结构为 buffer + image，复杂度为 medium。Buffer A 生成可平铺噪声纹理，Image 做 3D chunk traversal、星星/黑洞判定、星云背景和 alpha compositing。 主要技术归类应收敛为：procedural starfield、3D voxel/chunk traversal、tiling simplex noise、star cluster density texture、nebula layers、black hole ray distortion、glow sprite analytic rendering、MIT noise component。 - GLSL 行数：380 - GLSL 字节数：14864 - 主要函数名：atan2, blendColors, getDistance, getNebulaColor, getRayDirection, getStarColor, getStarGlowColor, getStarPosition, getStarToRayVector, hasBlackHole, hasStar, hsv2rgb, initialize, mainImage, mod289, move, moveInsideBox, permute, rand, snoise, taylorInvSqrt, tilingNoise - bufferReads: 0 - textureSamples: 5 - loops: 3 - noiseMentions: 6 - raymarchMentions: 0 - sdfMentio…

**独特亮点**

大规模星场不必真实生成数组；用 chunk 坐标 + hash/noise 即可按需决定是否存在星点。；Ray 在 unit grid 中逐格前进，比固定步长采样更适合稀疏星场。；星点可以解析绘制：ray 到星心距离决定核心/辉光，避免真实 sphere raymarch。；可平铺噪声 atlas 既能控制星团密度，也能生成星云层。；黑洞可以作为少量特殊 chunk，直接修改 rayDirection 来制造引力透镜感。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#831 Space Orb / 2D 风格化行星 renderer、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#749 Protoplanet / 程序 crater 行星、#365 Jupiter and Io / billboard 行星渲染示例

**边界与注意**

- 星体是解析 billboard/glow 表达，不是真正的 3D 天体材质。
- chunk traversal 上限 200 次，DRAW_DISTANCE 和阈值直接影响性能与星密度。
- Buffer A 的 simplex noise 是 MIT 组件；整体 shader 复用时仍应保留来源说明并核对作者许可。

### #821 Kepler 256o / 解析球体行星渲染样本

- 原站：https://www.shadertoy.com/view/XsjGRd
- 深读：[doc](../../../deep-generated/shaders/XsjGRd-Kepler_256o.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_kepler_planet_cc0）
- 技术标签：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、纹理采样、Bloom_Glow、Hash_随机
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。

**做法拆解**

这是单 Image pass，使用 4 个纹理输入：iChannel0 用作云/地表纹理，iChannel1 用作陆地/岩石遮罩，iChannel2 用作噪声/星点随机，iChannel3 用作银河或细节纹理。对应本地素材均已镜像在 _media/media/a/... 下。 几何不是 raymarch，而是解析射线球体求交。IntersectSphereAndRay() 返回射线与半径 1.0 的行星球、半径 1.05 的大气球的交点，并写入全局 distFromSphere。命中行星后，代码用法线生成 polar 坐标，再采样多张纹理合成云层、陆地、冰区和细节。 GetSunColor() 负责背景星空、太阳高光和银河：它用 iChannel2 的随机纹理生成 star cell，用 iChannel3 采样银河纹理。主流程中两颗恒星方向 sunDir、sunDir2 随时间绕行，并加入二元星系统的相对摆动。水面反射通过扰动 normal 后 reflect() 到背景方向，再采样太阳颜色。大气边缘使用外层球体路径长度、outer glow 和朝向太阳的散射项叠加。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture _media/media/…

**独特亮点**

行星类 shader 可先用解析球体求交，避免 SDF march 成本。；外层大气球与内层地表球分开求交，便于做 edge glow 和散射路径长度。；双恒星只需要两组随时间变化的 sun direction，就能带来明显叙事差异。；背景星空、银河和水面反射可以共用 GetSunColor() 环境函数。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#544 Black hole with accretion disk / 近似黑洞透镜 shader、#365 Jupiter and Io / billboard 行星渲染示例、#831 Space Orb / 2D 风格化行星 renderer

**边界与注意**

- polar.xy = iA.xy 覆盖了标准球面经纬坐标，更偏视觉映射而非真实 UV。
- 大气和散射是经验模型，不是物理大气渲染。
- 多张纹理强依赖素材，换素材后行星地貌和云层会明显变化。

### #59 Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader

- 原站：https://www.shadertoy.com/view/lstSRS
- 深读：[doc](../../../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、抗锯齿、Bloom_Glow、Blur_Gaussian_Bokeh、Domain Warping
- Pass/Input：pass buffer 4，image 1；input buffer 8，texture 2；预览 完整可预览

**为什么读它**

一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。

**做法拆解**

多 pass 结构。Buffer A 是主黑洞渲染，定义 ITERATIONS 200 和 TEMPORAL_AA。WarpSpace 在每一步把 ray direction 拉向奇点，近似引力透镜；GasDisc 用 torus/噪声定义吸积盘密度与颜色；Haze 给盘周围加发光雾。主循环逐步 WarpSpace、前进、采样 GasDisc/Haze，形成弯曲盘面。 Buffer B 做多 octave bloom 抓取；Buffer C/D 做横向和纵向高斯模糊；Image 用 bicubic 读取 bloom，GetBloom 分多尺度叠加，再加回主色。作者描述也强调高质量 bloom 是正确观感的关键。

**独特亮点**

黑洞视觉可用每步向奇点偏折 ray direction 近似实现。；吸积盘用 torus 距离和噪声密度组合即可建立基础形态。；高亮天体效果需要多尺度 bloom，不只是提高曝光。；temporal AA 能降低高迭代采样的颗粒感。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#240 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器、#831 Space Orb / 2D 风格化行星 renderer、#346 Sunrise on saturn / CC0 的环状行星日出 shader、#814 Orbital Flights / 太空、星云或天体视觉效果

**边界与注意**

- 引力透镜是视觉近似，不是严格相对论光线追踪。
- 没有背景星场，作者也在描述中提到未来可加。
- 多 pass bloom 对本地渲染顺序和精度较敏感。

### #86 Tiny Planet: Earth / 小型地球隐式表面渲染器

- 原站：https://www.shadertoy.com/view/lt3XDM
- 深读：[doc](../../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、高度场追踪、SDF_Raymarching、Cubemap、Bloom_Glow
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，cubemap 1；预览 完整可预览

**为什么读它**

一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。

**做法拆解**

这是多 pass 行星。Buffer A 是主行星 implicit surface ray tracer，scene/distanceEstimator 把球面高度场当作隐式表面，材质区分水、雪、沙、森林等。intersectScene 负责 raymarch，renderPlanet 做直射光、云影、环境反射和大气混合。 Buffer B 在云壳上低分辨率 raymarch，云密度来自 Common 的 cloudDensity。Buffer C 合成主行星、云和 bloom 历史，Image pass 做 bloom 模糊。Common 还定义了类型别名、hash/noise、球相交和 fbm。

**独特亮点**

球面高度场可以作为行星 SDF 的距离估计基础。；云层可以低分辨率单独 pass 渲染，再与主球体合成。；小行星/玩具星球适合夸张特征，不必追求真实比例。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#697 Type 2 Supernova / 太空、星云或天体视觉效果、#814 Orbital Flights / 太空、星云或天体视觉效果、#831 Space Orb / 2D 风格化行星 renderer、#931 Aurora Explorer [re] / 太空、星云或天体视觉效果

**边界与注意**

- 行星特征是程序噪声，不对应真实地理。
- 多 pass 合成需要稳定 buffer；单帧早期可能云层不足。
- 适合归入“程序行星/球面高度场/云壳合成”。

### #100 Interstellar / 高效的星场穿越效果

- 原站：https://www.shadertoy.com/view/Xdl3D2
- 深读：[doc](../../../deep-generated/shaders/Xdl3D2-Interstellar.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：2 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、纹理采样、色调映射、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。

**做法拆解**

单 Image pass，思路很短。代码先把每个像素变成一条朝前的 ray，然后根据 ray 的最大横向分量得到 stp，等价于沿穿过二维网格的方向步进。循环 20 次，每一步取当前 pos.xy 所在格子的噪声值作为该格子里星点的 z 偏移。 星点不是逐个对象遍历，而是“每个网格单元有一个随机 z”，时间 offset 让这些 z 值向前滚动。w 根据像素离格子中心的距离做星点形状，c 把同一颗星在 z 方向前后错出 RGB 亮度，形成轻微彩色拖影。最后只做 gamma 输出。

**独特亮点**

用“2D 网格 + 每格随机深度”替代全量星体循环，能快速生成大量星点。；星点权重可由格子内局部坐标控制，避免为每颗星保存半径。；RGB 在深度上错相可以制造廉价的速度拖影。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#472 Nebula Explained / 极短的反馈式体积星云 shader、#733 Warp Speed 2 / 太空、星云或天体视觉效果、#831 Space Orb / 2D 风格化行星 renderer、#113 Supernova remnant / 超新星残骸体积云渲染器

**边界与注意**

- 作者也说明这种做法会有网格/采样伪影。
- 不是物理星空或黑洞渲染，标题更多是氛围命名。
- 依赖噪声纹理输入，纯函数复现时需要替换随机源。

### #199 Dusty nebula 4 / 体积星云 shader

- 原站：https://www.shadertoy.com/view/MsVXWW
- 深读：[doc](../../../deep-generated/shaders/MsVXWW-Dusty_nebula_4.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、解析几何求交、键盘、麦克风_摄像头、纹理采样、色调映射、Hash_随机
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。

**做法拆解**

SpiralNoiseC 是主要噪声来源：它反复叠加旋转后的 sin/cos 波，并用 abs 做 ridged look，能产生丝状、螺旋状的尘埃纹理。NebulaNoise 把中尺度 spiral noise、大尺度扰动和 3D spiral noise 组合成密度场，map 返回当前点的云体密度。 主函数先用 RaySphereIntersect 限定星云体积，再沿射线做体积采样。computeColor 根据密度和半径混合中心高亮色与边缘暗尘埃色，背景星点和 filmic tonemap 负责宇宙环境与曝光控制。键盘 1/2/3 还能改变缩放距离。

**独特亮点**

星云丝状结构可以由旋转 sin/cos 噪声叠加得到，不一定要昂贵 hash noise。；用球体相交限制体积采样范围，能减少无效步进。；密度和半径共同决定颜色，可以形成中心亮、边缘暗的宇宙云团。；背景星点很小，但能显著增强尺度感。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#697 Type 2 Supernova / 太空、星云或天体视觉效果、#113 Supernova remnant / 超新星残骸体积云渲染器、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#916 Night's Backbone / 纯程序化银河生成样本

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要遵守非商业/相同方式共享。
- 它是艺术化星云，不是物理天体模拟。
- 体积步进和高亮 tonemap 参数强相关，换色调容易过曝或变灰。

### #289 Star Nursery / 基于 IQ Clouds 的星云育星区 shader

- 原站：https://www.shadertoy.com/view/XsfGzH
- 深读：[doc](../../../deep-generated/shaders/XsfGzH-Star_Nursery.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、解析几何求交、SDF_Raymarching、音乐 FFT、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 2，musicstream 1，volume 1；预览 媒体缺失

**为什么读它**

一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。

**做法拆解**

源码说明它从 IQ 的 Clouds 基础改成 Star Nursery。fbm 用 3D noise 叠加多层云密度，map 把 0.01-p.y 与 fBm 结合成体密度，并把颜色在暖橙和深紫之间混合，再用 pow(abs(.95-f),26.) 制造亮星/高密度发光点。 raymarch 沿相机射线最多 130 步累积体积颜色和 alpha，步长随距离增加，提前在 alpha 足够或超出 y 范围时停止。主函数再生成背景天色、太阳方向高光和星点，最后把体积云按 alpha 混入背景。整体是“云层体积 march + 星点背景 + 强调色”的星云改写。

**独特亮点**

云体积算法可以通过调色和星点后期转成星云视觉。；pow(abs(target-noise), high) 能从连续噪声中提取稀疏亮点。；体积 march 的 alpha early exit 对厚云/星云非常有效。；背景星点最好在射线方向空间生成，避免随屏幕固定。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#697 Type 2 Supernova / 太空、星云或天体视觉效果、#113 Supernova remnant / 超新星残骸体积云渲染器、#199 Dusty nebula 4 / 体积星云 shader、#443 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 明确基于 IQ 的 Clouds，需要保留派生来源。
- 物理上不是真实恒星形成模拟，主要是艺术化体积云。

### #365 Jupiter and Io / billboard 行星渲染示例

- 原站：https://www.shadertoy.com/view/XXjSRc
- 深读：[doc](../../../deep-generated/shaders/XXjSRc-Jupiter_and_Io.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、Bloom_Glow、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass buffer 2，common 1，image 1；input texture 5，buffer 3；预览 完整可预览

**为什么读它**

一个 billboard 行星渲染示例。它先在 buffer 中用低分辨率调色表、噪声 mask 和 curl-like 速度场生成会流动的 Jupiter 云带，再把该纹理投影到屏幕圆盘恢复的球面上，同时渲染 Io、星空、星云和大气辉光。

**做法拆解**

这是 Common + Buffer A/B + Image 的 billboard planet 技法演示。Common 中内嵌两张 16x16 Jupiter 调色表，并提供 smoothstep 过滤采样、simplex noise 和 Quake 风格 lava UV 扰动。Buffer A 生成 Jupiter 动态纹理：用噪声 mask 在两张 Jupiter 调色表之间混合，再叠加两组由噪声导数构造的旋涡速度场，把上一帧纹理按 combinedVelocity 回采样，形成行星云层的反馈流动。 Buffer B 是 sharpen pass，用中心减四邻域的方式增强纹理细节。Image pass 不是 raymarch 真球，而是用 generateSphereSurfaceWithMask 从屏幕圆盘恢复球面法线，再 generateSphericalUV 把 Buffer A/B 的 Jupiter 动态纹理投影到球面上。Io 使用静态纹理，星空和 nebula 使用外部 texture。大气层由 Fresnel/halo 计算，最后叠加红橙色 overlay。

**独特亮点**

远景行星不一定要真 3D 几何，屏幕圆盘恢复球面法线就足够。；行星云带可用上一帧反馈加噪声导数速度场产生缓慢流动。；内嵌小调色表配合 smoothstep filtering，可以避免依赖大贴图。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#685 No Man's Starfield / 程序化星图飞行 shader、#831 Space Orb / 2D 风格化行星 renderer、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader

**边界与注意**

- 是固定构图的 billboard 插画，不适合近距离绕行星飞行。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #371 [NV15] Impact / 包含自生成音频的行星撞击短片

- 原站：https://www.shadertoy.com/view/ltj3zR
- 深读：[doc](../../../deep-generated/shaders/ltj3zR-_NV15_Impact.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 封顶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线、复刻、致敬、完整 demo 与工程案例、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、Bloom_Glow、fBM_多层噪声
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。

**做法拆解**

这是一个音画同步 shader。Image pass 的主场景是一个带噪声位移的大行星和一个小行星/撞击体。sdPlanet 在 sphere SDF 上叠 triNoise 和 sin 扰动，map 把主行星和 planet 位置的小球做 union。timeInLoop 控制小行星绕行、接近和撞击；doCamera 按 loop 时间移动相机，接近撞击时额外 sweep 和 shake。 体积气氛由 overlayFog 沿射线做 20 步采样，接近行星表面时累积橙色 corona，接近小行星方向时叠 HSV 噪声雾。撞击前 impactLU 数组手写了 IMPACT 文字的像素坐标，impact 函数用小方块拼出标题并淡出到白色。Sound pass 自己合成音乐：chime、bass、chord、noise explosion 和 final tone 按同一 loop 时间淡入淡出。

**独特亮点**

Shadertoy 的 sound pass 可以和 image pass 共用同一套 loop 时间参数，形成真正同步的短片。；手写小型文字 lookup 适合在 shader 内做标题，不需要字体纹理。；行星日冕可以用距离场外的体积采样，而不必建真实粒子。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#544 Black hole with accretion disk / 近似黑洞透镜 shader、#555 Awesome star / 程序化恒星 shader、#61 Main Sequence Star / 音乐响应的程序化恒星、#38 Simplicity Galaxy / 音乐响应的分形星云 shader

**边界与注意**

- 未见明确授权条款，且代码综合了多位作者帮助/片段，先作为个人理解和技术索引资料保留。
- 静态截图无法体现它的叙事时间线和声音设计。

### #494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader

- 原站：https://www.shadertoy.com/view/llj3zV
- 深读：[doc](../../../deep-generated/shaders/llj3zV-Gas_Giant_.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、Cubemap、鼠标、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。

**做法拆解**

单 Image pass，输入一张纹理作为条带色源。相机由 doCamera 构造 look-at 矩阵，默认绕单位球缓慢旋转，也可由鼠标控制。doCastSphere 做解析 ray-sphere 求交，命中单位球后用法线位置生成球面 UV：atan(pos.x,pos.z) 和 asin(pos.y)。 行星材质在 doMaterial 中完成。map 把球面 UV 拉成横向条带，field 用 3D noise 的有限差分生成类似流场的二维位移，distort 多次沿流场迭代扰动坐标，再采样纹理颜色并乘以 fbm，得到流动的大气带。doLighting 使用星光方向做 diffuse，并在背光边缘叠加类似 forward scattering 的高光。背景用方向向量投影到近似 cubemap 平面，再多轮旋转/噪声生成星点；主星和 lens flare 由屏幕空间距离函数补上。

**独特亮点**

对规则球体优先用解析求交，性能和边缘稳定性都比 SDF marching 好。；用 noise 有限差分当作二维流场，可以把普通纹理扭成类似气体涡旋的条带。；背光边缘项 pow(1-ndr,10) 很适合给行星加薄大气轮廓。；背景星点可以从 ray direction 直接投影，避免额外 cubemap 资源。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#821 Kepler 256o / 解析球体行星渲染样本、#544 Black hole with accretion disk / 近似黑洞透镜 shader、#443 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer、#685 No Man's Starfield / 程序化星图飞行 shader

**边界与注意**

- 行星云带依赖输入纹理，换资源后色相和细节会显著变化。
- 球体没有真实体积大气，边缘辉光是经验项。
- lens flare 是屏幕空间装饰，遮挡关系只做了很粗略的判断。

### #527 Cartoon Galaxy / 可调参数的体积卡通星系

- 原站：https://www.shadertoy.com/view/4lGGRG
- 深读：[doc](../../../deep-generated/shaders/4lGGRG-Cartoon_Galaxy.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、SDF_Raymarching、鼠标、纹理采样、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。

**做法拆解**

两 pass。Buffer A 只做 slider 管理：sliderVal 默认存四个参数，SLIDER_init 从 self-feedback 的 (0,0) 像素恢复旧值，并在鼠标落入右上控件区域时更新对应 slider。SLIDER_drawAll 负责绘制四条竖向 slider，并把 slider 值写回首像素。 Image pass 读取 Buffer A 到 sliderVal，如果当前像素在 slider 区域则叠加 UI。星系主体基于 Duke 的 Dusty nebula 思路。spiralArm 在 xz 平面计算角度、半径、对数半径，用 fract(.5*(a-lr*loop)/pi) 形成螺旋臂距离，再用 fbmdust 从噪声纹理中扰动径向 blur。dfGalaxy 取两组互相旋转的 spiral arm 的最小距离。 主函数构造相机，先求 ray 与球体和薄盒的交区，只在星系体积内 march。循环最多 100 步，map 返回距离和 id；距离小于阈值时根据 h-d 计算局部密度，computeColor 按密度、半径和 id 给星核、边缘和尘埃上色，并用 alpha 累积。中心点光按距离平方衰减叠加，最后加背景 vignette 和 slider overlay。

**独特亮点**

简单 UI 状态可以存在 feedback buffer 的首像素，Image pass 再读取控制渲染参数。；螺旋星系适合用角度减对数半径的周期函数生成旋臂距离。；先求 ray 与包围球/薄盒交区，再在体积内 march，能减少空域采样。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#814 Orbital Flights / 太空、星云或天体视觉效果、#697 Type 2 Supernova / 太空、星云或天体视觉效果

**边界与注意**

- slider 交互在本地截图中只显示默认值，没有系统验证鼠标拖动。
- 体积密度是视觉模型，不模拟真实星系动力学或物理散射。

### #544 Black hole with accretion disk / 近似黑洞透镜 shader

- 原站：https://www.shadertoy.com/view/tsBXW3
- 深读：[doc](../../../deep-generated/shaders/tsBXW3-Black_hole_with_accretion_disk.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、纹理、Cubemap、视频与外部媒体、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、鼠标、纹理采样、抗锯齿、Bloom_Glow
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个近似黑洞透镜 shader。它在循环中持续把射线朝黑洞中心弯曲，遇到盘面时分层采样噪声吸积盘，并把逃逸射线与星云背景混合。

**做法拆解**

单 Image pass。代码不是广义相对论精确求解，而是用迭代弯曲 ray 近似黑洞透镜和吸积盘。 背景 background(ray) 根据射线方向选择 uv 平面，用 value noise 的高次幂生成星点，再叠加 iChannel0 星云纹理。星点颜色按另一个噪声在暖色和蓝色之间混合。 吸积盘由 raymarchDisk(ray, zeroPos) 渲染。函数从穿过 y=0 平面的附近位置出发，沿 ray 分 12 层采样。盘面纹理用角度和半径方向的 value noise 生成，intensity 控制盘层厚度，distMult 限制内外半径。parallel 估计射线与盘旋转方向的关系，并转成 redShift 权重，近似多普勒偏色和亮度变化。 主循环最多 20 组、每组 6 小步推进。每小步计算到黑洞中心的距离，限制步长，并用 bendForce = stepDist * invDistSqr * _Size * .625 把 ray 朝中心拉弯。若距离小于阈值，视为被黑洞吞入；若超过远界，混合背景；若接近 y=0，则调用吸积盘采样并累积 alpha。沿途还按 invDistSqr^2 加入白色 glow。 最后做 pow(col.rgb, vec3(0.6)) 提亮。AA 默认 1，可调到 2 增加质量。

**独特亮点**

黑洞视觉可用 ray -= force * pos 的迭代弯曲近似，不必一开始就实现完整物理。；吸积盘适合沿穿盘位置做多层 alpha 合成，内外半径用 smooth clamp 控制。；用射线与盘切向方向的点积可以快速模拟一侧更亮的相对论式偏色。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#821 Kepler 256o / 解析球体行星渲染样本、#371 [NV15] Impact / 包含自生成音频的行星撞击短片、#365 Jupiter and Io / billboard 行星渲染示例

**边界与注意**

- 物理是艺术近似，事件视界、红移和光线路径不精确。
- 背景星云依赖输入纹理；没有纹理时只剩噪声星点和盘面。

### #555 Awesome star / 程序化恒星 shader

- 原站：https://www.shadertoy.com/view/4lfSzS
- 深读：[doc](../../../deep-generated/shaders/4lfSzS-Awesome_star.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、Bloom_Glow、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化恒星 shader。它用动画 4D 噪声塑造发光球壳，用角向噪声生成日冕射线，再把巨大背景球上的噪声当成星云空间，形成明亮核心、火焰表面和辐射光环。

**做法拆解**

单 Image pass，主体是噪声球壳和日冕射线的组合。代码包含一大段注释掉的 Unity SunShader 版本，实际运行的是 GLSL 版星体生成器。noise4q 是向量化 4D value noise，用 vec4(p, time) 做动画，支撑恒星表面的时间变化。 noiseSpere 先求射线与球的交点，再在球面附近多层采样噪声。它把交点方向、球半径和动画参数映射到不同尺度的噪声，叠加出核心表面和外层火焰。主函数中 s1/s2 是两套星体层：一层偏黄白，另一层偏红紫，并通过略不同半径和强度混合。 ring 和 ringRayNoise 负责日冕。前者按射线到球心的最近距离给出基础光环，后者把射线投影到星体周围的平面，用角向噪声和距离衰减生成放射状光芒。主函数还在核心外扣掉一圈暗带，让表面与日冕之间有层次。 背景由 noiseSpace 处理：射线与巨大球体相交后，在方向空间里采样噪声，混出红、蓝、黄的星云色。鼠标/时间旋转矩阵会改变视角，使恒星纹理和背景都有缓慢运动。

**独特亮点**

球体表面效果不一定要 raymarch，射线球解析交点加球面噪声就能做出星体。；4D 噪声把时间作为一维输入，比简单平移噪声更适合做火焰流动。；日冕可以在射线垂直于视线的投影平面里按角度生成射线。；在核心与外环之间加入暗带，可显著提高星体层次。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#697 Type 2 Supernova / 太空、星云或天体视觉效果、#113 Supernova remnant / 超新星残骸体积云渲染器、#853 Starship_reentry / 太空、星云或天体视觉效果、#199 Dusty nebula 4 / 体积星云 shader

**边界与注意**

- 恒星是视觉模型，不模拟真实等离子体或散射。
- 高亮主要靠直接叠加，缺少独立 bloom pass。
- 背景空间与前景恒星共享风格化噪声，复用到真实天文场景时需要重新调色。

### #697 Type 2 Supernova / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/lsyXDK
- 深读：[doc](../../../deep-generated/shaders/lsyXDK-Type_2_Supernova.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、键盘、麦克风_摄像头、音乐 FFT、Bloom_Glow
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Type 2 Supernova 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：255 - GLSL 字节数：7436 - 主要函数名：RaySphereIntersect, Sphere, SpiralNoiseC, ToneMapFilmicALU, VolumetricExplosion, computeColor, fbm, mainImage, map, noise - bufferReads: 0 - textureSamples: 5 - loops: 2 - noiseMentions: 15 - raymarchMentions: 1 - sdfMentions: 2 - lightingMentions: 1 - derivativeMentions: 0 Pass …

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#814 Orbital Flights / 太空、星云或天体视觉效果、#86 Tiny Planet: Earth / 小型地球隐式表面渲染器、#831 Space Orb / 2D 风格化行星 renderer、#113 Supernova remnant / 超新星残骸体积云渲染器

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg

### #831 Space Orb / 2D 风格化行星 renderer

- 原站：https://www.shadertoy.com/view/4fsXDj
- 深读：[doc](../../../deep-generated/shaders/4fsXDj-Space_Orb.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_stylized_space_orb）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、抗锯齿、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个 2D 风格化行星 renderer。Buffer A 用球面坐标、domain-warped FBM、分层阈值和云影生成 toon planet；Image pass 做 blur glow、暗角、ACES 和噪声，得到发光太空球体。

**做法拆解**

这是 Common + Buffer A + Image 的风格化行星 shader。Common 提供 hash/voronoi、value noise、FBM、blur 和 ACES tone mapping。Buffer A 负责生成行星主体：屏幕坐标先被映射到近似 sphere coords sp，鼠标拖动时通过偏移 spm 改变采样区域。wn() 是 domain-warped FBM，分别生成 terrain noise、cloud noise 和 cloud shadow noise。 地表颜色通过阈值和 smoothstep 分层：深海、浅海、陆地、植被等都是根据 posterized terrain 值混合。云层通过 coverage 阈值叠到地表上，并用略微偏移的 cs 做云影。球外使用 Voronoi 生成星点，球边缘叠加蓝色 atmosphere / outer glow，另一侧用距离场做阴影和高光。Image pass 读取 Buffer A，按性能等级叠加两层 blur 做 glow，加入 vignette、色彩强化、ACES tone mapping，并用 iChannel1 纹理添加细噪声。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d…

**独特亮点**

对行星贴图做 posterize/floor，可以快速得到 toon 地貌。；云层和云影用同一噪声的偏移采样，能低成本制造厚度感。；2D sphere coordinate mapping 足以做风格化行星，不必完整 3D raymarch。；后处理 blur + atmosphere mask 是塑造太空发光边缘的关键。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#685 No Man's Starfield / 程序化星图飞行 shader、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#749 Protoplanet / 程序 crater 行星

**边界与注意**

- 行星几何是屏幕空间近似，不能真实改变轮廓或支持复杂相机。
- 鼠标旋转本质是采样偏移，不是完整球面姿态控制。
- 噪声纹理只作为细节后处理，不提供真实星图或地貌数据。

### #931 Aurora Explorer [re] / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/4dtSzX
- 深读：[doc](../../../deep-generated/shaders/4dtSzX-Aurora_Explorer_re_.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Aurora Explorer [re] 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、volumetric rendering。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 self-feedback buffer + image，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：336 - GLSL 字节数：11053 - 主要函数名：ROSA, csqr, getAcceleration, getValue, linearAngle, mainImage, map, raymarch, rotateXY, traceScene, vRotateY - bufferReads: 0 - textureSamples: 12 - loops: 2 - noiseMentions: 1 -…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#814 Orbital Flights / 太空、星云或天体视觉效果、#527 Cartoon Galaxy / 可调参数的体积卡通星系、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#697 Type 2 Supernova / 太空、星云或天体视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_/thumbnail.jpg

### #7 Star Nest / 体积化的 kaliset 分形星云 shader

- 原站：https://www.shadertoy.com/view/XlfGRj
- 深读：[doc](../../../deep-generated/shaders/XlfGRj-Star_Nest.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、云、雾、烟与体积积分、SDF_Raymarching、鼠标、分形_空间折叠、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。

**做法拆解**

单 Image pass，无外部输入。代码顶部参数非常关键： - iterations 17 - volsteps 20 - formuparam - darkmatter - distfading - saturation 主循环分两层：外层沿视线做 volsteps 体积采样，内层对点做折叠/迭代公式，累积 a 作为亮度和密度。darkmatter 抑制靠近相机的过亮部分，distfading 让远处渐弱，最后按饱和度混合颜色。

**独特亮点**

外层 raymarch + 内层分形迭代，是星云/尘埃场的高性价比结构。；darkmatter 这种参数可以人为压暗近处密度，避免画面糊成一团。；把亮度累积和颜色饱和度分开调，容易得到天文照片感。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#916 Night's Backbone / 纯程序化银河生成样本、#199 Dusty nebula 4 / 体积星云 shader、#527 Cartoon Galaxy / 可调参数的体积卡通星系

**边界与注意**

- 没有真实天体物理，只是视觉上像星云。
- 结构高度参数化，换参数会从星云变成抽象噪声。

### #234 Pegasus Galaxy / 4k intro 风格的银河生成 shader

- 原站：https://www.shadertoy.com/view/lty3Rt
- 深读：[doc](../../../deep-generated/shaders/lty3Rt-Pegasus_Galaxy.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、性能、压缩表达、Code Golf 与 Demoscene 技巧、音乐 FFT、CRT_Glitch_扫描线、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染、依赖音频
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个 4k intro 风格的银河生成 shader。它用多层 fbm、星点高次阈值、螺旋盘密度和后期噪声合成出明亮星系核心、灰蓝旋臂和紫红宇宙背景，适合学习 procedural galaxy 背景的分层方法。

**做法拆解**

代码提供 2D/3D noise、fbmslow 和 fbm。mainImage 从相机方向构造空间位置 cpos，先用高次幂 fbm 生成星点和背景星云，再分多层沿星系盘累积云状密度。核心区域用更强的噪声幂和颜色增益变亮，外侧螺旋盘用随半径和角度变化的密度形成旋臂。 输入包含 musicstream，作者说明它来自 Pegasus 4k intro。代码尾部还带有类似老电视/扫描线的噪声和亮度处理，使画面有 demoscene 质感。

**独特亮点**

星点可以用噪声的高次幂阈值化生成，越高次越稀疏锐利。；银河盘适合分为背景星云、盘面尘埃、核心高光和细星点多层叠加。；用不同频率的 fbm 控制大云雾和小颗粒，能避免单尺度噪声感。；适当的扫描线/噪声后期能强化 demoscene 画面气质。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#289 Star Nursery / 基于 IQ Clouds 的星云育星区 shader、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#113 Supernova remnant / 超新星残骸体积云渲染器、#81 galaxy3 / 二维程序化旋涡星系

**边界与注意**

- 来源是 Pegasus 4k Intro 的 galaxy shader，复用前需要确认该 intro/code 的授权边界。
- 视觉目标是艺术化星系，不是天体物理模拟。
- musicstream 输入在本地截图中只是 pass 依赖，文档暂未验证音频驱动对画面的影响。

### #346 Sunrise on saturn / CC0 的环状行星日出 shader

- 原站：https://www.shadertoy.com/view/DldXDX
- 深读：[doc](../../../deep-generated/shaders/DldXDX-Sunrise_on_saturn.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射、法线_阴影_AO
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个 CC0 的环状行星日出 shader。它用球体相交、环平面相交和简单折射/反射模拟行星边缘与大气辉光，用多频 sine 生成土星环纹和阴影，再通过 ACES 与旋转方向 blur 做出金色科幻日出。

**做法拆解**

这是 Buffer A + Buffer B + Image。Buffer A 做基础空间几何：raySphere2 求行星球体相交，rayPlane 求环平面相交。planet 用球体厚度近似大气/折射，混合反射天空和穿过行星边缘的 refracted sky；rings 在倾斜平面上按半径用多组 sine 生成环纹，并用行星遮挡太阳方向来做环上的阴影。 Buffer B 是后期：先减一点偏色，用 ACES 近似 tone mapping，再用 dblur 做 30 次旋转采样的方向性 blur，制造太空中并不物理但很漂亮的“雾状环光”。Image pass 只对 Buffer B 做 sqrt/gamma。源码描述标注 CC0。

**独特亮点**

行星环可以作为倾斜平面处理，半径函数负责环带纹理和宽度裁切。；行星遮挡太阳方向的 sphere intersection 能给环带提供简单可信的阴影。；真实太空没有雾状 blur，但艺术后期能显著提升科幻图像的冲击力。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#831 Space Orb / 2D 风格化行星 renderer、#240 Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#931 Aurora Explorer [re] / 太空、星云或天体视觉效果

**边界与注意**

- Buffer B 使用了若干外部小函数，作者在注释中分别标明 WTFPL/MIT/Unknown 来源。
- 物理大气和环粒子都很简化，重点是画面构图和后期。

### #373 Stars and galaxy / CC0 的程序星空与银河背景 shader

- 原站：https://www.shadertoy.com/view/stBcW1
- 深读：[doc](../../../deep-generated/shaders/stBcW1-Stars_and_galaxy.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、坐标系统、时间驱动与调色、纹理采样、色调映射、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的程序星空与银河背景 shader。它用球面天空坐标、hash 星点、fbm 星云和 ACES 调色组合出带经纬网格、星团和大气渐变的天文视觉，可作为无贴图太空背景和星图式 UI 的参考。

**做法拆解**

代码是单 pass 纯程序生成。stars 与 hash/noise 负责大量点状恒星，galaxy 和 fbm 叠出右侧的尘埃带与亮核，sky 组合大气渐变、月球/行星遮挡和网格投影。toSpherical、raySphere、grid 说明它不是简单贴图，而是把屏幕射线映射到球面或天空坐标后再着色。 调色上使用 blackbody、hsv2rgb 和 aces_approx，把星点冷暖、银河亮核和最终曝光压到比较自然的范围。原描述标了 CC0，适合作为可学习的程序星空背景模板。

**独特亮点**

球面坐标适合做全天空星图、圆顶投影和行星边缘。；hash 星点与 fbm 星云分层，可以同时表现清晰恒星和弥散星尘。；黑体/HSV/ACES 组合能让高亮星体不过度死白。；经纬网格叠加可以把普通星空变成更有信息感的观测界面。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#113 Supernova remnant / 超新星残骸体积云渲染器、#81 galaxy3 / 二维程序化旋涡星系、#916 Night's Backbone / 纯程序化银河生成样本、#685 No Man's Starfield / 程序化星图飞行 shader

**边界与注意**

- 这是艺术化星空，不追求真实星表或物理尺度。
- 网格线会明显占画面，做纯背景时可能需要关闭或弱化。
- 单帧足以判断主体，但时间变化和交互价值较弱。

### #443 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer

- 原站：https://www.shadertoy.com/view/MdtGRl
- 深读：[doc](../../../deep-generated/shaders/MdtGRl-Protoplanetary_disk.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、键盘、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个圆柱包围内的体积尘埃盘 renderer。它用噪声扰动的扁平 disk SDF 作为密度源，沿射线累积尘埃颜色和中心恒星光，生成斜视原行星盘与星空背景。

**做法拆解**

单 Image pass，输入噪声纹理和 keyboard。pn 通过纹理噪声实现 iq 风格 3D noise，fpn 叠加几层噪声。Disk 定义扁平盘状距离，Ring 定义细环，map 把盘面距离、环和旋转噪声通过 smin 混合成尘埃密度场。 主渲染先用 Raycylinderintersect 把 ray 限定到一个包围 cylinder，避免在空宇宙里浪费步数。随后最多 56 步 raymarch：当 d < 0.1 时计算局部密度 ld，在 DENSE_DUST 下还沿中心方向比较 map(pos + 0.2*stardir) 增强内部遮蔽感。颜色由 computeColor(td, radius) 根据累计密度和半径生成，中心点光按 1 / r^3 加入，背景用噪声生成星点。

**独特亮点**

对局部体积目标先做 cylinder/sphere 包围相交，能显著减少空步进。；盘面密度可由扁平 SDF 加噪声扰动得到，比完整流体模拟简单。；根据累计密度和半径双变量映射颜色，能同时表达遮蔽和中心热光。；Dithering 步长扰动可以减少体积 banding，并增加尘埃颗粒感。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#697 Type 2 Supernova / 太空、星云或天体视觉效果、#113 Supernova remnant / 超新星残骸体积云渲染器、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#916 Night's Backbone / 纯程序化银河生成样本

**边界与注意**

- License 是 CC BY-NC-SA 3.0，公开复用需过滤。
- 体积密度是艺术化近似，不是天体物理模拟。
- keyboard 只控制 zoom，当前静态截图不覆盖交互视角。

### #113 Supernova remnant / 超新星残骸体积云渲染器

- 原站：https://www.shadertoy.com/view/MdKXzc
- 深读：[doc](../../../deep-generated/shaders/MdKXzc-Supernova_remnant.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、解析几何求交、键盘、麦克风_摄像头、纹理采样、色调映射、fBM_多层噪声
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。

**做法拆解**

单 Image pass 的球形体积云。RaySphereIntersect 先把采样限制在一个大球体内，避免全空间无效 march。密度由 NebulaNoise 产生：它把一个盘状衰减项、fbm 纹理噪声和 SpiralNoiseC 螺旋噪声叠加，形成残骸的丝状、卷曲、放射结构。 主循环沿射线在球内步进，采样 map 得到密度，并用 computeColor 按密度和半径给介质上色：中心偏亮白，外缘偏橙红/暗尘。代码还从键盘输入读取几个键值调整相机距离，并在末尾做 filmic tonemapping。描述中提到它基于 Dusty nebula 4，并额外给 filaments 加 emission light。

**独特亮点**

用球相交限定体积 march 范围，是星云/云团类 shader 的基础优化。；螺旋噪声适合制造丝状、旋卷、放射的 nebula 结构。；密度和半径双变量调色能区分核心、外缘和暗尘。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#697 Type 2 Supernova / 太空、星云或天体视觉效果、#199 Dusty nebula 4 / 体积星云 shader、#289 Star Nursery / 基于 IQ Clouds 的星云育星区 shader、#443 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer

**边界与注意**

- 不是物理超新星残骸模拟，缺少真实冲击波和光谱模型。
- 基于其他 nebula shader 改造，后续应在数据库里标注衍生来源。
- 动画较弱，作者描述也提到还在思考如何 animate。

### #472 Nebula Explained / 极短的反馈式体积星云 shader

- 原站：https://www.shadertoy.com/view/DlySDD
- 深读：[doc](../../../deep-generated/shaders/DlySDD-Nebula_Explained.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 案例，优先级 89
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、SDF_Raymarching、纹理采样、色散_RGB Shift、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1，volume 1；预览 完整可预览

**为什么读它**

一个极短的反馈式体积星云 shader。它把 volume 噪声与 dot(sin(pos), cos(pos.yzx)) 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

两 pass：Image 只显示 Buffer A，color = texture(iChannel0, coord/res.xy)。Buffer A 才是主体，它有三个输入：上帧 Buffer A、一个 volume 噪声、一个 2D 随机纹理。开头 color = vec4(0, texture(iChannel0, coord/res.xy)/.7) 把上帧内容衰减并错位到后续通道，用很少代码制造 chromatic feedback。 主循环固定 100 步。每步用随机纹理给起点加一点抖动，沿视线 dir 取样 pos，再用 pos.xz *= mat2(cos(iTime*.1 + asin(vec4(0,1,-1,0)))) 做紧凑的 y 轴旋转。亮度累积到红通道：分母是 abs(texture(iChannel1,pos*.1).r + dot(sin(pos), cos(pos.yzx)))，也就是 3D 噪声体加 gyroid-like 三角周期场，越接近零越亮。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/色散_RGB Shift 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

code-golf 场景常把“噪声 + gyroid + 反比分母”压成一行来生成高亮丝状体积。；反馈 buffer 不只用于累积，也能通过通道错位产生低成本色差。；随机纹理抖动起点能减轻固定步长 raymarch 的条纹。；文档整理时要把本地 renderer 能力和原 Shadertoy 输入类型分开记录。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#527 Cartoon Galaxy / 可调参数的体积卡通星系、#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#814 Orbital Flights / 太空、星云或天体视觉效果

**边界与注意**

- 历史预览图为黑屏；当前本地 renderer 已有 volume atlas 支持，但本条还需要重新渲染确认。
- 代码高尔夫写法可读性低，很多构造依赖 GLSL 构造器和隐式类型细节。
- 画面强依赖外部 3D volume 噪声，不能仅靠源码完整复现。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/色散_RGB Shift 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理

- 原站：https://www.shadertoy.com/view/Ms3czX
- 深读：[doc](../../../deep-generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、键盘、音乐 FFT、纹理采样
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

galaxy spirals: ellipmod +Perlin 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、volumetric rendering、temporal feedback / accumulation、simulation / iterative state。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 self-feedback buffer + image，复杂度为 medium。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。 - GLSL 行数：86 - GLSL 字节数：3135 - 主要函数名：T, mainImage, t - bufferReads: 3 - textureSamples: 1 - loops: 1 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:buffer /media/previz/buffer00.pn…

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#527 Cartoon Galaxy / 可调参数的体积卡通星系、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#831 Space Orb / 2D 风格化行星 renderer

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin/thumbnail.jpg

### #31 [NV15] Space Curvature / 空间弯曲主题的科幻 shader

- 原站：https://www.shadertoy.com/view/llj3Rz
- 深读：[doc](../../../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、SDF 基元、布尔组合与 Raymarching、解析几何求交、SDF_Raymarching、Sound Pass 合成声音、纹理采样、Bloom_Glow、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1，sound 1；input texture 3；预览 完整可预览

**为什么读它**

一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。

**做法拆解**

Image pass 加一个 Sound pass。Image 里有两套求交：球体用解析 shpIntersect raytrace，弯曲网格平面用 rayMarch 在 map 距离场中推进。sphDistance、sphSoftShadow、sphNormal 是 IQ 的球体辅助函数，用来做行星交点、软阴影和大气距离。 背景通过 fancyCube 从 2D texture 采样构造近似 cube lookup，再叠加 voronoi 星点和雾状星云。球体表面也不是模型贴图，而是从 texture 噪声中混出陆地、云层和边缘大气。网格的弯曲来自 map 中对球体距离/平面的组合：靠近球体时平面高度被压弯，raymarch 后再画线格和光晕。 代码还实现了 mainVR，说明它面向 NV15/VR 展示，能从 VR ray origin/ray dir 渲染同一场景。

**独特亮点**

球体这类简单几何用解析求交，复杂形变平面再交给 raymarch。；网格线可以在变形曲面命中后用局部坐标画出来。；大气辉光可用视线到球体的距离做解析近似，不必体积积分。；mainVR 可以让 Shadertoy 作品保留 VR 渲染路径。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#821 Kepler 256o / 解析球体行星渲染样本、#86 Tiny Planet: Earth / 小型地球隐式表面渲染器、#494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#572 Dying Universe / 解析星点和反射地面的宇宙粒子 shader

**边界与注意**

- 空间弯曲是视觉比喻，不是广义相对论物理模拟。
- 背景和星球细节依赖噪声/纹理采样，不是真实天体数据。
- 声音 pass 很小，主要是伴随氛围，不影响图像结构。

### #81 galaxy3 / 二维程序化旋涡星系

- 原站：https://www.shadertoy.com/view/Xsl3zX
- 深读：[doc](../../../deep-generated/shaders/Xsl3zX-galaxy3.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、键盘、纹理采样、Value_Perlin_Simplex 噪声、体积渲染、依赖外部媒体、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个二维程序化旋涡星系。它用极坐标和对数螺旋构造旋臂，用指数函数控制星盘和核心密度，再把旋臂密度波、拉伸尘埃噪声和星点叠加成接近天文照片的旋涡银河。

**做法拆解**

单 Image pass。坐标先转极坐标，shear = 2.*log(rho) 形成对数螺旋扭曲。星系盘用 exp(-r*r) 控制密度，中心 bulge 也用指数衰减。phase = NB_ARMS*(ang-shear) 生成旋臂密度波，再用 ang = ang - COMPR*cos(phase) 压缩星臂。 noise 通过多层旋转纹理噪声产生气体/尘埃，且会按 spires 修正拉伸后的密度。键盘输入可切换显示层，星点大小还会根据分辨率调整。

**独特亮点**

对数螺旋 log(rho) 是星系旋臂的核心坐标变换。；密度波压缩比直接画螺旋线更自然。；尘埃噪声应沿旋臂拉伸，并按变换导数修正亮度。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#199 Dusty nebula 4 / 体积星云 shader、#697 Type 2 Supernova / 太空、星云或天体视觉效果、#373 Stars and galaxy / CC0 的程序星空与银河背景 shader、#113 Supernova remnant / 超新星残骸体积云渲染器

**边界与注意**

- 作者也说明旋臂并不真实旋转，是视觉错觉。
- 是 2D 天体图像，不支持相机绕飞。
- 依赖纹理噪声和键盘切换层，批量截图只展示默认模式。

### #160 Galaxy of Universes / 极简的分形星系 shader

- 原站：https://www.shadertoy.com/view/MdXSzS
- 深读：[doc](../../../deep-generated/shaders/MdXSzS-Galaxy_of_Universes.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_fractal_galaxy_energy_accumulation）
- 技术标签：空间重复、镜像、折叠与分形距离估计、音频、鼠标、键盘与交互控制、音乐 FFT、分形_空间折叠、体积渲染、依赖音频、依赖外部媒体、缺失媒体资源
- Pass/Input：pass buffer 1，image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个极简的分形星系 shader：它沿屏幕伪深度模拟 90 层采样，在每层反复执行绝对值折叠和球面反演式公式，把空间拉成密集星尘，再用径向加速旋转、三通道能量累积和中心 smoothstep 亮核塑造旋涡星系。它适合学习短代码分形纹理如何被组织成可辨识宇宙景观。

**做法拆解**

Image pass 只有几十行，Buffer A 只是输出固定蓝色，并不承担主要视觉逻辑。虽然 metadata 里挂了 musicstream，当前 Image 源码没有读取音频通道。真正的画面来自 Image 中的分形能量累积。 每个像素先转成以屏幕中心为原点的 uv。旋转角 t 不只是 iTime，还包含 1.0 / (length(uv)+0.07) 这样的径向项，所以越靠近中心旋转越强，形成亮核附近的高速旋涡。注释里也说明它利用宽屏比例假装透视，而不是严格建立 3D 相机。 主循环走 90 层深度。每层把 s * vec3(uv,0) 作为采样点，乘上旋转矩阵，再加上固定偏移和随时间轻微摆动的 z 偏移。这里的 s 每层增加 .035，相当于沿一个伪深度方向连续取样，给 2D 屏幕图案加上体积层次。 每层内部执行 8 次 p = abs(p) / dot(p,p) - 0.659。这是典型的 abs fold + sphere inversion 风格公式：abs 把空间折到正象限，/ dot(p,p) 在靠近原点时强烈放大，常数偏移再把点推回新的区域。重复几次后，空间会被拉成大量细丝、碎点和亮斑，这就是星尘的来源。 v1/v2/v3 是三套能量累积通道。v1 和 v2 通过 dot(p,p) 叠加不同频率的径向正弦，分别影响绿色/蓝色星臂；v3 用 length(p.xy*10.) 累积更尖锐的星点和红色亮度。循环结束后，三者分别被不同半径的 smoothstep 衰减，最后再加上中心白光和颜色压缩。

**独特亮点**

反演分形公式可以在很少代码里产生大量星尘细节。；用 1 / (length(uv)+bias) 影响旋转时间，能制造中心附近更强的旋涡透视。；多个累积通道可以分别控制亮核、星臂和外侧星点颜色。；即便没有真实 ray direction，也能用分层 s 伪造体积感。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#38 Simplicity Galaxy / 音乐响应的分形星云 shader、#733 Warp Speed 2 / 太空、星云或天体视觉效果、#931 Aurora Explorer [re] / 太空、星云或天体视觉效果、#916 Night's Backbone / 纯程序化银河生成样本

**边界与注意**

- 几乎没有物理天体结构，星系是分形密度和颜色调参的视觉结果。
- Buffer A 对最终画面帮助很小，可能只是历史遗留通道。
- 代码短而依赖经验参数，想做可控星系分类需要重新暴露核心参数。

### #572 Dying Universe / 解析星点和反射地面的宇宙粒子 shader

- 原站：https://www.shadertoy.com/view/MllSDX
- 深读：[doc](../../../deep-generated/shaders/MllSDX-Dying_Universe.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：相机射线与解析几何求交、音频、鼠标、键盘与交互控制、曲线_线段距离、SDF_Raymarching、音乐 FFT、色调映射、Hash_随机、路径追踪
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个解析星点和反射地面的宇宙粒子 shader。它用 bounce 曲线让 100 个星点反复升降，沿相机 ray 计算到每颗星的最近距离生成亮度，并在地面上叠加漫反射和高光反射。

**做法拆解**

单 Image pass，主体不是 SDF 场景，而是 ray 与程序化星点的解析距离。代码定义 100 个 star，每个 star 由 seed 决定位置、颜色、大小和 bounce 时间。BounceNorm 根据衰减参数构造多次弹跳曲线，CalcStarPos(i) 把星点放在 x/z 随机、y 按 bounce 高度变化的位置上，并返回 fade。 Star(ray, seed) 对每颗星求 ray 上最近点 ClosestPoint(r,sparkPos)，用最近距离平方的倒数得到亮度。Stars(ray) 遍历 NUM_STARS=100 叠加所有星光。颜色在 COOLCOLOR、HOTCOLOR、MIDCOLOR 之间随时间和 fade 变化，HOTCOLOR 还会周期性混向白色。 Ground(ray) 处理地面。若 ray 向下，先求与 y=0 平面的交点，然后对每颗星计算到地面点的方向和距离，叠加弱 diffuse light；开启 FLOOR_REFLECT 时还用反射方向与星光方向的高次幂做细长 specular，并用 fresnel 加强低角度反光。 相机围绕原点旋转，camHeight 用 PeriodicPulse 在高处和近地之间变化。最终输出就是 Ground(cam.ray) + Stars(cam.ray)，没有后期 tone mapping，所以画面保持暗背景和稀疏高亮点。

**独特亮点**

点光/星点可用 ray 到点的最近距离直接渲染，不必建 SDF 球。；Bounce 曲线函数适合做粒子出生、弹跳和衰减动画。；地面反射可以只对点光方向做 specular 估计，成本比反射场景低很多。；颜色 ramp 随时间改写全局冷热色，可让简单粒子场有音乐可视化感。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#733 Warp Speed 2 / 太空、星云或天体视觉效果、#371 [NV15] Impact / 包含自生成音频的行星撞击短片、#31 [NV15] Space Curvature / 空间弯曲主题的科幻 shader、#494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader

**边界与注意**

- 星点数量固定为 100，密度和亮度主要靠手调。
- 缺少真实曝光控制，静态截图可能显得偏暗。
- 推荐搭配音乐/暗环境观看，本地截图只保留视觉结构。

### #61 Main Sequence Star / 音乐响应的程序化恒星

- 原站：https://www.shadertoy.com/view/4dXGR4
- 深读：[doc](../../../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制、SDF_Raymarching、音乐 FFT、纹理采样、Value_Perlin_Simplex 噪声、体积渲染、依赖音频
- Pass/Input：pass image 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。

**做法拆解**

代码只有一个 Image pass。snoise 是一个简化 3D value noise，主函数从音乐通道读取几个频段，得到 brightness，再让半径、噪声速度和星体亮度随音乐变化。 核心坐标是 angle + dist + time：把屏幕点转成极坐标，然后沿角度和半径采样噪声，生成两层 fVal。这两层噪声被平方、乘以径向衰减，变成日冕。圆盘内部再用 iChannel0 纹理采样，结合球面近似映射，让中心有表面纹理的错觉。

**独特亮点**

用极坐标噪声制作火球、星云、能量盾等圆形发光体。；用音频频段驱动半径和噪声强度，可以很低成本获得“活着”的感觉。；圆盘内部的纹理加径向遮罩，比直接画纯色圆更容易读成球面。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#199 Dusty nebula 4 / 体积星云 shader、#371 [NV15] Impact / 包含自生成音频的行星撞击短片、#685 No Man's Starfield / 程序化星图飞行 shader、#289 Star Nursery / 基于 IQ Clouds 的星云育星区 shader

**边界与注意**

- 结构主要是 2D 合成，不能自由移动相机观察恒星侧面。
- 需要纹理和音乐输入；没有音乐时仍可渲染，但动态表现会弱一些。
- 恒星物理不精确，适合视觉素材，不适合天体物理模拟。

### #935 in space / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/sldGDf
- 深读：[doc](../../../deep-generated/shaders/sldGDf-in_space.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：2 / 核心，优先级 87
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、色调映射、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

in space 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 ACESFitted、RRTAndODTFit、ToPolar、cam、fbm 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading。 - GLSL 行数：353 - GLSL 字节数：10516 - 主要函数名：ACESFitted, RRTAndODTFit, ToPolar, cam, fbm, fcos, getColor, get_lines_color, get_noise, hash, linearstep, mainImage, noise, pal, planet, rotx, roty, rotz - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 13 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 ACESFitted、RRTAndODTFit、ToPolar、cam、fbm、fcos 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/色调映射、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Raymarching；技术实现/后处理/色调映射

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#697 Type 2 Supernova / 太空、星云或天体视觉效果、#831 Space Orb / 2D 风格化行星 renderer、#685 No Man's Starfield / 程序化星图飞行 shader、#853 Starship_reentry / 太空、星云或天体视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-sldGDf-in_space/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 ACESFitted、RRTAndODTFit、ToPolar、cam、fbm、fcos 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/色调映射、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #733 Warp Speed 2 / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/4tjSDt
- 深读：[doc](../../../deep-generated/shaders/4tjSDt-Warp_Speed_2.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、音频、鼠标、键盘与交互控制、SDF_Raymarching、麦克风_摄像头、音乐 FFT、视频输入、Domain Warping、分形_空间折叠
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

Warp Speed 2 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：fractal-iteration: fractal iteration / folding。 - GLSL 行数：29 - GLSL 字节数：999 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/jeanmicheljarre/zero-gravity-album-version-preview | - |

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/麦克风_摄像头

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#160 Galaxy of Universes / 极简的分形星系 shader、#572 Dying Universe / 解析星点和反射地面的宇宙粒子 shader、#371 [NV15] Impact / 包含自生成音频的行星撞击短片、#61 Main Sequence Star / 音乐响应的程序化恒星

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg

### #929 BlackHole / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/XdjXDy
- 深读：[doc](../../../deep-generated/shaders/XdjXDy-BlackHole.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、鼠标、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

BlackHole 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash、hash13、mainImage、sdCappedCylinder、sdSphere 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：116 - GLSL 字节数：3198 - 主要函数名：hash, hash13, mainImage, sdCappedCylinder, sdSphere, sdTorus - bufferReads: 0 - textureSamples: 2 - loops: 1 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 5 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>1:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png | - | 补写时先打开本地 GLSL…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#494 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#443 Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer、#965 galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理、#853 Starship_reentry / 太空、星云或天体视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-XdjXDy-BlackHole/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash、hash13、mainImage、sdCappedCylinder、sdSphere、sdTorus 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #853 Starship_reentry / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/XX3fDH
- 深读：[doc](../../../deep-generated/shaders/XX3fDH-Starship_reentry.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：2 / 案例，优先级 85
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Starship_reentry 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 fbm、mainImage、noise、rand 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm。 - GLSL 行数：62 - GLSL 字节数：1820 - 主要函数名：fbm, mainImage, noise, rand - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 5 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、mainImage、noise、rand 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#555 Awesome star / 程序化恒星 shader、#935 in space / 太空、星云或天体视觉效果、#685 No Man's Starfield / 程序化星图飞行 shader、#697 Type 2 Supernova / 太空、星云或天体视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000126-XX3fDH-Starship_reentry/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、mainImage、noise、rand 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #38 Simplicity Galaxy / 音乐响应的分形星云 shader

- 原站：https://www.shadertoy.com/view/MslGWN
- 深读：[doc](../../../deep-generated/shaders/MslGWN-Simplicity_Galaxy.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：3 / 核心，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、音频、鼠标、键盘与交互控制、音乐 FFT、分形_空间折叠、Hash_随机、体积渲染、依赖音频、可完整预览
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音乐响应的分形星云 shader。它用反复 abs(p)/r^2 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。

**做法拆解**

单 Image pass，输入是 music。field 和 field2 是核心：它们在 3D 点上反复执行 p = abs(p)/dot(p,p) + offset，用 fractal inversion 迭代产生云状密度。第一层 26 次迭代，第二层 18 次迭代，形成前后两层 parallax galaxy。 音频采样 freqs[0..3] 调制颜色通道和密度强度。星点不是粒子 buffer，而是对屏幕 seed 做 nrand3，再用 pow(rnd.y,40.0) 选出稀疏亮点。v 是边缘衰减，让画面中心更暗、更像向星云内部看。

**独特亮点**

两个不同迭代数/尺度的 fractal field 可以快速形成深度层。；稀疏星点可由屏幕格点 hash 加高次幂筛选生成。；音频不必控制结构，调颜色和强度也能有响应感。；abs(p)/dot(p,p) 是生成宇宙/星云纹理的高性价比公式。

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#160 Galaxy of Universes / 极简的分形星系 shader、#371 [NV15] Impact / 包含自生成音频的行星撞击短片、#916 Night's Backbone / 纯程序化银河生成样本、#931 Aurora Explorer [re] / 太空、星云或天体视觉效果

**边界与注意**

- 没有真实天体数据、星系旋臂动力学或体积遮挡。
- 颜色主题偏单一，当前截图主要是绿色星云。
- 结构可控性弱，适合作背景而非具体星系设计。

### #991 Fur Space 3 / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/4ddSDS
- 深读：[doc](../../../deep-generated/shaders/4ddSDS-Fur_Space_3.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度
- 难度与角色：1 / 案例，优先级 82
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Fur Space 3 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 getRotZMat、mainImage、map 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading。 - GLSL 行数：55 - GLSL 字节数：1737 - 主要函数名：getRotZMat, mainImage, map - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 getRotZMat、mainImage、map 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；星空、星云、行星与宇宙尺度：学习星点、分形星云、球面行星、大气边缘和空间构图。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 生成星空背景
- 把分形场做成星云
- 给行星加大气边缘

**对照阅读**

#733 Warp Speed 2 / 太空、星云或天体视觉效果、#929 BlackHole / 太空、星云或天体视觉效果、#31 [NV15] Space Curvature / 空间弯曲主题的科幻 shader、#86 Tiny Planet: Earth / 小型地球隐式表面渲染器

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-4ddSDS-Fur_Space_3/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 getRotZMat、mainImage、map 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
