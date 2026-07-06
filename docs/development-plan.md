# Shadertoy Lib 开发计划

更新日期：2026-07-03

## 当前基线

- 本地工程已重命名为 `shadertoy-lib`。
- 主数据集 `assets/love-top-1000` 当前 catalog 为 1000 个 shader，Shadertoy love 排序前 1000 的本地数据已入库。
- 中文深读知识库当前覆盖 1000 个 shader：其中 131 条仍是 `structured_draft_from_generated_card` 结构化草稿，需要先升级为初次人工分析。
- 已生成 1000 条中文副标题：`curation/knowledge/generated/shader-subtitles.json`。
- 已生成 1000 条本地预览能力矩阵：`curation/knowledge/generated/preview-capabilities.json`。
- 已生成 1000 条静态相似关系索引：`curation/knowledge/generated/related-index.json`。
- 已生成 1000 条中文树形分类：`curation/knowledge/generated/shader-taxonomy.json`、`curation/knowledge/generated/taxonomy-tree.json` 和 `curation/knowledge/taxonomy-map.md`。分类主轴是视觉主体，辅助路径覆盖技术实现、运行能力和学习用途。
- 已生成 1000 条学习视角分类：`curation/knowledge/generated/shader-learning-taxonomy.json`、`curation/knowledge/generated/learning-taxonomy-tree.json` 和 `curation/knowledge/learning-taxonomy-map.md`。分类主轴是学习路径，覆盖基础入门、几何空间、材质光照、状态系统、场景风格和工程复用。
- 已同步 1000 条学习路径分类到 `D:\Obsidian\3D\TA\渲染TA\ShaderToy.md` 的 `shadertoy-manual-learning-tags` 区块，Web 查看器可在“视觉主体 / 学习路径”两种树形筛选之间切换。
- 已建立学习分类人工覆盖表：`curation/knowledge/learning-classification-overrides.json`。当前先固化了 `NslGRN` 的解析求交/空间视差判断和 `ld3Gz2` 的透明/半透明材质判断。
- 已生成学习分类复查队列：133 条进入队列，主入口为 `docs/learning-taxonomy-review-queue.md` 和 `reports/learning-taxonomy-review-queue.json`。
- 已生成初次分析队列：131 条进入队列，其中 P0 0、P1 0、P2 131。主入口为 `docs/initial-analysis-queue.md` 和 `reports/initial-analysis-queue.json`。
- 已生成二次深读/排查队列：425 条进入队列，其中 P0 2、P1 137、P2 286。初次分析队列清完前，二次复查降为次要任务。
- 当前 1000 个 shader 都已有知识库记录、中文副标题、来源 URL、深读文档入口和树形分类；剩余未完成项不是“缺失分析入口”，而是 131 条 P2 初次深读增强和 425 条复查/运行时抽检。
- Web 查看器已支持本地渲染、中文分析、GLSL 源码、深读原文和原始信息查看。
- Web 查看器已接入静态相似关系索引，详情页可查看同类 shader、匹配依据、Shadertoy URL 和深读跳转。
- Web 查看器已支持预览能力 badge、能力筛选和详情说明。
- Web 查看器已支持预览能力筛选、主题多选、缩略图卡片浏览、批量主题管理和可拖拽侧栏。
- Web 查看器已支持 `sound` pass：离屏生成 30 秒 stereo 音频 buffer，并通过 WebAudio 播放。
- Web 查看器已支持 `music` / `musicstream` FFT/waveform 纹理、`mic`、`video`、`webcam` 和 Shadertoy BIN `volume` atlas 采样。
- 已生成媒体缺口报告：76 个 shader、79 个缺失输入；另有 165 条历史资产失败记录。
- 运行时仍需要对外部音乐流、浏览器授权输入和复杂 volume shader 做样本抽检。

## P0：当前明确未完成

### 1. 新增 337 条 shader 初次分析（当前剩余 131，P0/P1 已清零）

当前状态：

- Top 1000 已入库，新增段从 sequence 664 到 1000 仍有 131 条停留在 `structured_draft_from_generated_card`。
- 这些草稿已有机器整理卡、pass 结构、源码路径和索引字段，但还没有完成“截图/视觉判断 + 源码核心路径 + 可复用技巧 + 限制”的初次人工分析。
- 已新增 `npm run curation:initial-analysis-queue`，输出 `docs/initial-analysis-queue.md` 和 `reports/initial-analysis-queue.json`。
- `npm run corpus:refresh-love-top-1000` 已接入初次分析队列刷新。
- 2026-07-03 本轮已同步 35 条既有复查文档状态，并完成 10 条新增 shader 初次分析：`4sKGWw`、`lt3cz7`、`lctGRB`、`XtGcDK`、`MstXWS`、`tl33Rn`、`MdB3Dw`、`wllczX`、`ssycDR`、`4ljXDy`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`csscD4`、`ts2cWm`、`ltjBzK`、`ttlGR4`、`3tlBW7`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`lcfSRl`、`lslfRN`、`Xtt3Wn`、`Xdf3zB`、`tsGXWm`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`fdSGRy`、`4dtGWM`、`XlSBRW`、`ld3Szs`、`MtcGDf`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`3dGSWR`、`WdGcDt`、`XssczX`、`3tBGzh`、`MlKGWK`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`WdBGDm`、`t3cfWf`、`XlsBDf`、`7tSSDD`、`WtBcDG`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`mlsSWH`、`tlX3zs`、`4ssBWS`、`ldGcDh`、`Xd2GW3`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`tslfWs`、`Xl2XWt`、`fljGWV`、`tlXSzB`、`dl2fzz`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`7ds3zB`、`4sSXWt`、`3dXGWB`、`tlSSDV`、`ltfSWn`。
- 2026-07-03 继续完成 5 条 P0 初次分析：`fsXcR8`、`ldyGWm`、`ldl3zN`、`4syGWK`、`slBXWc`。
- 2026-07-03 继续完成最后 9 条 P0 初次分析：`ldj3Wh`、`MlB3Wt`、`wdVGD3`、`XtfGzj`、`mltyDX`、`XsGyDh`、`dlSGWD`、`7dscD2`、`7lsGRf`。当轮初次分析队列 P0 清零，并进入 P1/P2 阶段。
- 2026-07-03 继续完成 9 条 P1 初次分析：`Wcc3z2`、`llSSWW`、`MstBWs`、`4s23DG`、`llcXW7`、`Msf3D7`、`4dVXDt`、`MstGWX`、`MsscD4`。当轮初次分析队列进入 P1 98、P2 131。
- 2026-07-03 继续完成 10 条 P1 初次分析：`ssG3Wt`、`XsGBDt`、`XldGR7`、`Xd3SDs`、`mdB3Rh`、`ldy3zK`、`3sffzj`、`dd2cWh`、`4dXSzn`、`7cfGzn`。当轮初次分析队列剩余 P1 88、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`dlcXR4`、`Xttcz2`、`lsfXWH`、`W3fBR7`、`4fsXDj`、`slccDX`、`3dl3RH`、`Xs3XW4`。当轮初次分析队列剩余 P1 80、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`WdlyWs`、`lsXGzf`、`7t3fzs`、`lds3zr`、`DtBGWW`、`4ldGRf`、`WdjfDG`、`4tX3Rj`。当轮初次分析队列剩余 P1 72、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`4lSXzh`、`XlcBRX`、`lsfGDB`、`XlccWH`、`4tl3z4`、`NddGzH`、`4sB3D1`、`MtGcWh`。当轮初次分析队列剩余 P1 64、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`Ns2fzy`、`DtBGzt`、`flt3zl`、`W3V3zR`、`tljyRR`、`sd3czM`、`lt33z7`、`3c2fz1`。当轮初次分析队列剩余 P1 56、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`4sfGRn`、`lsSGRc`、`WslyzX`、`MlfGR4`、`dltGWl`、`4tXcRl`、`MtGSWc`、`MlSXzG`。当前初次分析队列剩余 P1 48、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`llcXRl`、`wtf3RM`、`MsXGWr`、`XdjXWK`、`sltSR2`、`wtlfz8`、`4scBW8`、`lsyfDV`。当前初次分析队列剩余 P1 40、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`4sX3Rn`、`ltfXzj`、`DtscRf`、`4lGSDw`、`Msc3z8`、`wsGSRz`、`3scfD7`、`4dGyRh`。当前初次分析队列剩余 P1 32、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`fdyfDm`、`4l23Rh`、`llsSDf`、`XlSSzV`、`MlXGWf`、`Xlf3Rj`、`4ddfWX`、`tlcXWX`。当前初次分析队列剩余 P1 24、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`M3dSzs`、`4lX3RB`、`lljGDt`、`WtGXDD`、`tcccRl`、`XsjGRd`、`XtSGDK`、`Wt33zH`。当前初次分析队列剩余 P1 16、P2 131。
- 2026-07-03 继续完成 8 条 P1 初次分析：`ltdcW7`、`XdcyDM`、`Xd3fR7`、`XdycWG`、`NdBBzm`、`WfKGRD`、`WsXcWn`、`MsXfRH`。当前初次分析队列剩余 P1 8、P2 131。
- 2026-07-03 继续完成最后 8 条 P1 初次分析：`XdfGDH`、`ltyGRV`、`ldjGzV`、`lsXSDn`、`lsVSRt`、`md2GDD`、`lslXRj`、`Xdl3R4`。当前初次分析队列 P1 清零，剩余 P2 131。

待做：

- 按 `docs/initial-analysis-queue.md` 继续推进 P2，将剩余 131 条草稿逐批升级为 `reviewed_visual_and_code`、`reviewed_code_preview_limited`、`reviewed_visual_and_code_sound_limited` 等明确状态。
- 每批完成后运行 `npm run knowledge:build`、`npm run curation:initial-analysis-queue`、`npm run corpus:refresh-love-top-1000`，确保前端、AI 检索和队列统计同步更新。
- 初次分析队列清完前，`docs/review-queue.md` 的二次复查只处理阻塞运行时或资源能力判断的特殊问题。

### 2. 声音与媒体运行时

当前限制：

- `sound` pass 已能入库、分析、生成音频并播放；浏览器可能要求用户点击授权后才会真正发声。
- `musicstream` 如果只有 SoundCloud 等页面 URL、没有可直接解码的音频文件，会使用 synthetic FFT fallback，不能还原原曲频谱。
- `mic` 和 `webcam` 依赖浏览器权限授权。
- `volume` 走 BIN -> 2D atlas + GLSL helper，常见 `texture(iChannel, vec3)` 能预览，特别复杂写法仍需按样本校正。

已完成：

- 给 preview 增加音频状态栏和播放/静音控制。
- 为 `sound` pass 设计 WebAudio 输出管线。
- 为 `music` / `musicstream` 提供 WebAudio analyser FFT/waveform texture。
- 为 `mic` 提供授权后的实时 FFT/waveform texture。
- 为 `video` / `webcam` 提供动态视频纹理。
- 为 `volume` 提供 Shadertoy BIN atlas 加载和 `texture(iChannel, vec3)` 采样 helper。
- 在 shader 详情里细化能力提示，区分 shader 合成声音、外部音乐 FFT、麦克风、视频、webcam 和 volume。
- 增加 `npm run media:gaps`，输出 `reports/media-gap-report.json` 和 `docs/media-gap-report.md`，用于追踪缺失媒体、失败镜像资产和补资源优先队列。

待做：

- 补一组音频、音乐流、视频、webcam、mic 和 volume shader 的人工验证样本。
- 继续评估外部 SoundCloud `musicstream` 的可替代镜像方案，减少 synthetic fallback；Shadertoy 静态媒体可在会话恢复后重跑 asset backfill。

### 3. 中文深读质量抽检与二次深读

当前 1000 个 shader 都已有 `curation/deep-generated/shaders/*.md` 文档，但仍有 131 条是 `structured_draft_from_generated_card`。当前顺序应先清 `docs/initial-analysis-queue.md`，再回到 `docs/review-queue.md` 做术语统一、复杂条目二次深读和本地预览异常排查。

已完成：

- 为尾部缺失的 51 个 shader 生成结构化中文草稿。
- 2026-07-02 本轮将 5 条结构化草稿升级为人工复核深读：`lsf3WH`、`WfS3Dd`、`XdS3RW`、`XdBGzd`、`MsGczV`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`XtyGzh`、`MsdGD2`、`XdXGW8`、`Md33zB`、`4scGWj`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`Mds3z2`、`XsfGWj`、`ltj3zW`、`MsdGz2`、`MdBSDt`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`ldB3Rz`、`lldyWn`、`XdVGWt`、`XdyyDV`、`DstcWn`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`csdfD2`、`wlsyzH`、`wt3XDj`、`lslXW8`、`ltlXzl`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`4lSBzm`、`MssXDn`、`4lfcDr`、`fldXWS`、`W3VXWc`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`3dlSzs`、`wlBXWK`、`7lcczj`、`MdBfRK`、`MlBSDW`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`Md3GR4`、`Mst3Wr`、`lss3WS`、`MdjGWc`、`XsX3zB`。
- 2026-07-02 继续将 5 条结构化草稿升级为复核深读：`4s23WK`、`4ljGRd`、`4sdGzs`、`Dtl3WS`、`7tKGRc`。
- 2026-07-02 继续将最后 6 条结构化草稿升级为复核深读：`tsScDG`、`ttVBzd`、`wl3czN`、`tlXyzr`、`slSXRW`、`fdlSDl`。
- `MsdGD2` 已完成源码复核，但本地截图表现为纯白，标记为 `reviewed_code_local_preview_issue_cc_by_nc_sa_3`，后续需要单独排查 feedback buffer 预览。
- `Mds3z2` 为版权严格限制样本，标记为 `reviewed_visual_and_code_restricted`；`MsdGz2` 依赖 `musicstream`，当前以合成 FFT fallback 完成本地预览。
- `XdVGWt` 依赖 `musicstream`，当前以 synthetic FFT fallback 完成本地预览；`XdyyDV` 首帧较重，本地截图需要更长 settle 时间。
- `wt3XDj` 依赖 `musicstream`，当前以 synthetic FFT fallback 完成本地预览；`ltlXzl` 已完成 sound pass 源码复核，本批未做听感抽检。
- `4lSBzm` 依赖已镜像 texture；`4lfcDr` 是单 pass path tracing，当前截图保留 Monte Carlo 噪声；`fldXWS` 支持 `iMouse` 改视角，本批只验证默认视角。
- `3dlSzs` 首次预览初始化较慢，需要约 20 秒 settle 且依赖 keyboard；`7lcczj` 依赖 SoundCloud `musicstream`，当前缺本地音频；`wlBXWK` 为 MIT 许可样本，`3dlSzs` 和 `MlBSDW` 含 CC BY-NC-SA 复用限制。
- `Md3GR4` 是 SDF 人头角色建模，含 CC BY-NC-SA 复用限制；`Mst3Wr` 是 buffer+image 峡湾浅海，含 CC BY-NC-SA 复用限制；`MdjGWc` 依赖两张纹理；`XsX3zB` 为 MIT 许可 3D simplex noise 教学样本。
- `4s23WK` 是 curl noise 纹理流动，含 CC BY-NC-SA noise 组件；`Dtl3WS` 是 Disney BSDF path tracing 茶具场景，当前仍按 visual-only 记录；`7tKGRc` 是带 MIT hash 组件的非对称矩形 tiling 样本。
- `wl3czN` 是 Nimitz cyclic noise 湖景，含 CC BY-NC-SA 复用限制；`tlXyzr` 和 `fdlSDl` 为 CC0；`slSXRW` 已完成源码复核，但本地 12 秒和 30 秒截图均为黑屏，标记为 `reviewed_code_local_preview_issue_production_sky`。
- 为新增复核样本补充本地渲染截图，写入 `artifacts/render-samples/` 并回填 `render_sample`。
- 刷新 `curation/deep-generated/README.md`，状态更新为 663 / 663。
- 重新生成 AI 知识索引，`shader-index.json/jsonl` 已包含 1000 条记录。
- 增加 `npm run curation:review-queue`，按 Top 200、预览异常、path tracing/fluid/multi-pass/audio/volume 等复杂特征生成二次深读和排查队列。
- 2026-07-03 同步 35 条已完成复查但仍标记为结构化草稿的状态，避免初次分析队列误收录。
- 2026-07-03 完成新增段首批 10 条初次分析：Bloody、Polyhedral Gears、20240331_Brainfiller、Interactive Fluid Simulation、Raymarched reaction-diffusion、Overcast Cloud、Analytical Motionblur 3D、Phyllotaxes、Pseudo Realtime Path Tracing、Rain Screen。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：Voxel Terrain Minmax Traversal、Primitive Portrait、Squishy balls、Flying Centipede、PBR + IBL。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：Fast Atmosphere、Dry Rocky Gorge、Fractal Cave、Equi-Angular Sampling、Asteroid Debris。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：You Are Here、Arlo、Crystal Drops、3D Cellular Tiling、No Man's Starfield。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：Sphere FBM Terrain、Desert Passage II、Moebius Ants、Biological Particles、ValleyRace。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：Everything's A Caustic、Music - Always With Me、Fluid solver、Mountains & Lakes、My virtual slime molds。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：Visualizing Curl Noise、Lattice Reaction、tripney spears、Favela、Industry II (sound)。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：Rubik's Ball、SDF Tutorial 1 : box & balloon、Refractive Index、Triangulated Heightfield Trick 2、Extruded Bauhaus Truchet Pattern。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：Sphere of cubes、Direct Light using MIS、Stop Motion Fox、Robotic Arm Hunting Lights、Mandelbulb - derivative。
- 2026-07-03 继续完成 5 条新增段 P0 初次分析：On the salt lake、Menger Sponge Variation、Piano、Jump Flooding、Procedural Swords。
- 2026-07-03 继续完成最后 9 条新增段 P0 初次分析：Quadratic Bezier - distance、hypertexture - trabeculum 2、Abandoned Construction、Space Race、2D SDF Quadtree Prisms、Raytraced Quartic Surface、RiverScape、BattleShips、Pistons with Motion Blur。
- 2026-07-03 继续完成 9 条新增段 P1 初次分析：Waveform [315]、Cosmic Marble、Real time PBR Volumetric Clouds、2D Vector Field Flow、Foamy water、Industry、smoke rings、Drippy Room、Viscous Fingering vs Dual Vortex。
- 2026-07-03 继续完成 10 条新增段 P1 初次分析：Sea the Night、Protoplanet、[SH16B] valley flight、Transparent Lattice、Alien Space Jockey、Gravitational waves、VOLUMETRIC CLOUD、grass field with blades、The cubitree、Disco Sun Vortex。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Analytic Direct Lighting、Volumetric Overcast Clouds、SH - visualizer、Wonderland、Space Orb、CURIOUS CRYSTAL、GRIS Pause Menu、Commodore 64。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Voxel Cone Tracing、Input - Keyboard、UI Test 4、Ribbons、Rough Seas Porthole、Volumetric cloud、Isosurface with SSS、Britney's Spaceship。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Traced Minkowski Tube、Triangulated Heightfield Trick、CoordSys - intersection、[SH18] Rabbit Character、Simple path tracer、UV Mapping Truchet Tiles、Lanterns、Eroded Terrain Noise。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Kleinian Seahorse、Cube Castle、Glowing Offset Triangles、Snub Polygon Raymarch Traversal、Hyperbolic Poincare Weave、The Typist、Ray Marching: Part 2、Root Sanctum。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Radial Blur、Blocks、Impossible Ring、Voxel Pac-Man、subsurface lighting model、Simple Greeble - Split4、My First Shader Sound、Are Gee Be。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：SDF Texture Font、Escher Wave、Mike、Repelling、HexaGold 2、Unstable Universe、Blurry Spheres、Noise Flow Lines。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Menger Sponge、[SIG15] sigmoids n sines、GM Shaders: CRT、Fourier - interpolation、Shadering Chameleon V2.0、Flying into digital tunnel、Even faster procedural ocean、Re-entry。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Night's Backbone、Elevated coast、Soap bubbles 2D、Another Cloudy Tunnel 2、Xor - Cool Lake、Creepy Mountains、The Sanctuary、Math Zoo - Alien Orb。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：Aurora [399 chars]、kali-traps d、Light rays、RayMarching starting point、Stormy Torus [527]、Kepler 256o、Rotating Structure、Geometric Cellular Surfaces。
- 2026-07-03 继续完成 8 条新增段 P1 初次分析：[SH18] Humanimation、Creation Stone、Terrian、Paroi Jaune、Submerge、Nox、Non-Euclidean world、Towers of Life。
- 2026-07-03 继续完成最后 8 条新增段 P1 初次分析：Gaussian Blur、watercolor、VCR distortion、Matrix Rain Shader、80's raymarching、Inercia Royaliptic、Wax (fake subsurface)、Cell。

待做：

- 先按 `docs/initial-analysis-queue.md` 的 P2 队列推进剩余 131 条初次分析。
- 初次分析队列清完后，再按 `docs/review-queue.md` 推进 Top 200 抽检、术语统一和复杂样本二次深读。
- 单独排查本地预览异常样本，优先看 `slSXRW`、`MsdGD2` 等 buffer/LUT/feedback 案例。

### 4. 学习分类长期校准

当前状态：

- 已新增 `npm run learning:taxonomy-build`，从知识索引、视觉分类和人工覆盖表生成学习视角分类。
- 已新增 `npm run obsidian:sync-learning-taxonomy`，把学习分类同步回 `D:\Obsidian\3D\TA\渲染TA\ShaderToy.md`，并接入 `npm run corpus:refresh-love-top-1000`。
- Web 查看器已增加“视觉主体 / 学习路径”模式切换，学习路径树从 Obsidian 同步区块和 `learning-taxonomy-tree.json` 合成。
- 学习分类树采用“学习目标”而不是“画面主体”做主轴：基础入门、几何与空间、材质与光照、状态系统、场景与风格、工程与复用。
- `curation/knowledge/learning-classification-overrides.json` 用于记录手动判断，适合把用户复查过的 shader 固定下来，后续规则重跑也不会覆盖。
- `docs/learning-taxonomy-review-queue.md` 负责长期排查低置信、结构化草稿、规则命中冲突和人工样本。

待做：

- 先按学习价值高的条目逐批看 `docs/learning-taxonomy-review-queue.md`，把明显误分写入 `learning-classification-overrides.json`。
- 对剩余 131 条结构化草稿，先补初次深读，再回头校准学习分类，避免用弱文档做强判断。
- AI 检索后续把 `primary_learning_path` 和 `secondary_learning_paths` 作为上下文过滤条件。

### 5. AI 调用入口

当前已经有 JSON/JSONL、`knowledge:query` 和本地只读 HTTP 服务 `knowledge:serve`。

已完成：

- 增加共享检索核心 `src/knowledge/search.ts`，CLI 和 HTTP 服务共用 tokenizer、同义扩展、topic 过滤和排序逻辑。
- 增加 `npm run knowledge:serve`，默认提供 `/health`、`/search`、`/shader/<id>`、`/topics` 和 `/context`。
- `/search` 支持 compact context 返回，包含标题、副标题、主题、摘要、技巧、限制、Shadertoy URL、文档路径、源码路径和截图路径。
- 检索支持 shader 领域中英术语扩展，覆盖液态玻璃、体积光、云海、散射、卡通角色、水体、地形、反馈、音频等常见自然语言入口。
- 增加 `--related=<shaderId>` 和 `GET /related/<id>`，可从一个 seed shader 找相似参考样本，并输出 AI 上下文包。
- 增加 `npm run knowledge:related-build`，为每个 shader 预计算 8 个相似参考，输出静态 `related-index.json`。
- POST `/context` 支持传入 `q`、`topic`、`ids`、`filters`、`task` 和 `max_chars`，返回结构化结果和 AI 上下文包。
- 支持 `topic`、`has_render`、`has_source`、`audio`、`preview`、`rights` 等过滤条件。
- `knowledge:query` 增加 `--context`、`--has-source`、`--has-render`、`--audio`、`--preview` 和 `--rights`。
- 增加 `npm run taxonomy:build`，输出每个 shader 的中文树形分类、带计数的分类树和人类可读分类地图。
- 增加 `npm run learning:taxonomy-build`，输出每个 shader 的学习视角分类、带计数的学习树和长期复查队列。
- 增加 `npm run knowledge:validate`，检查索引 schema、路径、倒排索引、topic、preview capability、视觉分类、学习分类和 manifest 一致性。
- 增加 `npm run knowledge:smoke`，随机端口启动服务并测试 `/health`、`/search`、`/shader`、`/topics`、GET/POST `/context`。

待做：

- 增加向量索引或更强的中文语义检索，用于弥补纯关键词搜索。

## P1：架构与维护

### 6. 脚本模块化

当前 `scripts/build-knowledge-index.ts` 和 `preview/main.ts` 已经偏大，后续功能继续堆进去会难维护。

待做：

- 拆分知识库生成脚本：
  - topic rules
  - Markdown 解析
  - 副标题生成
  - 搜索索引生成
  - Markdown 页面渲染
- 拆分 preview：
  - data loading
  - search/filter
  - renderer lifecycle
  - source/markdown panels
  - capability badges
- 将 `scripts/` 进一步按 `ingest/`、`knowledge/`、`curation/`、`render/` 分目录。

### 7. 渲染能力矩阵

当前已经有机器可读 capability matrix，并已接入 Web 查看器。

已完成：

- 为 1000 个 shader 生成 `preview_capability` 类别。
- 输出 `complete`、`visual-only`、`missing-media`、`unsupported-audio`、`unsupported-video`、`unsupported-volume`，UI 展示为完整、视觉、媒体缺失和音频/视频/Volume 受限。
- 在列表、详情页和筛选器中显示 capability badge。
- 在 `shader-index.json/jsonl` 中写入深读记录的预览能力字段。

待做：

- `render:samples` 按能力类别抽样验证。
- 对音频、视频、volume 样本做人工抽检，继续校正规则。

### 8. 自动化测试

当前主要靠 `typecheck`、`build`、知识库 schema 校验、检索回归测试、服务 smoke test 和手工 Playwright 验证。

已完成：

- 增加 `npm run knowledge:regression`，覆盖中文查询扩展、topic/filter、相似参考、Shadertoy URL、context pack 和副标题索引一致性。
- 将 `knowledge:regression` 接入 `npm run corpus:refresh-love-top-1000`，作为新增 shader 后的固定质量门禁。
- 将 `taxonomy:build` 和 `learning:taxonomy-build` 接入 `npm run corpus:refresh-love-top-1000`，总刷新会检查 catalog、knowledge、related、视觉分类和学习分类数量一致。

待做：

- 给副标题生成、topic 推断、query scoring 增加单元测试。
- 给 preview 增加 Playwright smoke test。
- 给典型 shader 增加 canvas 非空检查。
- 给知识库生成增加 schema 校验。

### 9. RenderDoc GPU 证据包

RenderDoc 源码已拉取到 `D:\_reference\github\baldurk\renderdoc`，适合作为本地 shader 数据库的可选 GPU 证据层。它不替代本地渲染器，而是给重点 shader 增加 `.rdc` 捕获、最终输出、中间 render target、drawcall、pipeline state 和 resource table。

待做：

- 先选 3 个代表样本做手动捕获：单 pass、multi-pass feedback、纹理/volume 输入。
- 建立 `artifacts/renderdoc/<shader-id>/` 目录规范。
- 定义轻量索引字段：`gpu_evidence_available`、`renderdoc_status`、`renderdoc_capture_path`、`renderdoc_summary`。
- 写 RenderDoc Python replay 导出脚本，输出 `drawcalls.json`、`pipeline.json`、`resources.json` 和关键 render target 图片。
- 在 Web 查看器增加 GPU 证据 tab，展示导出图片和结构化表格，并提供 `.rdc` 文件路径。
- 评估 capture-friendly harness，避免直接依赖普通浏览器 WebGL 捕获。

## P2：体验增强

### 10. Web 查看器增强

已完成：

- 详情页新增“相似参考”tab，读取 `curation/knowledge/generated/related-index.json`。
- 每条相似参考展示中文副标题、主题、预览能力、相似分数、匹配词、Shadertoy URL，并可直接切换到对应 shader 或打开深读原文。
- 侧栏 corpus summary 展示相似索引覆盖数量，便于确认静态索引是否已加载。
- 侧栏新增预览能力筛选、主题多选筛选、缩略图卡片列表和一键重置。
- 主题和预览能力筛选项按当前知识索引动态生成计数。
- 支持批量选择 shader 添加/删除主题，手工主题覆盖写入 `curation/knowledge/generated/topic-overrides.json` 或浏览器本地存储。
- 侧栏宽度支持拖拽和键盘调整，并持久化到浏览器本地。

待做：

- 列表虚拟滚动，避免数据扩到 1000+ 后性能下降。
- 源码搜索和 pass 快速跳转。
- 同屏显示截图、实时渲染和中文分析。
- 对未支持媒体的 shader 给出清晰的缺失资源列表。

### 11. Shader 改写与实验管理

当前自定义实验已清掉，没有正式的实验管理结构。

待做：

- 建立 `experiments/` 或 `variants/` 目录规范。
- 每个改写 shader 保存来源、修改说明、GLSL、预览截图和生成记录。
- 支持从现有 shader 复制出 variant，再用本地 viewer 打开。
- 对生成/改写结果做版本记录，避免临时文件散落在 preview 目录。

### 12. 数据与报告刷新

待做：

- 在 schema 更新后统一刷新 `reports/` 和 `docs/shader-database-analysis.md`。
- 把 subtitle、capability、rights flags 纳入 corpus summary。
- 增加增量构建，避免每次都全量重写 topic 页面和大 JSON。

## 建议执行顺序

1. 先按 `docs/initial-analysis-queue.md` 清理新增 shader 初次分析队列，当前 P0/P1 已清零，剩余 P2 131。
2. 每批完成初次分析后跑 `knowledge:build`、`taxonomy:build`、`learning:taxonomy-build`、`curation:initial-analysis-queue`、`knowledge:validate`，需要全量同步时跑 `corpus:refresh-love-top-1000`。
3. 穿插按 `docs/learning-taxonomy-review-queue.md` 修正学习分类，把用户确认过的判断写入 `curation/knowledge/learning-classification-overrides.json`。
4. 初次分析队列清完后，再按 `docs/review-queue.md` 对 Top 200 和复杂/异常样本做分批人工抽检，统一术语、分类和可复用技巧写法。
5. 拆分 `build-knowledge-index.ts`，避免知识库逻辑继续膨胀。
6. 继续拆分 `preview/main.ts`，把 data loading、search/filter、renderer lifecycle、source/markdown/related panels 拆成模块。
7. 给 Web 查看器补列表虚拟滚动、源码搜索、pass 快速跳转和截图/实时渲染/中文分析同屏视图。
8. 增加向量索引或更强的中文语义检索，用于弥补纯关键词搜索。
9. 按 capability 类别扩展 `render:samples` 抽样验证。
10. RenderDoc 证据包保持为后续可选增强，先不进入当前主线。
