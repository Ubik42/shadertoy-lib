# Shader 学习分类进度

生成时间：2026-07-07T04:40:55.129Z

- 总数：1000
- 人工阅读校正：240
- 已人工读到序号：240
- 自动分类待人工复核：760

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 310 | 32 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 122 | 50 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 149 | 30 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 118 | 55 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 269 | 41 |
| 完整作品：风格、工程组织、性能与改写 | 32 | 32 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 28 | 6 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 32 | 13 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 248 | 11 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 52 | 19 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 63 | 24 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 0 | 0 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 5 | 5 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 4 | 4 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 38 | 13 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 5 | 2 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 7 | 4 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 95 | 7 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 14 | 8 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 9 | 9 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 65 | 12 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 13 | 12 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 17 | 14 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 146 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 41 | 18 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 46 | 5 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 14 | 3 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 22 | 14 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 8 | 8 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 15 | 15 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 7 | 7 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 2 | 2 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 241 | Simplicity / 极简分形场 shader | 云、雾、烟与体积积分 | 4 | advanced | 84 | [doc](../curation/deep-generated/shaders/lslGWr-Simplicity.md) |
| 242 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/ldtcWS-ballpoint_sketch.md) |
| 243 | attic / 阁楼体积光场景 shader | 流体、粒子、反应扩散与元胞自动机 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/Mdl3Rr-attic.md) |
| 244 | Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster | Hash、随机、噪声与 fBM | 1 | core | 89 | [doc](../curation/deep-generated/shaders/4sfGWX-Wolfenstein_3D.md) |
| 245 | textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物 | 云、雾、烟与体积积分 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/XsfXW8-textured_ellipsoids.md) |
| 246 | Sunset [280] / 极短代码的日落云带 raymarch shader | 云、雾、烟与体积积分 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/wXjSRt-Sunset_280_.md) |
| 247 | Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../curation/deep-generated/shaders/lt2fD3-Kirby_Jump.md) |
| 248 | Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| 249 | Accretion [312] / 312 字符短码风格的吸积盘 shader | 坐标系统、时间驱动与调色 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/WcKXDV-Accretion_312_.md) |
| 250 | Path traced GI / 多 buffer path traced GI 实验 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/Wt3XRX-Path_traced_GI.md) |
| 251 | Sea Creature / 递归 SDF 海洋生物 shader | 半透明、次表面散射与有机材质 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/csB3zy-Sea_Creature.md) |
| 252 | Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader | 星空、星云、行星与宇宙尺度 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/msjXRK-Cosmic_256_Chars_.md) |
| 253 | Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 254 | Protophore / 摄影棚布光的反射分形物体 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 80 | [doc](../curation/deep-generated/shaders/XljGDz-Protophore.md) |
| 255 | [SH17B] Pixel Shader Dungeon / 在 shader buffer 里实现的回合制像素地牢 | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 74 | [doc](../curation/deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 256 | Turn n' Burn / 多 pass 飞行演示 shader | 云、雾、烟与体积积分 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/MlscWX-Turn_n_Burn.md) |
| 257 | Homeward / 多 pass 峡谷飞行短片 shader | 音频、鼠标、键盘与交互控制 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/Xllfzl-Homeward.md) |
| 258 | DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader | 坐标系统、时间驱动与调色 | 5 | capstone | 83 | [doc](../curation/deep-generated/shaders/wtcSzN-DVD_Bounce.md) |
| 259 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/33cGDj-Clearly_a_bug.md) |
| 260 | Origami [318] / 318 字符级别的软阴影纸片 shader | 坐标系统、时间驱动与调色 | 3 | core | 89 | [doc](../curation/deep-generated/shaders/ctGyWK-Origami_318_.md) |
| 261 | Danger Noodle / 纯 SDF 建模的近景蛇头 shader | 音频、鼠标、键盘与交互控制 | 4 | advanced | 76 | [doc](../curation/deep-generated/shaders/wlVSDK-Danger_Noodle.md) |
| 262 | another synthwave sunset thing / 程序化 synthwave 日落 shader | Hash、随机、噪声与 fBM | 2 | core | 89 | [doc](../curation/deep-generated/shaders/tsScRK-another_synthwave_sunset_thing.md) |
| 263 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 89 | [doc](../curation/deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md) |
| 264 | Fluid Mosaic / 流体驱动的自修复 Voronoi 粒子 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/MlVfDR-Fluid_Mosaic.md) |
| 265 | Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader | Hash、随机、噪声与 fBM | 3 | core | 91 | [doc](../curation/deep-generated/shaders/wdfGW4-Descent_3D.md) |
| 266 | Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | Hash、随机、噪声与 fBM | 3 | core | 93 | [doc](../curation/deep-generated/shaders/4tlSzl-Combustible_Voronoi.md) |
| 267 | Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 268 | doski canady / 球形大气散射和反射云海 shader | 云、雾、烟与体积积分 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/ldS3Wm-doski_canady.md) |
| 269 | Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 270 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 78 | [doc](../curation/deep-generated/shaders/ttlXRf-in_my_crawl_space.md) |
| 271 | Flames / 空间反演和体积噪声结合的火焰 shader | Hash、随机、噪声与 fBM | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/MsXGRf-Flames.md) |
| 272 | Frozen Barrens / 多 pass 科幻冰原 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/XltGRX-Frozen_Barrens.md) |
| 273 | Neon World / 重复 SDF 构建的霓虹通道 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/MlscDj-Neon_World.md) |
| 274 | Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 多 Pass 管线、反馈 Buffer 与时间累积 | 3 | core | 88 | [doc](../curation/deep-generated/shaders/XdlGzH-Reprojection.md) |
| 275 | The sun, the sky and the clouds / 天空现象混合实验 shader | 云、雾、烟与体积积分 | 3 | core | 92 | [doc](../curation/deep-generated/shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md) |
| 276 | Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | Hash、随机、噪声与 fBM | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/ttcSD8-Swiss_Alps.md) |
| 277 | OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | Hash、随机、噪声与 fBM | 5 | capstone | 80 | [doc](../curation/deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| 278 | generative art deco 4 / 2D 迭代 art deco 图案 shader | 坐标系统、时间驱动与调色 | 2 | core | 83 | [doc](../curation/deep-generated/shaders/mds3DX-generative_art_deco_4.md) |
| 279 | Noise animation - Lava / 基于 flow noise 的二维熔岩动画 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../curation/deep-generated/shaders/lslXRS-Noise_animation_-_Lava.md) |
| 280 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/4ldGz4-_SH16B_Speed_Drive_80.md) |
