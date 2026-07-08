# 4. 自然与能量现象：水、地形、云、火焰、宇宙

[返回总目录](../shader-learning-book.md)

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。

## 4.1 水体与海面

学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

### 要掌握的概念

- wave octave
- sea height
- water normal
- Fresnel
- specular highlight
- droplet field

### 练习目标

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 1 | Seascape / 完全程序生成的海面 shader | 3 | core | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。 | [doc](../../deep-generated/shaders/Ms2SD1-Seascape.md) |
| 911 | Where the River Goes (+ PostFX) / 视觉判断：Where the River Goes (+ Po... | 5 | reference | Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pass 做 bloom、tonemap 和暗角。Buffer A 使用两张纹理作为地表/天空云纹理，Image pass … | [doc](../../deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| 898 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 3 | tutorial | 一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。 | [doc](../../deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) |
| 895 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 4 | reference | 一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。 | [doc](../../deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md) |
| 623 | Moana Water Shader / 可交互的体积水体 shader | 5 | reference | Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。 | [doc](../../deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway / 海滩与浅海完整场景 shader | 5 | reference | Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状态。 | [doc](../../deep-generated/shaders/wt3XDj-Castaway.md) |
| 977 | Submerge / 水下氛围 shader | 4 | reference | Submerge 是一个水下氛围 shader，包含视觉多 buffer 和 Sound pass。Buffer A 用噪声距离场、折射率、雾化和高光建立水体画面，后续用多级 fibonacci_blur() 做柔和 bloom；Sound pass 生成低频 rumble 式合成音。适合作为“水下后处理”“shader 合成声音”的样本。 | [doc](../../deep-generated/shaders/NdBBzm-Submerge.md) |
| 277 | OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 5 | capstone | 一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。 | [doc](../../deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| 589 | Malmousque / 多 pass 海岸 raymarch shader | 5 | reference | 一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。 | [doc](../../deep-generated/shaders/fldSRB-Malmousque.md) |
| 660 | Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 5 | reference | Nimitz 风格 cyclic noise 湖景 shader。它用无 hash 的 cyclic noise 同时生成地形、体积云和水面扰动，通过 Buffer A 渲染天空/山地，Buffer B 预模糊反射，Image pass 用 GGX 屏幕空间采样合成湖面 Fresnel 反射。 | [doc](../../deep-generated/shaders/wl3czN-Day_at_the_Lake.md) |
| 661 | International Shipping / CC0 折纸船水面 heightmap shader | 5 | reference | CC0 折纸船水面 heightmap shader。它用 Buffer A 在 128 帧内渐进生成 Phillips spectrum 波浪高度图，Buffer B 在该 heightmap 上 raycast 水面和折纸船 SDF，并用固定队列做有限反射，Image pass 做加载条、grading 和暗角。 | [doc](../../deep-generated/shaders/tlXyzr-International_Shipping.md) |
| 509 | Waterworld / 完整的程序化海岸地形 shader | 5 | reference | 一个完整的程序化海岸地形 shader。它把 heightmap 地形、水面多尺度波、浅深水混合、泡沫粒子和地形阴影组合成可交互水世界。 | [doc](../../deep-generated/shaders/lsBSWm-Waterworld.md) |
| 731 | Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 3 | core | 一个适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的 compact 样本。它的重点不是复杂材质，而是用噪声导数控制地形粗糙度，并通过 dh 在同一 raymarch 结果里拆出岩石和海水的着色分支。 | [doc](../../deep-generated/shaders/4l23Rh-Elevated_coast.md) |
| 139 | Oceanic / 早期 Shadertoy 程序海洋场景 | 4 | core | 一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。 | [doc](../../deep-generated/shaders/4sXGRM-Oceanic.md) |
| 177 | Misty Lake / 湖面晨雾风景 shader | 4 | core | 一个湖面晨雾风景 shader。它用纹理高度场生成远山，用水平面 Fresnel 反射渲染湖面，再用体积云 march 在山和湖之间叠加雾层，最终形成带反射、远景衰减和暖色晨光的静态风景。 | [doc](../../deep-generated/shaders/MsB3WR-Misty_Lake.md) |
| 701 | Sea the Night / 夜色海面摄影感 shader | 4 | core | 一个夜色海面摄影感 shader。它先用多方向波函数 raymarch 出近景海浪，并把距离写入 alpha；再用单独 Image pass 做黄金角景深采样、tone mapping 和 gamma，得到月光下低机位海浪的虚化效果。 | [doc](../../deep-generated/shaders/ssG3Wt-Sea_the_Night.md) |
| 467 | Kelp Forest / 程序化水下生态 raymarch 场景 | 5 | reference | 一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 SkipCell 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造海带森林的蓝色体积感。 | [doc](../../deep-generated/shaders/llcSz8-Kelp_Forest.md) |
| 56 | Tileable Water Caustic / 极简可平铺水下焦散 shader | 2 | core | 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 | [doc](../../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 1 | Seascape / 完全程序生成的海面 shader | 水体与海面 | 3 | core | 98 | [doc](../../deep-generated/shaders/Ms2SD1-Seascape.md) |
| 911 | Where the River Goes (+ PostFX) / 视觉判断：Where the River Goes (+ Po... | 水体与海面 | 5 | reference | 97 | [doc](../../deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| 898 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 水体与海面 | 3 | tutorial | 95 | [doc](../../deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) |
| 895 | Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 水体与海面 | 4 | reference | 95 | [doc](../../deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md) |
| 623 | Moana Water Shader / 可交互的体积水体 shader | 水体与海面 | 5 | reference | 95 | [doc](../../deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway / 海滩与浅海完整场景 shader | 水体与海面 | 5 | reference | 95 | [doc](../../deep-generated/shaders/wt3XDj-Castaway.md) |
| 977 | Submerge / 水下氛围 shader | 水体与海面 | 4 | reference | 94 | [doc](../../deep-generated/shaders/NdBBzm-Submerge.md) |
| 277 | OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 水体与海面 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| 589 | Malmousque / 多 pass 海岸 raymarch shader | 水体与海面 | 5 | reference | 94 | [doc](../../deep-generated/shaders/fldSRB-Malmousque.md) |
| 660 | Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 水体与海面 | 5 | reference | 94 | [doc](../../deep-generated/shaders/wl3czN-Day_at_the_Lake.md) |
| 661 | International Shipping / CC0 折纸船水面 heightmap shader | 水体与海面 | 5 | reference | 94 | [doc](../../deep-generated/shaders/tlXyzr-International_Shipping.md) |
| 509 | Waterworld / 完整的程序化海岸地形 shader | 水体与海面 | 5 | reference | 93 | [doc](../../deep-generated/shaders/lsBSWm-Waterworld.md) |
| 731 | Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 水体与海面 | 3 | core | 92 | [doc](../../deep-generated/shaders/4l23Rh-Elevated_coast.md) |
| 139 | Oceanic / 早期 Shadertoy 程序海洋场景 | 水体与海面 | 4 | core | 92 | [doc](../../deep-generated/shaders/4sXGRM-Oceanic.md) |
| 177 | Misty Lake / 湖面晨雾风景 shader | 水体与海面 | 4 | core | 92 | [doc](../../deep-generated/shaders/MsB3WR-Misty_Lake.md) |
| 701 | Sea the Night / 夜色海面摄影感 shader | 水体与海面 | 4 | core | 92 | [doc](../../deep-generated/shaders/ssG3Wt-Sea_the_Night.md) |
| 467 | Kelp Forest / 程序化水下生态 raymarch 场景 | 水体与海面 | 5 | reference | 92 | [doc](../../deep-generated/shaders/llcSz8-Kelp_Forest.md) |
| 56 | Tileable Water Caustic / 极简可平铺水下焦散 shader | 水体与海面 | 2 | core | 91 | [doc](../../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) |
| 907 | Wind Waker Ocean / Wind Waker 风格的程序海面 shader | 水体与海面 | 2 | core | 91 | [doc](../../deep-generated/shaders/ltfGD7-Wind_Waker_Ocean.md) |
| 27 | Very fast procedural ocean / 追求速度的程序海面 shader | 水体与海面 | 3 | core | 91 | [doc](../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) |
| 167 | Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader | 水体与海面 | 3 | core | 91 | [doc](../../deep-generated/shaders/ldfyzl-Rainier_mood.md) |
| 754 | Xor - Cool Lake / 短小的水面折射/反射参考 | 水体与海面 | 3 | core | 91 | [doc](../../deep-generated/shaders/MlXGWf-Xor_-_Cool_Lake.md) |
| 96 | Where the River Goes / 河流地形与水流渲染器 | 水体与海面 | 4 | core | 91 | [doc](../../deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) |
| 303 | Outrun The Rain / 雨中 synthwave 驾驶场景 | 水体与海面 | 4 | core | 91 | [doc](../../deep-generated/shaders/ltccRl-Outrun_The_Rain.md) |
| 413 | Stockholms Ström / 水流高度场 shader | 水体与海面 | 4 | core | 91 | [doc](../../deep-generated/shaders/4dd3Rl-Stockholms_Str_m.md) |
| 489 | Frozen Lake / 平面冰湖 shader | 水体与海面 | 4 | core | 91 | [doc](../../deep-generated/shaders/MsXyzN-Frozen_Lake.md) |
| 649 | La calanque / 峡湾浅海 raymarch shader | 水体与海面 | 4 | core | 91 | [doc](../../deep-generated/shaders/Mst3Wr-La_calanque.md) |
| 983 | anime water splash FX / 程序化水体或海面效果 | 水体与海面 | 4 | core | 91 | [doc](../../deep-generated/shaders/wldcW2-anime_water_splash_FX.md) |
| 337 | Lonely Waters / 轻量程序海洋 shader | 水体与海面 | 3 | core | 90 | [doc](../../deep-generated/shaders/NlKGWK-Lonely_Waters.md) |
| 775 | Underwater Sun Rays / 水下仰视场景 shader | 水体与海面 | 3 | core | 90 | [doc](../../deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md) |
| 858 | Beneath the Sea / 海底高度场场景 shader | 水体与海面 | 3 | core | 90 | [doc](../../deep-generated/shaders/4ljXWh-Beneath_the_Sea.md) |
| 594 | Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh... | 水体与海面 | 4 | core | 90 | [doc](../../deep-generated/shaders/4l2XWh-Cross-Galactic_Ocean.md) |
| 715 | Foamy water / 低成本 2D 水面泡沫纹理 | 水体与海面 | 2 | tutorial | 89 | [doc](../../deep-generated/shaders/llcXW7-Foamy_water.md) |
| 981 | Storm in a teacup / 单 pass 微缩 SDF 场景 | 水体与海面 | 3 | core | 89 | [doc](../../deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md) |
| 102 | Buoy / 浮标与程序海面的交互渲染器 | 水体与海面 | 4 | core | 89 | [doc](../../deep-generated/shaders/XdsGDB-Buoy.md) |
| 849 | A river / 短小的 3D 高度场河流 shader | 水体与海面 | 2 | core | 88 | [doc](../../deep-generated/shaders/MsSGWK-A_river.md) |
| 850 | Noise animation - Watery / 域旋转 ridged fbm 动画 shader | 水体与海面 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/MssSRS-Noise_animation_-_Watery.md) |
| 905 | Water / 2D 水波折射 shader | 水体与海面 | 1 | case-study | 83 | [doc](../../deep-generated/shaders/4slGRM-Water.md) |
| 747 | crumpledWave / 极简坐标反馈 shader | 水体与海面 | 1 | case-study | 82 | [doc](../../deep-generated/shaders/3ttSzr-crumpledWave.md) |

## 4.2 地形、山谷、沙漠与自然场景

学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

### 要掌握的概念

- terrain height
- erosion look
- fog
- sky
- vegetation impostor
- camera path

### 练习目标

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 773 | grass field with blades / SDF 独立草叶草场 | 5 | reference | 一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。 | [doc](../../deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| 966 | Paroi Jaune / 黄色岩壁/地貌特写 shader | 5 | reference | Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vignette 与 ACES 调色。适合作为“导数噪声岩石”“景深地貌”“多 pass 后处理”的参考。 | [doc](../../deep-generated/shaders/XdycWG-Paroi_Jaune.md) |
| 859 | Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 4 | tutorial | 一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。 | [doc](../../deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md) |
| 922 | Terrian / 程序雪山峡谷与水面场景 | 4 | core | Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。 | [doc](../../deep-generated/shaders/Xd3fR7-Terrian.md) |
| 82 | Himalayas / 雪山与实时体积云综合场景 | 5 | capstone | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 | [doc](../../deep-generated/shaders/MdGfzh-Himalayas.md) |
| 253 | Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 5 | advanced | 一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。 | [doc](../../deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 276 | Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 5 | capstone | 一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。 | [doc](../../deep-generated/shaders/ttcSD8-Swiss_Alps.md) |
| 687 | Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 5 | reference | Advanced Terrain Erosion Filter 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、Voronoi / cellular。… | [doc](../../deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 688 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 5 | reference | Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 raymarching 中用 ray differentials 和 temporal reprojection 稳定画… | [doc](../../deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) |
| 18 | Elevated / 程序化山地飞行场景 | 4 | core | 一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。 | [doc](../../deep-generated/shaders/MdX3Rr-Elevated.md) |
| 146 | Canyon / IQ 的程序峡谷地形 shader | 4 | core | 一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。 | [doc](../../deep-generated/shaders/MdBGzG-Canyon.md) |
| 150 | Mountains / 程序山脉/森林海岸地形 shader | 4 | core | 一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。 | [doc](../../deep-generated/shaders/4slGD4-Mountains.md) |
| 55 | Volcanic / 外星火山地形 shader | 5 | capstone | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 | [doc](../../deep-generated/shaders/XsX3RB-Volcanic.md) |
| 393 | Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | 4 | core | 一个多 pass 地形侵蚀噪声示例。它先在 buffer 中预计算基础噪声和方向性侵蚀高度图，再在 Image pass 里对高度场 raymarch，并用坡度、反射、天空散射和 ACES 色调映射生成完整地貌截块。 | [doc](../../deep-generated/shaders/7ljcRW-Terrain_Erosion_Noise.md) |
| 516 | Desert Sand / 程序化沙漠地形 shader | 4 | core | 一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。 | [doc](../../deep-generated/shaders/ld3BzM-Desert_Sand.md) |
| 751 | [SH16B] valley flight / 山谷飞行 raymarch | 4 | core | 一个山谷飞行 raymarch。Buffer A 用纹理高度场和 Voronoi 云生成峡谷/天空，并把距离写入 alpha；Image pass 根据相机运动方向和深度做方向性 motion blur，形成贴地高速飞行的冲击感。 | [doc](../../deep-generated/shaders/XldGR7-_SH16B_valley_flight.md) |
| 779 | Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 4 | core | Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为“路径驱动地形飞行”“峡谷 SDF 构造”“三平面纹理地形材质”的学习样本。 | [doc](../../deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md) |
| 272 | Frozen Barrens / 多 pass 科幻冰原 shader | 5 | capstone | 一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。 | [doc](../../deep-generated/shaders/XltGRX-Frozen_Barrens.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 773 | grass field with blades / SDF 独立草叶草场 | 地形、山谷、沙漠与自然场景 | 5 | reference | 95 | [doc](../../deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| 966 | Paroi Jaune / 黄色岩壁/地貌特写 shader | 地形、山谷、沙漠与自然场景 | 5 | reference | 95 | [doc](../../deep-generated/shaders/XdycWG-Paroi_Jaune.md) |
| 859 | Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 地形、山谷、沙漠与自然场景 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md) |
| 922 | Terrian / 程序雪山峡谷与水面场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 94 | [doc](../../deep-generated/shaders/Xd3fR7-Terrian.md) |
| 82 | Himalayas / 雪山与实时体积云综合场景 | 地形、山谷、沙漠与自然场景 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/MdGfzh-Himalayas.md) |
| 253 | Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 地形、山谷、沙漠与自然场景 | 5 | advanced | 94 | [doc](../../deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 276 | Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/ttcSD8-Swiss_Alps.md) |
| 687 | Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 地形、山谷、沙漠与自然场景 | 5 | reference | 94 | [doc](../../deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 688 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 地形、山谷、沙漠与自然场景 | 5 | reference | 94 | [doc](../../deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) |
| 18 | Elevated / 程序化山地飞行场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../../deep-generated/shaders/MdX3Rr-Elevated.md) |
| 146 | Canyon / IQ 的程序峡谷地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../../deep-generated/shaders/MdBGzG-Canyon.md) |
| 150 | Mountains / 程序山脉/森林海岸地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 93 | [doc](../../deep-generated/shaders/4slGD4-Mountains.md) |
| 55 | Volcanic / 外星火山地形 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 93 | [doc](../../deep-generated/shaders/XsX3RB-Volcanic.md) |
| 393 | Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../../deep-generated/shaders/7ljcRW-Terrain_Erosion_Noise.md) |
| 516 | Desert Sand / 程序化沙漠地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../../deep-generated/shaders/ld3BzM-Desert_Sand.md) |
| 751 | [SH16B] valley flight / 山谷飞行 raymarch | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../../deep-generated/shaders/XldGR7-_SH16B_valley_flight.md) |
| 779 | Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 地形、山谷、沙漠与自然场景 | 4 | core | 92 | [doc](../../deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md) |
| 272 | Frozen Barrens / 多 pass 科幻冰原 shader | 地形、山谷、沙漠与自然场景 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/XltGRX-Frozen_Barrens.md) |
| 163 | Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 91 | [doc](../../deep-generated/shaders/Xs33Df-Desert_Canyon.md) |
| 93 | Cloudy Terrain / 体积树林和云层的地形飞行场景 | 地形、山谷、沙漠与自然场景 | 5 | capstone | 91 | [doc](../../deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) |
| 470 | Woods / 程序化森林 SDF 场景 | 地形、山谷、沙漠与自然场景 | 5 | core | 91 | [doc](../../deep-generated/shaders/XsfGD4-Woods.md) |
| 571 | RME4 - Crater / 程序化陨石坑地貌 shader | 地形、山谷、沙漠与自然场景 | 3 | core | 90 | [doc](../../deep-generated/shaders/MlSBDt-RME4_-_Crater.md) |
| 312 | Neptune Racing / 带声音的外星地形竞速飞行 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../../deep-generated/shaders/XtX3Rr-Neptune_Racing.md) |
| 362 | Rolling hills / 低机位草坡 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../../deep-generated/shaders/Xsf3zX-Rolling_hills.md) |
| 457 | Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../../deep-generated/shaders/XtyGzc-Desert_Passage.md) |
| 476 | Underground Passageway / 路径同步的地下通道 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../../deep-generated/shaders/XdcfDf-Underground_Passageway.md) |
| 626 | Bridge / 单 pass raymarch 雪地桥梁场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../../deep-generated/shaders/Mds3z2-Bridge.md) |
| 810 | Terrain Tubes / “高度场地形 + SDF 管道”的完整场景 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 90 | [doc](../../deep-generated/shaders/4sjXzG-Terrain_Tubes.md) |
| 920 | Foggy Mountains 2 / 短代码雾山 raycast shader | 地形、山谷、沙漠与自然场景 | 2 | core | 89 | [doc](../../deep-generated/shaders/Msf3zX-Foggy_Mountains_2.md) |
| 956 | Haunted Forest / 2D 树剪影加程序大气的月夜森林 shader | 地形、山谷、沙漠与自然场景 | 3 | core | 89 | [doc](../../deep-generated/shaders/4dl3z7-Haunted_Forest.md) |
| 107 | Frozen wasteland / 寒冷荒原 raymarch 场景 | 地形、山谷、沙漠与自然场景 | 4 | core | 89 | [doc](../../deep-generated/shaders/Xls3D2-Frozen_wasteland.md) |
| 913 | desert / 轻量沙丘高度场 shader | 地形、山谷、沙漠与自然场景 | 2 | core | 88 | [doc](../../deep-generated/shaders/ltcGDl-desert.md) |
| 727 | The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader | 地形、山谷、沙漠与自然场景 | 3 | core | 88 | [doc](../../deep-generated/shaders/MsX3RH-The_Cave.md) |
| 37 | Sirenian Dawn / 程序化外星黎明地形 shader | 地形、山谷、沙漠与自然场景 | 4 | core | 88 | [doc](../../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) |

## 4.3 云、雾、烟与体积积分

掌握沿射线累积密度、透射率、散射、步长和体积光照。

### 要掌握的概念

- density field
- ray integration
- transmittance
- single scattering
- jitter
- LOD volume

### 练习目标

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 759 | Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 5 | reference | Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 GetAtmosphere 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星大气效果。知识库中它适合作为“快速大气散射参考实现”和“多 pass 缓存式自然场景 renderer”的重点样本。 | [doc](../../deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) |
| 770 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 5 | tutorial | 一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。 | [doc](../../deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) |
| 468 | Cloud raymarching / 教学型体积云 marcher | 2 | tutorial | 一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittance 和 opacity 的基本关系。 | [doc](../../deep-generated/shaders/WslGWl-Cloud_raymarching.md) |
| 47 | VolumetricIntegration / 参与介质体积积分教学 shader | 3 | tutorial | 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和能量更稳定的步内积分。 | [doc](../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| 644 | Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 4 | tutorial | MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 light ray sampling，适合作为天空/大气实现的基础参考。 | [doc](../../deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md) |
| 807 | Equi-Angular Sampling / 参与介质重要性采样教学 shader | 4 | tutorial | Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为… | [doc](../../deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md) |
| 912 | Volumetric cloud / 球形包围体内的体积云 raymarch shader | 4 | tutorial | 一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。 | [doc](../../deep-generated/shaders/4ldGRf-Volumetric_cloud.md) |
| 445 | Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 5 | reference | 一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。 | [doc](../../deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) |
| 662 | Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 5 | reference | Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Rayleigh/Mie/ozone 参数化与 LUT 化天空架构；当前本地 viewer 预览为黑屏，需要单独排查。 | [doc](../../deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| 689 | Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 5 | capstone | Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。 | [doc](../../deep-generated/shaders/tl33Rn-Overcast_Cloud.md) |
| 551 | Volume raycasting / 基础体积 raycasting 示例 | 2 | tutorial | 一个基础体积 raycasting 示例。它用球形衰减叠加 fbm 作为密度场，沿视线积分吸收和发光，并用少量光线采样估计太阳方向透射。 | [doc](../../deep-generated/shaders/lss3zr-Volume_raycasting.md) |
| 707 | Real time PBR Volumetric Clouds / 实时体积云学习案例 | 4 | tutorial | 一个实时体积云学习案例。它把云层建成地球周围的球壳，在球壳内采 packed 3D noise 得到密度，再分别对视线散射、太阳可见性、体积光和大气散射做低步数积分，通过 Bayer dither 和 tone mapping 获得可实时运行的云海效果。 | [doc](../../deep-generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 532 | STARRY NIGHT / 月光星空体积云 shader | 5 | reference | 一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。 | [doc](../../deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| 3 | Clouds / 基于 fbm 密度场的体积云 raymarcher | 3 | core | 一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。 | [doc](../../deep-generated/shaders/XslGRr-Clouds.md) |
| 121 | Atmospheric Scattering Sample / 大气散射教学样本 | 4 | tutorial | 一个大气散射教学样本。它把行星和大气建成同心球壳，沿视线积分 Rayleigh/Mie 密度，并沿太阳方向估算光学厚度，从而得到行星边缘的蓝色外晕和红橙色地平线辉光。 | [doc](../../deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) |
| 396 | Atmosphere system test / 真实尺度参数的大气散射测试 | 4 | tutorial | 一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。 | [doc](../../deep-generated/shaders/XtBXDz-Atmosphere_system_test.md) |
| 633 | Single Scattering / 均匀介质单次散射教学 shader | 4 | tutorial | Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。 | [doc](../../deep-generated/shaders/ltj3zW-Single_Scattering.md) |
| 658 | Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | 4 | tutorial | 多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。 | [doc](../../deep-generated/shaders/tsScDG-Volumetric_Raymarching_Sample.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 759 | Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 云、雾、烟与体积积分 | 5 | reference | 98 | [doc](../../deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) |
| 770 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 云、雾、烟与体积积分 | 5 | tutorial | 97 | [doc](../../deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) |
| 468 | Cloud raymarching / 教学型体积云 marcher | 云、雾、烟与体积积分 | 2 | tutorial | 96 | [doc](../../deep-generated/shaders/WslGWl-Cloud_raymarching.md) |
| 47 | VolumetricIntegration / 参与介质体积积分教学 shader | 云、雾、烟与体积积分 | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| 644 | Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../../deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md) |
| 807 | Equi-Angular Sampling / 参与介质重要性采样教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../../deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md) |
| 912 | Volumetric cloud / 球形包围体内的体积云 raymarch shader | 云、雾、烟与体积积分 | 4 | tutorial | 96 | [doc](../../deep-generated/shaders/4ldGRf-Volumetric_cloud.md) |
| 445 | Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 云、雾、烟与体积积分 | 5 | reference | 96 | [doc](../../deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) |
| 662 | Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 云、雾、烟与体积积分 | 5 | reference | 96 | [doc](../../deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| 689 | Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 云、雾、烟与体积积分 | 5 | capstone | 96 | [doc](../../deep-generated/shaders/tl33Rn-Overcast_Cloud.md) |
| 551 | Volume raycasting / 基础体积 raycasting 示例 | 云、雾、烟与体积积分 | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/lss3zr-Volume_raycasting.md) |
| 707 | Real time PBR Volumetric Clouds / 实时体积云学习案例 | 云、雾、烟与体积积分 | 4 | tutorial | 95 | [doc](../../deep-generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 532 | STARRY NIGHT / 月光星空体积云 shader | 云、雾、烟与体积积分 | 5 | reference | 95 | [doc](../../deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| 3 | Clouds / 基于 fbm 密度场的体积云 raymarcher | 云、雾、烟与体积积分 | 3 | core | 94 | [doc](../../deep-generated/shaders/XslGRr-Clouds.md) |
| 121 | Atmospheric Scattering Sample / 大气散射教学样本 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) |
| 396 | Atmosphere system test / 真实尺度参数的大气散射测试 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/XtBXDz-Atmosphere_system_test.md) |
| 633 | Single Scattering / 均匀介质单次散射教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/ltj3zW-Single_Scattering.md) |
| 658 | Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/tsScDG-Volumetric_Raymarching_Sample.md) |
| 812 | Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 云、雾、烟与体积积分 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md) |
| 495 | Above the clouds / 经典体积云海 shader | 云、雾、烟与体积积分 | 3 | core | 93 | [doc](../../deep-generated/shaders/ll2SWd-Above_the_clouds.md) |
| 315 | Structured Vol Sampling / 体积云采样算法演示 | 云、雾、烟与体积积分 | 4 | reference | 93 | [doc](../../deep-generated/shaders/Mt3GWs-Structured_Vol_Sampling.md) |
| 583 | Horizon Clouds / 地平线体积云 raymarch shader | 云、雾、烟与体积积分 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/XtBXDw-Horizon_Clouds.md) |
| 1000 | Nox / 单 pass 短代码月夜云雾 shader | 云、雾、烟与体积积分 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/WfKGRD-Nox.md) |
| 268 | doski canady / 球形大气散射和反射云海 shader | 云、雾、烟与体积积分 | 4 | core | 92 | [doc](../../deep-generated/shaders/ldS3Wm-doski_canady.md) |
| 354 | Weather / 快速海上天气 shader | 云、雾、烟与体积积分 | 4 | core | 92 | [doc](../../deep-generated/shaders/4dsXWn-Weather.md) |
| 130 | STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例 | 云、雾、烟与体积积分 | 5 | advanced | 92 | [doc](../../deep-generated/shaders/DtdSz7-STELLAR_CLOUDS.md) |
| 796 | hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader | 云、雾、烟与体积积分 | 3 | core | 91 | [doc](../../deep-generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md) |
| 4 | Protean clouds / 完全程序化的三维体积云/星云 shader | 云、雾、烟与体积积分 | 4 | advanced | 91 | [doc](../../deep-generated/shaders/3l23Rh-Protean_clouds.md) |
| 219 | Storm / 基于体积 raymarch 的风暴云 shader | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../../deep-generated/shaders/Xd23zh-Storm.md) |
| 243 | attic / 阁楼体积光场景 shader | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../../deep-generated/shaders/Mdl3Rr-attic.md) |
| 275 | The sun, the sky and the clouds / 天空现象混合实验 shader | 云、雾、烟与体积积分 | 4 | reference | 91 | [doc](../../deep-generated/shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md) |
| 612 | Postcard / 动态云层明信片风景 | 云、雾、烟与体积积分 | 4 | core | 91 | [doc](../../deep-generated/shaders/XdBSWd-Postcard.md) |
| 245 | textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物 | 云、雾、烟与体积积分 | 3 | tutorial | 90 | [doc](../../deep-generated/shaders/XsfXW8-textured_ellipsoids.md) |
| 651 | smoke columns / 体积烟柱 raymarch shader | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../../deep-generated/shaders/MdjGWc-smoke_columns.md) |
| 735 | Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本 | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../../deep-generated/shaders/XlSSzV-Another_Cloudy_Tunnel_2.md) |
| 889 | Sky001 / 单 pass 体积云入门 shader | 云、雾、烟与体积积分 | 3 | core | 90 | [doc](../../deep-generated/shaders/XsVGz3-Sky001_.md) |
| 42 | Cloud Ten / 低空穿越云海的体积云 shader | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../../deep-generated/shaders/XtS3DD-Cloud_Ten.md) |
| 317 | Cloudy Shapes / 程序化体积云形态实验 | 云、雾、烟与体积积分 | 4 | core | 90 | [doc](../../deep-generated/shaders/WdXGRj-Cloudy_Shapes.md) |
| 338 | Cheap Cloud Flythrough / 低成本云层穿飞 shader | 云、雾、烟与体积积分 | 3 | core | 89 | [doc](../../deep-generated/shaders/Xsc3R4-Cheap_Cloud_Flythrough.md) |
| 887 | Fur Distance Field / SDF 表面毛发壳 shader | 云、雾、烟与体积积分 | 3 | core | 89 | [doc](../../deep-generated/shaders/XsfSR8-Fur_Distance_Field.md) |
| 112 | Magnetismic / 扭曲磁场感的体积云 shader | 云、雾、烟与体积积分 | 4 | advanced | 89 | [doc](../../deep-generated/shaders/XlB3zV-Magnetismic.md) |
| 164 | jetstream / 圆柱壳体积云隧道 shader | 云、雾、烟与体积积分 | 4 | core | 89 | [doc](../../deep-generated/shaders/XlsGRs-jetstream.md) |
| 943 | smoke rings / 2D 程序烟环 | 云、雾、烟与体积积分 | 2 | core | 88 | [doc](../../deep-generated/shaders/4dVXDt-smoke_rings.md) |
| 284 | [SH17A] Tiny Clouds / 极短体积云 shader | 云、雾、烟与体积积分 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md) |
| 409 | Cloudy spikeball / 云状 spikeball 体积 shader | 云、雾、烟与体积积分 | 3 | core | 88 | [doc](../../deep-generated/shaders/MljXDw-Cloudy_spikeball.md) |
| 74 | Xyptonjtroz / 外星尘雾地表场景 | 云、雾、烟与体积积分 | 4 | case-study | 87 | [doc](../../deep-generated/shaders/4ts3z2-Xyptonjtroz.md) |
| 386 | Chill Smoke Orb / 短小的单 pass 体积烟雾球 | 云、雾、烟与体积积分 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/tflBDM-Chill_Smoke_Orb.md) |
| 87 | Volumetric lighting / 体积数据光照实验 | 云、雾、烟与体积积分 | 5 | advanced | 86 | [doc](../../deep-generated/shaders/tdjBR1-Volumetric_lighting.md) |
| 62 | Ether / 极简体积距离场练习 | 云、雾、烟与体积积分 | 3 | case-study | 84 | [doc](../../deep-generated/shaders/MsjSW3-Ether.md) |

## 4.4 火焰、极光、闪电、等离子与能量线

学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

### 要掌握的概念

- emissive volume
- blackbody palette
- curve distance
- aurora curtain
- plasma
- lightning

### 练习目标

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 97 | Fires / 二维程序火焰对照实验 | 2 | tutorial | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 | [doc](../../deep-generated/shaders/XsXSWS-Fires.md) |
| 181 | Campfire at night / 高完成度的夜间篝火 shader | 5 | capstone | 一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。 | [doc](../../deep-generated/shaders/Wtc3W2-Campfire_at_night.md) |
| 538 | LIGHTNING / 雷暴体积云 shader | 5 | reference | 一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。 | [doc](../../deep-generated/shaders/WscyWB-LIGHTNING.md) |
| 420 | Fire!Fire! / 三 buffer 假流体火焰 shader | 4 | advanced | 一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火焰颜色。 | [doc](../../deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| 904 | Re-entry / 单 pass 的重返大气体积火球 | 4 | core | 一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。 | [doc](../../deep-generated/shaders/4dGyRh-Re-entry.md) |
| 971 | Anatomy of an explosion / 体积爆炸入门 shader | 3 | core | 一个体积爆炸入门 shader。它先用包围球裁剪射线，只在爆炸体内部采样；密度函数由径向衰减加多层 3D 噪声组成，并在球边界羽化；颜色根据密度和半径在白热、橙红和灰烟之间变化；raymarch 使用噪声起点抖动、前向 alpha 合成，并在负密度空处加大步长。结果是一团柔软的半透明爆炸云。 在学习地图里，它是理解体积爆炸结构的基础案例。它的写法比高复杂度… | [doc](../../deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md) |
| 176 | Sun surface / 太阳表面体积 raymarch shader | 4 | core | 一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。 | [doc](../../deep-generated/shaders/XlSSzK-Sun_surface.md) |
| 271 | Flames / 空间反演和体积噪声结合的火焰 shader | 4 | core | 一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。 | [doc](../../deep-generated/shaders/MsXGRf-Flames.md) |
| 331 | Lightsaber Duel / 程序动画光剑对决 shader | 5 | capstone | 一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。 | [doc](../../deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| 632 | Electro / 横向电弧 glow shader | 2 | tutorial | Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 UI 能量线的低成本做法。 | [doc](../../deep-generated/shaders/4scGWj-Electro.md) |
| 24 | Auroras / 全程序极光 shader | 3 | core | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 | [doc](../../deep-generated/shaders/XtGGRt-Auroras.md) |
| 450 | Flaring / 用 ridged/domain-warped FBM 生成程序... | 3 | core | 一个用 ridged/domain-warped FBM 生成程序化 flare 的 2D shader。它把径向距离和方向投影组合成噪声坐标，通过高 gamma smoothstep 抽出射线结构，再用反相和中心 spot 混合形成明亮能量团。 | [doc](../../deep-generated/shaders/lsSGzy-Flaring.md) |
| 579 | AI not included / CC0 的霓虹心形 shader | 3 | core | 一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。 | [doc](../../deep-generated/shaders/ctd3Rl-AI_not_included.md) |
| 864 | pyroclastic explosion / pyroclastic noise 爆炸表面 shader | 3 | core | 一个 pyroclastic noise 爆炸表面 shader。它从动画球体距离场出发，用 3D fbm 噪声扰动距离场表面，得到块状、翻滚的爆炸轮廓；sphere tracing 命中后，用同一个噪声位移值查白黄红灰的颜色梯度，并用距离场法线给外层烟尘做简单明暗。代码中保留了体积 raymarch 版本，但当前主输出是 opaque surface 爆… | [doc](../../deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| 882 | Promethean / 无状态体积火焰/粒子感 shader | 3 | core | 一个无状态体积火焰/粒子感 shader。它用纹理 LUT 生成 3D fbm，再以变形球面距离为基础对空间做多次反演和旋转，得到放射状火焰丝密度；vmarch 从相机出发进行前向体积积分，按 alpha 累积颜色，并在高密度区域减小步长。最终呈现出像粒子爆裂但不依赖粒子状态的火焰能量体。 在学习地图里，它是“空间变换 + 噪声 + 体积合成”的代表案例。… | [doc](../../deep-generated/shaders/4tB3zV-Promethean.md) |
| 266 | Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 3 | core | 一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。 | [doc](../../deep-generated/shaders/4tlSzl-Combustible_Voronoi.md) |
| 437 | Sparks from fire / 纯 2D 火星素材生成 shader | 3 | core | 一个纯 2D 火星素材生成 shader。它用多层 Voronoi cell 粒子模拟上升火星，用分层噪声生成烟雾和遮挡，再通过暖色 bloom 与 vignette 得到接近视频素材的火堆火星画面。 | [doc](../../deep-generated/shaders/wl2Gzc-Sparks_from_fire.md) |
| 330 | Ball Of Fire / 紧凑的程序火球/日冕 shader | 2 | core | 一个紧凑的程序火球/日冕 shader。它把屏幕坐标转换成角度和半径，用多 octave 值噪声扰动径向亮度，再通过不同幂次映射到 RGB，形成黑底上的高亮橙红火球。 | [doc](../../deep-generated/shaders/lsf3RH-Ball_Of_Fire.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 97 | Fires / 二维程序火焰对照实验 | 火焰、极光、闪电、等离子与能量线 | 2 | tutorial | 94 | [doc](../../deep-generated/shaders/XsXSWS-Fires.md) |
| 181 | Campfire at night / 高完成度的夜间篝火 shader | 火焰、极光、闪电、等离子与能量线 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/Wtc3W2-Campfire_at_night.md) |
| 538 | LIGHTNING / 雷暴体积云 shader | 火焰、极光、闪电、等离子与能量线 | 5 | reference | 94 | [doc](../../deep-generated/shaders/WscyWB-LIGHTNING.md) |
| 420 | Fire!Fire! / 三 buffer 假流体火焰 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 92 | [doc](../../deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| 904 | Re-entry / 单 pass 的重返大气体积火球 | 火焰、极光、闪电、等离子与能量线 | 4 | core | 92 | [doc](../../deep-generated/shaders/4dGyRh-Re-entry.md) |
| 971 | Anatomy of an explosion / 体积爆炸入门 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 91 | [doc](../../deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md) |
| 176 | Sun surface / 太阳表面体积 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 91 | [doc](../../deep-generated/shaders/XlSSzK-Sun_surface.md) |
| 271 | Flames / 空间反演和体积噪声结合的火焰 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 91 | [doc](../../deep-generated/shaders/MsXGRf-Flames.md) |
| 331 | Lightsaber Duel / 程序动画光剑对决 shader | 火焰、极光、闪电、等离子与能量线 | 5 | capstone | 91 | [doc](../../deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| 632 | Electro / 横向电弧 glow shader | 火焰、极光、闪电、等离子与能量线 | 2 | tutorial | 90 | [doc](../../deep-generated/shaders/4scGWj-Electro.md) |
| 24 | Auroras / 全程序极光 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../../deep-generated/shaders/XtGGRt-Auroras.md) |
| 450 | Flaring / 用 ridged/domain-warped FBM 生成程序... | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../../deep-generated/shaders/lsSGzy-Flaring.md) |
| 579 | AI not included / CC0 的霓虹心形 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../../deep-generated/shaders/ctd3Rl-AI_not_included.md) |
| 864 | pyroclastic explosion / pyroclastic noise 爆炸表面 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../../deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| 882 | Promethean / 无状态体积火焰/粒子感 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 90 | [doc](../../deep-generated/shaders/4tB3zV-Promethean.md) |
| 266 | Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 89 | [doc](../../deep-generated/shaders/4tlSzl-Combustible_Voronoi.md) |
| 437 | Sparks from fire / 纯 2D 火星素材生成 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 89 | [doc](../../deep-generated/shaders/wl2Gzc-Sparks_from_fire.md) |
| 330 | Ball Of Fire / 紧凑的程序火球/日冕 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 88 | [doc](../../deep-generated/shaders/lsf3RH-Ball_Of_Fire.md) |
| 517 | Plasma Waves / 纯 2D 的发光曲线壁纸 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 88 | [doc](../../deep-generated/shaders/ltXczj-Plasma_Waves.md) |
| 768 | Flame in the wind / 低成本程序火焰 shader | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/4tXXRn-Flame_in_the_wind.md) |
| 288 | 3D Fire [340] / 340 字符级 3D 火焰 raymarch | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/3XXSWS-3D_Fire_340_.md) |
| 361 | electron / 球体内的电子云/等离子体体积效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 88 | [doc](../../deep-generated/shaders/MslGRn-electron.md) |
| 601 | Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 88 | [doc](../../deep-generated/shaders/7cjGRR-Blue_Red_Shiny_2.md) |
| 798 | Disco Sun Vortex / 暖色抽象太阳涡旋 | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/7cfGzn-Disco_Sun_Vortex.md) |
| 46 | Volumetric explosion / 球形体积爆炸 shader | 火焰、极光、闪电、等离子与能量线 | 4 | core | 88 | [doc](../../deep-generated/shaders/lsySzd-Volumetric_explosion.md) |
| 57 | Hell / 体积地狱/火焰云 shader | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/MdfGRX-Hell.md) |
| 299 | Chain Spell / 魔法链环 raymarch 草图 | 火焰、极光、闪电、等离子与能量线 | 4 | case-study | 88 | [doc](../../deep-generated/shaders/Ms2BRz-Chain_Spell.md) |
| 14 | Flame / 简洁的距离场火焰 shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 87 | [doc](../../deep-generated/shaders/MdX3zr-Flame.md) |
| 719 | Electric Eel Universe / 圆柱坐标电弧光轨 shader | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 87 | [doc](../../deep-generated/shaders/cdV3DW-Electric_Eel_Universe.md) |
| 69 | Sparks drifting / 无粒子数组的火星漂浮效果 | 火焰、极光、闪电、等离子与能量线 | 3 | core | 87 | [doc](../../deep-generated/shaders/MlKSWm-Sparks_drifting.md) |
| 136 | Hot Shower / 短小的热流冲刷行星 shader | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 87 | [doc](../../deep-generated/shaders/4lf3Rj-Hot_Shower.md) |
| 231 | Alien Core / 小而有效的异形核心 raymarch shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 87 | [doc](../../deep-generated/shaders/4tcXRr-Alien_Core.md) |
| 503 | Rainbow Laser Beam / 屏幕空间彩虹激光特效 | 火焰、极光、闪电、等离子与能量线 | 1 | case-study | 86 | [doc](../../deep-generated/shaders/XtBXW3-Rainbow_Laser_Beam.md) |
| 384 | 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader | 火焰、极光、闪电、等离子与能量线 | 2 | core | 86 | [doc](../../deep-generated/shaders/4ttGWM-301_s_Fire_Shader_-_Remix_3.md) |
| 433 | Topologica / CC0 的低频噪声密度场可视化 | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/4djXzz-Topologica.md) |
| 876 | Bim Boom Bam / 程序爆炸 atlas generator | 火焰、极光、闪电、等离子与能量线 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/lcKGRc-Bim_Boom_Bam.md) |
| 394 | Torus_Thingy_8 / raymarched 发光 torus/knot 小品 | 火焰、极光、闪电、等离子与能量线 | 3 | case-study | 86 | [doc](../../deep-generated/shaders/lt2fDz-Torus_Thingy_8.md) |
| 90 | Demo - Volumetric Lines / 音乐同步的体积线 demo | 火焰、极光、闪电、等离子与能量线 | 4 | advanced | 86 | [doc](../../deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md) |
| 21 | Plasma Globe / 程序化等离子球 shader | 火焰、极光、闪电、等离子与能量线 | 3 | core | 85 | [doc](../../deep-generated/shaders/XsjXRm-Plasma_Globe.md) |

## 4.5 星空、星云、行星与宇宙尺度

学习星点、分形星云、球面行星、大气边缘和空间构图。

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

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 240 | Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 5 | capstone | 一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。 | [doc](../../deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 814 | Orbital Flights / 太空、星云或天体视觉效果 | 5 | reference | Orbital Flights 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 k… | [doc](../../deep-generated/shaders/4lVGRy-Orbital_Flights.md) |
| 916 | Night's Backbone / 纯程序化银河生成样本 | 3 | core | 一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。 | [doc](../../deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| 749 | Protoplanet / 程序 crater 行星 | 4 | core | 一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。 | [doc](../../deep-generated/shaders/XsGBDt-Protoplanet.md) |
| 158 | Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | 4 | core | 一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。 | [doc](../../deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) |
| 685 | No Man's Starfield / 程序化星图飞行 shader | 4 | core | No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebu… | [doc](../../deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md) |
| 821 | Kepler 256o / 解析球体行星渲染样本 | 4 | core | 一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。 | [doc](../../deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| 100 | Interstellar / 高效的星场穿越效果 | 2 | core | 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 | [doc](../../deep-generated/shaders/Xdl3D2-Interstellar.md) |
| 494 | Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | 3 | core | 一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。 | [doc](../../deep-generated/shaders/llj3zV-Gas_Giant_.md) |
| 555 | Awesome star / 程序化恒星 shader | 3 | core | 一个程序化恒星 shader。它用动画 4D 噪声塑造发光球壳，用角向噪声生成日冕射线，再把巨大背景球上的噪声当成星云空间，形成明亮核心、火焰表面和辐射光环。 | [doc](../../deep-generated/shaders/4lfSzS-Awesome_star.md) |
| 86 | Tiny Planet: Earth / 小型地球隐式表面渲染器 | 4 | core | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 | [doc](../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) |
| 199 | Dusty nebula 4 / 体积星云 shader | 4 | core | 一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。 | [doc](../../deep-generated/shaders/MsVXWW-Dusty_nebula_4.md) |
| 289 | Star Nursery / 基于 IQ Clouds 的星云育星区 shader | 4 | core | 一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。 | [doc](../../deep-generated/shaders/XsfGzH-Star_Nursery.md) |
| 365 | Jupiter and Io / billboard 行星渲染示例 | 4 | core | 一个 billboard 行星渲染示例。它先在 buffer 中用低分辨率调色表、噪声 mask 和 curl-like 速度场生成会流动的 Jupiter 云带，再把该纹理投影到屏幕圆盘恢复的球面上，同时渲染 Io、星空、星云和大气辉光。 | [doc](../../deep-generated/shaders/XXjSRc-Jupiter_and_Io.md) |
| 371 | [NV15] Impact / 包含自生成音频的行星撞击短片 | 4 | capstone | 一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。 | [doc](../../deep-generated/shaders/ltj3zR-_NV15_Impact.md) |
| 527 | Cartoon Galaxy / 可调参数的体积卡通星系 | 4 | core | 一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。 | [doc](../../deep-generated/shaders/4lGGRG-Cartoon_Galaxy.md) |
| 544 | Black hole with accretion disk / 近似黑洞透镜 shader | 4 | core | 一个近似黑洞透镜 shader。它在循环中持续把射线朝黑洞中心弯曲，遇到盘面时分层采样噪声吸积盘，并把逃逸射线与星云背景混合。 | [doc](../../deep-generated/shaders/tsBXW3-Black_hole_with_accretion_disk.md) |
| 697 | Type 2 Supernova / 太空、星云或天体视觉效果 | 4 | core | Type 2 Supernova 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 keybo… | [doc](../../deep-generated/shaders/lsyXDK-Type_2_Supernova.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 240 | Kerr Newman Black Hole / 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 星空、星云、行星与宇宙尺度 | 5 | capstone | 96 | [doc](../../deep-generated/shaders/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 814 | Orbital Flights / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 5 | reference | 95 | [doc](../../deep-generated/shaders/4lVGRy-Orbital_Flights.md) |
| 916 | Night's Backbone / 纯程序化银河生成样本 | 星空、星云、行星与宇宙尺度 | 3 | core | 93 | [doc](../../deep-generated/shaders/fdyfDm-Night_s_Backbone.md) |
| 749 | Protoplanet / 程序 crater 行星 | 星空、星云、行星与宇宙尺度 | 4 | core | 93 | [doc](../../deep-generated/shaders/XsGBDt-Protoplanet.md) |
| 158 | Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../../deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) |
| 685 | No Man's Starfield / 程序化星图飞行 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../../deep-generated/shaders/MtcGDf-No_Man_s_Starfield.md) |
| 821 | Kepler 256o / 解析球体行星渲染样本 | 星空、星云、行星与宇宙尺度 | 4 | core | 92 | [doc](../../deep-generated/shaders/XsjGRd-Kepler_256o.md) |
| 100 | Interstellar / 高效的星场穿越效果 | 星空、星云、行星与宇宙尺度 | 2 | core | 91 | [doc](../../deep-generated/shaders/Xdl3D2-Interstellar.md) |
| 494 | Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | 星空、星云、行星与宇宙尺度 | 3 | core | 91 | [doc](../../deep-generated/shaders/llj3zV-Gas_Giant_.md) |
| 555 | Awesome star / 程序化恒星 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 91 | [doc](../../deep-generated/shaders/4lfSzS-Awesome_star.md) |
| 86 | Tiny Planet: Earth / 小型地球隐式表面渲染器 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) |
| 199 | Dusty nebula 4 / 体积星云 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/MsVXWW-Dusty_nebula_4.md) |
| 289 | Star Nursery / 基于 IQ Clouds 的星云育星区 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/XsfGzH-Star_Nursery.md) |
| 365 | Jupiter and Io / billboard 行星渲染示例 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/XXjSRc-Jupiter_and_Io.md) |
| 371 | [NV15] Impact / 包含自生成音频的行星撞击短片 | 星空、星云、行星与宇宙尺度 | 4 | capstone | 91 | [doc](../../deep-generated/shaders/ltj3zR-_NV15_Impact.md) |
| 527 | Cartoon Galaxy / 可调参数的体积卡通星系 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/4lGGRG-Cartoon_Galaxy.md) |
| 544 | Black hole with accretion disk / 近似黑洞透镜 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/tsBXW3-Black_hole_with_accretion_disk.md) |
| 697 | Type 2 Supernova / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/lsyXDK-Type_2_Supernova.md) |
| 831 | Space Orb / 2D 风格化行星 renderer | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/4fsXDj-Space_Orb.md) |
| 931 | Aurora Explorer [re] / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 4 | core | 91 | [doc](../../deep-generated/shaders/4dtSzX-Aurora_Explorer_re_.md) |
| 59 | Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader | 星空、星云、行星与宇宙尺度 | 5 | capstone | 91 | [doc](../../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) |
| 7 | Star Nest / 体积化的 kaliset 分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../../deep-generated/shaders/XlfGRj-Star_Nest.md) |
| 373 | Stars and galaxy / CC0 的程序星空与银河背景 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 90 | [doc](../../deep-generated/shaders/stBcW1-Stars_and_galaxy.md) |
| 234 | Pegasus Galaxy / 4k intro 风格的银河生成 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../../deep-generated/shaders/lty3Rt-Pegasus_Galaxy.md) |
| 346 | Sunrise on saturn / CC0 的环状行星日出 shader | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../../deep-generated/shaders/DldXDX-Sunrise_on_saturn.md) |
| 443 | Protoplanetary disk / 圆柱包围内的体积尘埃盘 renderer | 星空、星云、行星与宇宙尺度 | 4 | core | 90 | [doc](../../deep-generated/shaders/MdtGRl-Protoplanetary_disk.md) |
| 472 | Nebula Explained / 极短的反馈式体积星云 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 89 | [doc](../../deep-generated/shaders/DlySDD-Nebula_Explained.md) |
| 965 | galaxy spirals: ellipmod +Perlin / 噪声函数与程序纹理 | 星空、星云、行星与宇宙尺度 | 3 | core | 89 | [doc](../../deep-generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md) |
| 113 | Supernova remnant / 超新星残骸体积云渲染器 | 星空、星云、行星与宇宙尺度 | 4 | core | 89 | [doc](../../deep-generated/shaders/MdKXzc-Supernova_remnant.md) |
| 81 | galaxy3 / 二维程序化旋涡星系 | 星空、星云、行星与宇宙尺度 | 3 | core | 88 | [doc](../../deep-generated/shaders/Xsl3zX-galaxy3.md) |
| 160 | Galaxy of Universes / 极简的分形星系 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/MdXSzS-Galaxy_of_Universes.md) |
| 572 | Dying Universe / 解析星点和反射地面的宇宙粒子 shader | 星空、星云、行星与宇宙尺度 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/MllSDX-Dying_Universe.md) |
| 31 | [NV15] Space Curvature / 空间弯曲主题的科幻 shader | 星空、星云、行星与宇宙尺度 | 4 | case-study | 88 | [doc](../../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) |
| 935 | in space / 极坐标线场与行星地平线合成的太空图形 shader | 星空、星云、行星与宇宙尺度 | 2 | core | 87 | [doc](../../deep-generated/shaders/sldGDf-in_space.md) |
| 61 | Main Sequence Star / 音乐响应的程序化恒星 | 星空、星云、行星与宇宙尺度 | 3 | core | 87 | [doc](../../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) |
| 733 | Warp Speed 2 / 太空、星云或天体视觉效果 | 星空、星云、行星与宇宙尺度 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/4tjSDt-Warp_Speed_2.md) |
| 929 | BlackHole / 朴素黑洞引力弯曲 shader | 星空、星云、行星与宇宙尺度 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/XdjXDy-BlackHole.md) |
| 853 | Starship_reentry / 屏幕空间高速光轨 shader | 星空、星云、行星与宇宙尺度 | 2 | case-study | 85 | [doc](../../deep-generated/shaders/XX3fDH-Starship_reentry.md) |
| 38 | Simplicity Galaxy / 音乐响应的分形星云 shader | 星空、星云、行星与宇宙尺度 | 3 | core | 84 | [doc](../../deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) |
| 991 | Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader | 星空、星云、行星与宇宙尺度 | 1 | case-study | 82 | [doc](../../deep-generated/shaders/4ddSDS-Fur_Space_3.md) |
