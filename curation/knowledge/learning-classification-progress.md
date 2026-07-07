# Shader 学习分类进度

生成时间：2026-07-07T04:35:57.857Z

- 总数：1000
- 人工阅读校正：160
- 已人工读到序号：160
- 自动分类待人工复核：840

## 阶段统计

| 阶段 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码 | 328 | 21 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 106 | 28 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 158 | 17 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 111 | 44 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 272 | 25 |
| 完整作品：风格、工程组织、性能与改写 | 25 | 25 |

## 章节统计

| 章节 | 样本数 | 人工校正 |
|---|---:|---:|
| 基础语言：坐标、形状、随机与读代码/坐标系统、时间驱动与调色 | 30 | 3 |
| 基础语言：坐标、形状、随机与读代码/2D 形状函数、mask 与抗锯齿 | 28 | 7 |
| 基础语言：坐标、形状、随机与读代码/Hash、随机、噪声与 fBM | 268 | 9 |
| 基础语言：坐标、形状、随机与读代码/读 ShaderToy 工程、拆函数与调试 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/相机射线与解析几何求交 | 2 | 2 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/SDF 基元、布尔组合与 Raymarching | 43 | 10 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/空间重复、镜像、折叠与分形距离估计 | 58 | 13 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/高度场追踪：海面、地形与单值表面 | 0 | 0 |
| 程序几何：射线、SDF、高度场、体素与空间折叠/体素、网格遍历与离散空间 | 3 | 3 |
| 材质与画面可信度：光照、透明、PBR 与后处理/法线、阴影、AO 与基础光照 | 1 | 1 |
| 材质与画面可信度：光照、透明、PBR 与后处理/反射、折射、Fresnel 与玻璃/水/晶体 | 38 | 7 |
| 材质与画面可信度：光照、透明、PBR 与后处理/PBR、BRDF、粗糙度与金属度 | 4 | 1 |
| 材质与画面可信度：光照、透明、PBR 与后处理/半透明、次表面散射与有机材质 | 8 | 4 |
| 材质与画面可信度：光照、透明、PBR 与后处理/Bloom、景深、运动模糊、色调映射与风格化后期 | 107 | 4 |
| 自然与能量现象：水、地形、云、火焰、宇宙/水体与海面 | 12 | 6 |
| 自然与能量现象：水、地形、云、火焰、宇宙/地形、山谷、沙漠与自然场景 | 8 | 8 |
| 自然与能量现象：水、地形、云、火焰、宇宙/云、雾、烟与体积积分 | 67 | 10 |
| 自然与能量现象：水、地形、云、火焰、宇宙/火焰、极光、闪电、等离子与能量线 | 10 | 9 |
| 自然与能量现象：水、地形、云、火焰、宇宙/星空、星云、行星与宇宙尺度 | 14 | 11 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/多 Pass 管线、反馈 Buffer 与时间累积 | 157 | 1 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/流体、粒子、反应扩散与元胞自动机 | 39 | 13 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/音频、鼠标、键盘与交互控制 | 49 | 4 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/纹理、Cubemap、视频与外部媒体 | 11 | 0 |
| 状态系统：多 Pass、反馈、模拟、音频与交互/Shader 内应用、小游戏、GUI 与文字系统 | 16 | 7 |
| 完整作品：风格、工程组织、性能与改写/风格化插画、海报、笔触与非真实感渲染 | 6 | 6 |
| 完整作品：风格、工程组织、性能与改写/大型场景组织、材质 ID、模块化与镜头 | 12 | 12 |
| 完整作品：风格、工程组织、性能与改写/性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | 5 |
| 完整作品：风格、工程组织、性能与改写/复刻、致敬、完整 demo 与工程案例 | 2 | 2 |

## 下一轮人工阅读建议

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 161 | Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/cdG3Wd-Dust_417_Chars_.md) |
| 162 | Fractal Flythrough / 程序分形建筑飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/4s3SRN-Fractal_Flythrough.md) |
| 163 | Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader | 云、雾、烟与体积积分 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/Xs33Df-Desert_Canyon.md) |
| 164 | jetstream / 圆柱壳体积云隧道 shader | 云、雾、烟与体积积分 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/XlsGRs-jetstream.md) |
| 165 | [SIG2014] - Total Noob / 极坐标入门 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md) |
| 166 | UI noise halo / UI 风格的噪声发光环 | Hash、随机、噪声与 fBM | 1 | core | 90 | [doc](../curation/deep-generated/shaders/3tBGRm-UI_noise_halo.md) |
| 167 | Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader | 流体、粒子、反应扩散与元胞自动机 | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/ldfyzl-Rainier_mood.md) |
| 168 | [SH16C] Voxel Game / 完全在 Shadertoy 多 pass 中运行的体素游戏原型 | 音频、鼠标、键盘与交互控制 | 5 | capstone | 76 | [doc](../curation/deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) |
| 169 | Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md) |
| 170 | Fish swimming / 用骨架式 SDF 建模的游鱼 shader | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../curation/deep-generated/shaders/ldj3Dm-Fish_swimming.md) |
| 171 | Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | 2D 形状函数、mask 与抗锯齿 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/fslcDS-Trippy_Triangle.md) |
| 172 | Full Spectrum Cyber / 赛博蜂巢隧道 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/XcXXzS-Full_Spectrum_Cyber.md) |
| 173 | Hexagons - distance / 二维六边形距离函数演示 | Hash、随机、噪声与 fBM | 1 | core | 90 | [doc](../curation/deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md) |
| 174 | Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/lscBW4-Old_watch_IBL_.md) |
| 175 | Exit the Matrix / Matrix 风格的 KIFS 体积空间 shader | 坐标系统、时间驱动与调色 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/NlsXDH-Exit_the_Matrix.md) |
| 176 | Sun surface / 太阳表面体积 raymarch shader | Hash、随机、噪声与 fBM | 4 | advanced | 85 | [doc](../curation/deep-generated/shaders/XlSSzK-Sun_surface.md) |
| 177 | Misty Lake / 湖面晨雾风景 shader | 云、雾、烟与体积积分 | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/MsB3WR-Misty_Lake.md) |
| 178 | mandelbulb_ / 经典 power-8 Mandelbulb shader | 坐标系统、时间驱动与调色 | 3 | core | 90 | [doc](../curation/deep-generated/shaders/MdXSWn-mandelbulb_.md) |
| 179 | Fovea detector / 用于观察中央凹视觉范围的感知实验 shader | Hash、随机、噪声与 fBM | 1 | core | 90 | [doc](../curation/deep-generated/shaders/4dsXzM-Fovea_detector.md) |
| 180 | Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |
| 181 | Campfire at night / 高完成度的夜间篝火 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/Wtc3W2-Campfire_at_night.md) |
| 182 | Red Crash - Procedural GFX / 程序化科幻坠毁场景 | Hash、随机、噪声与 fBM | 5 | capstone | 86 | [doc](../curation/deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) |
| 183 | Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh... | 多 Pass 管线、反馈 Buffer 与时间累积 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/msVXWD-Handwritten_Digit_Recognizer_CNN.md) |
| 184 | Then and Before - PC4k by Altair / PC 4k intro 式的程序化废墟城市 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 72 | [doc](../curation/deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 185 | Dolphin / 无模型的程序化海豚 shader | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/4sS3zG-Dolphin.md) |
| 186 | [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/XtcyW4-_SH18_Human_Document.md) |
| 187 | vt220 coding at night edition / 复古 VT220 夜间编码 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 79 | [doc](../curation/deep-generated/shaders/XdtfzX-vt220_coding_at_night_edition.md) |
| 188 | Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../curation/deep-generated/shaders/7lKSWW-Truchet_Kaleidoscope_FTW.md) |
| 189 | Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 81 | [doc](../curation/deep-generated/shaders/DtjSWh-Refractive_Polyhedron.md) |
| 190 | Interactive Shoal of fish / 交互式二维鱼群 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 84 | [doc](../curation/deep-generated/shaders/ldd3DB-Interactive_Shoal_of_fish.md) |
| 191 | fractal trees gif / 绿色有机分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 83 | [doc](../curation/deep-generated/shaders/llXfRr-fractal_trees_gif.md) |
| 192 | Lattice Boltzmann / 基于格子 Boltzmann 思路的二维流体 shader | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/WdyGzy-Lattice_Boltzmann_.md) |
| 193 | Traced Tunnel / 粗糙反射方形隧道 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 85 | [doc](../curation/deep-generated/shaders/tdjfDR-Traced_Tunnel.md) |
| 194 | Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | Hash、随机、噪声与 fBM | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| 195 | ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 81 | [doc](../curation/deep-generated/shaders/wsGczG-ED-209.md) |
| 196 | Menger Journey / 经典 Menger/KIFS 分形飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 82 | [doc](../curation/deep-generated/shaders/Mdf3z7-Menger_Journey.md) |
| 197 | Fractured Orb / 碎裂透明球体 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | capstone | 87 | [doc](../curation/deep-generated/shaders/ttycWW-Fractured_Orb.md) |
| 198 | Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 多 Pass 管线、反馈 Buffer 与时间累积 | 5 | capstone | 82 | [doc](../curation/deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) |
| 199 | Dusty nebula 4 / 体积星云 shader | Hash、随机、噪声与 fBM | 4 | advanced | 77 | [doc](../curation/deep-generated/shaders/MsVXWW-Dusty_nebula_4.md) |
| 200 | Circuits / 短小的 2D 分形线路 shader | 坐标系统、时间驱动与调色 | 2 | core | 90 | [doc](../curation/deep-generated/shaders/XlX3Rj-Circuits.md) |
