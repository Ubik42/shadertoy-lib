# 技术簇：水体与海面

[返回技术簇目录](README.md)

对应章节：[水体与海面](../04-natural/01-water-ocean.md)

水体案例不能只按 `water` 合在一起。学习时要先分清：水是几何表面、屏幕折射层、透明体积、自然场景的一部分，还是风格化图形效果。

## 水体学习判别地图

水体 shader 的第一判断不是“像不像水”，而是水在画面中承担什么结构职责。它可能是一张可求交的高度场、一条嵌进地形的河、一层扰动背景的屏幕折射、一段透明介质路径、一组水下氛围线索、一张焦散贴图，或只是动漫 FX 的图形符号。不同职责对应完全不同的学习顺序和可改写方法。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| 无限海面高度场 | 水面是否可以写成 `y = h(x,z)` 并沿视线求交？ | [Seascape](../../../deep-generated/shaders/Ms2SD1-Seascape.md)、[Even faster procedural ocean](../../../deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) | `Seascape` 是完整海面基准，分 `map` 求交和 `map_detailed` 法线；fast ocean 更强调指数正弦波、迭代预算和快速 Fresnel 反射。 | 波形 octave、heightfield tracing、法线差分、Fresnel、海面色彩拆层。 |
| 海岸/河流/浅水系统 | 水是否和地形、河床、岸线、泡沫、深度和后期共同成立？ | [Where the River Goes (+ PostFX)](../../../deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md)、[Castaway](../../../deep-generated/shaders/wt3XDj-Castaway.md)、[Malmousque](../../../deep-generated/shaders/fldSRB-Malmousque.md) | 河流和海岸不是缩小版海面，而是地形挖槽、水位、flow normal、岸线泡沫、折射河床、吸收和景深后期的系统组合。 | riverbed offset、flow field、foam mask、水深/浅滩、场景 pass 与 PostFX 分工。 |
| 屏幕空间雨窗/涟漪折射 | 是否没有真实水体，只用局部法线偏移背景采样？ | [Rainier mood](../../../deep-generated/shaders/ldfyzl-Rainier_mood.md)、`Water`、`Rain Screen` | `Rainier mood` 用哈希网格生成扩散圆波，再用中心差分把亮度环变成折射法线；它无状态、依赖底图，不是连续水面模拟。 | hash ripple、height-to-normal、background refraction、无状态水滴与 feedback 雨痕的边界。 |
| 透明/体积水 | 射线是否进入水体，发生折射、吸收、散射或内部路径计算？ | [Moana Water Shader](../../../deep-generated/shaders/wlsyzH-Moana_Water_Shader.md)、[OCEAN ELEMENTAL](../../../deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) | `Moana` 是浅海水体 SDF 入口/出口与 Beer-Lambert 吸收；`OCEAN ELEMENTAL` 是 SDF 水体角色，重点是人形形体、三平面水波、PBR 表面和参与介质散射。 | IOR、Fresnel、refract/reflect、Beer-Lambert、厚度、体散射、透明介质调试。 |
| 水下氛围/光束 | 主体是否是水下空间感，而不是水面近景几何？ | [Underwater Sun Rays](../../../deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md)、[Submerge](../../../deep-generated/shaders/NdBBzm-Submerge.md) | 水面只是边界和折射线索；水下感来自屏幕空间光束、气泡扰动、青蓝雾化、多级 blur、暗角和调色共同叠加。 | underwater layer stack、god rays 近似、bubble refraction、后期氛围与物理体积散射的边界。 |
| 焦散/水光辅助纹理 | 这个效果是否只负责水下亮线、贴花或投影纹理？ | [Tileable Water Caustic](../../../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md)、[Everything's A Caustic](../../../deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) | 可平铺焦散是 2D 程序纹理，通常没有真实水面法线、光路折射或水体深度；它负责投影到池底/墙面/后期 overlay。 | tileable coordinates、periodic sin/cos、seam 检查、亮线对比增强、非物理焦散边界。 |
| 风格化水花/图形水效 | 水是否被拆成漫画轮廓、白边、环线、水柱和色块？ | [anime water splash FX](../../../deep-generated/shaders/wldcW2-anime_water_splash_FX.md)、[Foamy water](../../../deep-generated/shaders/llcXW7-Foamy_water.md) | 动漫水花不是流体解算；它用解析圆柱/球体、极坐标环线、Voronoi 破碎白边和局部体积感组成可读 FX。 | FX 图形语言、impact rings、white edge mask、water column UV、风格化而非物理。 |
| 微缩/舷窗/叙事水体 | 水是否服务一个容器、道具、镜头或声音叙事？ | [Rough Seas Porthole](../../../deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md)、`Storm in a teacup` | 水体不是唯一主角，舷窗/茶杯/船舱/天气/Sound pass/镜头共同定义作品；学习时要先拆场景系统，而不是只抽波函数。 | 水体与 SDF 道具、声音、镜头、后期和叙事状态的分工。 |
| 物体交互/漂浮近似 | 水是否需要影响物体姿态或局部响应？ | [Buoy](../../../deep-generated/shaders/XdsGDB-Buoy.md)、`International Shipping` | 这类案例常用多个采样点估算物体位置和朝向，或在 buffer 中保存局部 wake；它不是严格浮力模拟，但能建立物体跟随浪面的读感。 | 局部高度采样、姿态构造、wake/扰动状态、视觉交互与真实物理的边界。 |

推荐学习顺序：

1. 先读 `Seascape` 或快速海面，建立“波形 -> 高度场求交 -> 法线 -> Fresnel 反射”的最小完整链路。
2. 再读河流/海岸，理解水和地形、浅滩、泡沫、河床折射和后期之间的系统关系。
3. 再读雨窗涟漪，学习屏幕空间水膜如何用法线扰动背景，这条线适合做 UI、玻璃和局部特效。
4. 再读透明/体积水，进入 IOR、折射路径、吸收、散射和厚度调试。
5. 最后按项目目标分流：水下氛围、焦散纹理、动漫水花、叙事水体或物体交互。

常见误分边界：

- 海面高度场不是 SDF，也不是流体模拟；它依赖单值表面和视线求交。
- 河流不是把海面缩窄；河道、坡度、深度、泡沫和流向共同决定它是否像河。
- 雨窗/屏幕水膜没有真实水体厚度，核心是 height field normal 对背景采样的扰动。
- 透明水不是 alpha blend；路径长度、IOR、Fresnel、吸收和环境参照决定它是否像水。
- 焦散纹理不是完整水体渲染器；它只是可平铺的光纹素材或 overlay。
- 风格化水花的成功标准是轮廓、节奏和白边可读性，不是物理水动力准确。
- 带 water 标签的完整场景要先拆“水体层、道具层、镜头层、声音/后期层”，再决定从哪一层学习。

## 簇 1：无限海面高度场

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何在没有模型和贴图的情况下，用高度函数得到无限海面。 |
| 最小案例 | `Very fast procedural ocean`、`Even faster procedural ocean` |
| 标准案例 | `Seascape` |
| 变体案例 | `Sea the Night` |
| 边界案例 | `Cross-Galactic Ocean`：看起来像海，但核心更接近 Voronoi 网格/复古图形。 |

核心读法：

1. 先找高度函数：普通正弦、`sea_octave`、噪声波或指数正弦。
2. 再找求交：高度场不是真正 SDF，通常用区间搜索、二分或高度误差推进。
3. 再找法线：有限差分采样高度场。
4. 最后看材质：Fresnel、天空反射、太阳高光、雾和水色。

常见误解：

- 海面高度场不是流体模拟。
- `Seascape` 的重点不是 SDF 模型，而是高度场追踪和水体着色。
- 有波浪不等于有岸线、泡沫、船体交互或水下体积。

练习路线：

1. 只用两组正弦波做高度函数。
2. 加二分找视线与水面的交点。
3. 加有限差分法线。
4. 加 Fresnel 天空反射。
5. 把海面颜色改成非真实颜色，观察哪些项仍能维持“水感”。

前端展示建议：

- 高度场热力图。
- 当前 ray 的上/下界和二分过程。
- 法线方向。
- Fresnel 权重。
- 反射色、折射/水体色、太阳高光分量。

## 簇 2：海岸、河流和浅水场景

| 字段 | 内容 |
|---|---|
| 学习问题 | 水面如何和地形、岸线、泡沫、河床、后处理一起组成完整自然场景。 |
| 最小案例 | `A river` |
| 标准案例 | `Where the River Goes (+ PostFX)` |
| 变体案例 | `Castaway`、`Malmousque` |
| 边界案例 | `Storm in a teacup`：水是微缩叙事系统的一部分，不是标准自然水体。 |

核心读法：

1. 找地形高度和水位的关系。
2. 找岸线或泡沫是否由水面/地形差值驱动。
3. 找水下颜色是否考虑深度、河床、吸收或焦散。
4. 找后处理是否用 alpha/depth 输出景深或雾。

常见误解：

- 泡沫不应只看作白色噪声，好的海岸泡沫通常绑定浅滩、坡度或水陆交界。
- 河流不是无限海面的缩小版；它更依赖河道方向、地形和深度。

练习路线：

1. 做一个平面水面覆盖地形。
2. 用 `terrainHeight - waterLevel` 生成岸线 mask。
3. 给浅水区加更亮的底色。
4. 给近景加泡沫，给远景加雾。

前端展示建议：

- 地形高度和水位差值。
- 岸线/泡沫 mask。
- 水深。
- 反射/折射分屏。
- DOF 或雾的深度通道。

## 簇 3：屏幕空间水膜、雨窗和折射层

| 字段 | 内容 |
|---|---|
| 学习问题 | 不建立真实水面几何时，如何用高度场法线扰动背景采样。 |
| 最小案例 | `Water`、`Rain Screen` |
| 标准案例 | `Heartfelt` |
| 变体案例 | `Rainier mood`、`Foamy water` |
| 边界案例 | `Noise animation - Watery`：像液体，但核心是域扭曲噪声，不是水面折射。 |

核心读法：

1. 水滴或水波先作为 2D height field。
2. 对 height field 做中心差分得到法线或偏移方向。
3. 用偏移后的 UV 采样背景。
4. 用 mip/LOD 或 blur 表达雾化玻璃。

常见误解：

- 这类效果没有真实水体厚度。
- 视觉可信度来自背景被扭曲，而不是水滴本身的物理正确。

练习路线：

1. 用一组正弦波做高度场。
2. 用差分得到 UV 偏移。
3. 采样一张背景纹理。
4. 加几个 hash 分布的水滴。
5. 用 mip 或 blur 控制背景清晰度。

前端展示建议：

- height field。
- 法线/偏移向量。
- 原始背景和折射背景对比。
- 水滴层、拖尾层、小水珠层分开显示。

## 簇 4：透明/体积水和水构成的物体

| 字段 | 内容 |
|---|---|
| 学习问题 | 水不只是表面时，如何处理折射路径、吸收、散射和半透明外形。 |
| 最小案例 | `Spout` |
| 标准案例 | `Moana Water Shader` |
| 变体案例 | `OCEAN ELEMENTAL` |
| 边界案例 | `Liquid in glass`：重点是多介质容器状态机，更适合透明材质章节一起读。 |

核心读法：

1. 找入射表面和出射表面。
2. 找折射方向和 IOR。
3. 找 Beer-Lambert 吸收或体散射近似。
4. 找表面高光、Fresnel 和泡沫。

常见误解：

- 透明水体不是单层 alpha blend。
- 半透明角色不是普通海面换形状，需要体内路径和厚度感。

练习路线：

1. 做一个透明球体。
2. 加 cubemap 折射和 Fresnel。
3. 根据内部行进距离加吸收色。
4. 加一层噪声法线或内部密度。

前端展示建议：

- 入射点/出射点。
- 厚度 heatmap。
- Fresnel 权重。
- 吸收前后颜色。
- 表面法线和细节法线分开显示。

## 簇 5：风格化水花和图形水效

| 字段 | 内容 |
|---|---|
| 学习问题 | 不求解水动力时，如何把水拆成图形符号。 |
| 最小案例 | `Foamy water` |
| 标准案例 | `anime water splash FX` |
| 变体案例 | `Tileable Water Caustic` |
| 边界案例 | `crumpledWave`：更像抽象坐标反馈，不是具体水体。 |

核心读法：

1. 水花可以拆成柱体、球团、环线、泡沫、雾和白边。
2. 动漫水效优先保证轮廓和节奏，不追求物理。
3. 焦散可以是周期函数迭代，不一定要追踪光线。

练习路线：

1. 画一个同心扩散圆。
2. 加白色破碎边。
3. 加粒子状水雾。
4. 给水柱或水团加图形化高光。

前端展示建议：

- 水柱/水团/泡沫/水雾单独开关。
- 线稿 mask。
- 焦散亮线。
- 风格化白边和真实法线分开对比。
