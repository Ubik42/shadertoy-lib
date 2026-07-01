# Shader 分类合并报告

生成时间：2026-07-01T16:06:35.299Z

处理数量：663

这个文件用于把大量相似 shader 合并成可管理的知识簇。它不是删除重复项，而是给后续数据库提供“同类效果”的归并入口。

## 总览

| 合并簇 | 数量 | 代表 Shader |
|---|---:|---|
| cloud-sky-atmosphere / raymarching / single-pass | 37 | Clouds (XslGRr), Cloud Ten (XtS3DD), Volumetric explosion (lsySzd), 20221105_inercia intended one (cs2GWD), Hell (MdfGRX) |
| abstract-pattern / procedural-noise-fbm / single-pass | 36 | Warping - procedural 2 (lsl3RH), Noise animation - Electric (ldlXRS), Voronoi - distances (ldl3W8), Base warp fBM (tdG3Rd), Fires (XsXSWS) |
| geometry-sdf-demo / raymarching / single-pass | 33 | Raymarching - Primitives (Xds3zN), Happy Jumping (3lsSzf), Flame (MdX3zr), Plasma Globe (XsjXRm), Octagrams (tlVGDt) |
| abstract-pattern / raymarching / single-pass | 25 | Perspex Web Lattice (Mld3Rn), Skyline (XtsSWs), Demo - Volumetric Lines (4slGz4), Warped Extruded Skewed Grid (wtfBDf), Glitch transform (XtyXzW) |
| water-ocean / raymarching / single-pass | 25 | Snail (ld3Gz2), Tribute - Journey! (ldlcRf), Very fast procedural ocean (MdXyzX), Where the River Goes (Xl2XRW), Luminescence (4sXBRn) |
| cloud-sky-atmosphere / raymarching / buffered | 24 | Rainforest (4ttSWf), Sirenian Dawn (XsyGWV), Volcanic (XsX3RB), Himalayas (MdGfzh), Meta CRT (4dlyWX) |
| uncategorized / raymarching / single-pass | 18 | VolumetricIntegration (XlBSRz), furball (XsfGWN), Raymarching in Raymarching (wlSGWy), Tribute to Marc-Antoine Mathieu (XlfBR7), Soft Shadow Variation (lsKcDD) |
| water-ocean / raymarching / buffered | 15 | Goo (lllBDM), Enscape Cube (4dSBDt), Cloudy Terrain (MdlGW7), Turn n' Burn (MlscWX), OCEAN ELEMENTAL (NdS3zK) |
| fractal-form / raymarching / single-pass | 14 | Playing marble (MtX3Ws), Fractal Flythrough (4s3SRN), Exit the Matrix (NlsXDH), mandelbulb_ (MdXSWn), Menger Journey (Mdf3z7) |
| terrain-nature / raymarching / single-pass | 14 | Voxel Edges (4dfGzs), [2TC 15] Mystery Mountains (llsGW7), Canyon (MdBGzG), fractal trees gif (llXfRr), Abstract Terrain Objects (ttXGWH) |
| geometry-sdf-demo / sdf-distance-field / single-pass | 13 | Ether (MsjSW3), 2d signed distance functions (4dfXDn), Bubble rings (WdB3Dw), [SH18] Woman (4tdcWS), Whack-A-Mole Pistons (WtXcWB) |
| geometry-sdf-demo / raymarching / buffered | 11 | [SH17C] Physically Based Shading (4sSfzK), Refractive Polyhedron (DtjSWh), Neon World (MlscDj), IcePrimitives (MscXzn), [SH18] The Eye (MsKBDG) |
| abstract-pattern / raymarching / buffered | 10 | Rhodium liquid carbon (llK3Dy), Taste of Noise 7 (NddSWs), Noise Contour (MscSzf), [SH18] Human Document (XtcyW4), Fractured Orb (ttycWW) |
| cloud-sky-atmosphere / procedural-noise-fbm / single-pass | 10 | 2D Clouds (4tdSWr), jetstream (XlsGRs), [SH16B] WIP: Warp Tunnel (XtdGR7), Pegasus Galaxy (lty3Rt), textured ellipsoids (XsfXW8) |
| terrain-nature / raymarching / buffered | 10 | Elevated (MdX3Rr), Selfie Girl (WsSBzh), Greek Temple (ldScDh), Ladybug (4tByz3), Mouse-Paint Eroded Mountains (sf23W1) |
| space-astronomy / fractal-iteration / single-pass | 9 | Star Nest (XlfGRj), Simplicity Galaxy (MslGWN), Starship [320] (l3cfW4), Singularity [381] (3csSWB), Hot Shower (4lf3Rj) |
| space-astronomy / procedural-noise-fbm / single-pass | 9 | Main Sequence Star (4dXGR4), Sparks drifting (MlKSWm), Interstellar (Xdl3D2), Noise blur (4dlGDN), Isoline triangle (Xt3yDS) |
| space-astronomy / raymarching / single-pass | 9 | Phantom Star for CineShader (ttKGDt), Tokyo (Xtf3zn), Flames (MsXGRf), Planet Fall (lltBWB), Hyperbolic Group Limit Set (NstSDs) |
| uncategorized / basic-fragment-shader / single-pass | 9 | Creation by Silexars (XsXXDn), Bubbles (4dl3zn), [SIG2014] - Total Noob (XdlSDs), Pretty Hip (XsBfRW), Da Rasterizer (MsjSzz) |
| abstract-pattern / procedural-noise-fbm / buffered | 8 | isovalues 3 (ldfczS), Sinuous (4sGSDw), [SH16C] Voxel Game (MtcGDH), Hex marching (NdKyDw), Dynamism (MtKSWW) |
| cloud-sky-atmosphere / raymarching / other-pass | 8 | [NV15] Space Curvature (llj3Rz), Xyptonjtroz (4ts3z2), Volumetric lighting (tdjBR1), Frozen wasteland (Xls3D2), Neptune Racing (XtX3Rr) |
| fire-energy / raymarching / single-pass | 7 | Abstract Glassy Field (4ttGDH), ED-209 (wsGczG), Just another cube (3XdXRr), Clearly a bug (33cGDj), 3D Fire [340] (3XXSWS) |
| fractal-form / fractal-iteration / single-pass | 7 | Circuits (XlX3Rj), Simplicity (lslGWr), Apollian with a twist (Wl3fzM), Ethereal (ltB3DG), Mandelbrot - distance (lsX3W4) |
| fractal-form / raymarching / buffered | 7 | Inside the mandelbulb II (mtScRc), Dust [417 Chars] (cdG3Wd), Colored lines (tsBSWD), Basic Montecarlo (MsdGzl), Saturday weirdness (43jXWt) |
| uncategorized / lighting-materials / single-pass | 7 | notebook drawings (XtVGD1), Oblivion radar (4s2SRt), Ray Marching Experiment n°35 (4t2SWW), rosace 3c (Ms3SzB), Hexagone (wsl3WB) |
| water-ocean / raymarching / other-pass | 7 | Planet Shadertoy (4tjGRh), Miracle Snowflakes (Xsd3zf), Abandoned base (XsSSRW), Terminator (MdSXzG), sin_wave (tsKSzR) |
| abstract-pattern / lighting-materials / single-pass | 6 | Abstract Corridor (MlXSWX), UI noise halo (3tBGRm), Rainier mood (ldfyzl), noise distributions (4ssXRX), Dark Transit (WcdczB) |
| abstract-pattern / sdf-distance-field / single-pass | 6 | Triangle Grid Contouring (WtfGDX), Brush Experiment 3 (ltj3Wc), Sun surface (XlSSzK), electron (MslGRn), A Spiral of Circles (Md2yWR) |
| cloud-sky-atmosphere / procedural-noise-fbm / buffered | 6 | Dry ice 2 (WlVyRV), Interactive thinks (Xt3SR4), Jupiter and Io (XXjSRc), Tileable Perlin-Worley 3D (3dVXDc), Candy Crush (XdtSDH) |
| cloud-sky-atmosphere / sdf-distance-field / single-pass | 6 | Cyber Fuji 2020 (Wt33Wf), Physically-based SDF (XlKSDR), Rolling hills (Xsf3zX), Stars and galaxy (stBcW1), 2015/12/12 (4d3GW7) |
| cloud-sky-atmosphere / volumetric-rendering / single-pass | 6 | Protean clouds (3l23Rh), Auroras (XtGGRt), Atmospheric Scattering Sample (lslXDr), [SH17A] Tiny Clouds (lsBfDz), Atmosphere system test (XtBXDz) |
| space-astronomy / raymarching / buffered | 6 | Gargantua With HDR Bloom (lstSRS), Wythoff explorer (Md3yRB), Campfire at night (Wtc3W2), Kerr Newman Black Hole (wXdfzj), Copper / Flesh (WljSWz) |
| fluid-smoke-particles / lighting-materials / buffered | 5 | spilled (MsGSRd), molten bismuth (WdVXWy), strange fluid (XdcGW2), Branching Paths (ts33DS), Reaction Diffusion - 2 Pass (XsG3z1) |
| space-astronomy / sdf-distance-field / buffered | 5 | Bricks Game (MddGzf), Pacman Game (Ms3XWN), Screen Space Horizon GI (dsGBzW), in my crawl space (ttlXRf), Marble Marcher: SE (3lKyDR) |
| uncategorized / texture-sampling / single-pass | 5 | Tissue (XdBSzd), Texture - Better Filtering (XsfGDn), [SH17B] HellCarting (Ms2fWW), mpeg artifacts (Md2GDw), Photoshop blends (XdS3RW) |
| water-ocean / basic-fragment-shader / single-pass | 5 | Tileable Water Caustic (MdlXz8), cube wave 3 (lcSGDD), Balatro Background Shaders (XXtBRr), Waves (4dsGzH), Gabor^2 (4ljSRR) |
| abstract-pattern / procedural-noise-fbm / other-pass | 4 | Hash without Sine (4djSRW), Power (Chainsaw Man) (cljGR3), [Inércia 2022] Glowing Fibers (md2GWW), SHTOY128 (XlBGz3) |
| abstract-pattern / sdf-distance-field / buffered | 4 | Hex Glitch (lfscD7), Then and Before - PC4k by Altair (3ddGzn), Image Based PBR Material (ld3SRr), Fire!Fire! (sdGBzt) |
| creature-character / raymarching / single-pass | 4 | Cubescape (Msl3Rr), Hexagonal Grid Traversal - 3D (WtSfWK), Wolfenstein 3D (4sfGWX), Danger Noodle (wlVSDK) |
| fluid-smoke-particles / sdf-distance-field / buffered | 4 | Paint streams (WtfyDj), ballpoint sketch (ldtcWS), 2D Cloth (4dG3R1), Anisotropic surface reconstruct (csdfD2) |
| geometry-sdf-demo / lighting-materials / single-pass | 4 | Cube lines (NslGRN), Spherical polyhedra (4dBXWD), Filtered grid (box, 2D) (XtBfzz), Path tracing cornellbox with MIS (4lfcDr) |
| postprocess-image / raymarching / single-pass | 4 | Hand-drawn Sketch (MsSGD1), Palette Dithering Test (MtjGRd), Fast edge detection (4s2XRd), Bacterium (MdBSDt) |
| space-astronomy / sdf-distance-field / single-pass | 4 | fractal pyramid (tsXBzS), Flux Core (ltlSWf), Giant Ventifacts Of Calientis V (7dGfWW), Sphere - projection (XdBGzd) |
| ui-text-game / sdf-distance-field / buffered | 4 | iResolution, iMouse, iDate, etc (llySRh), Interactive Shoal of fish (ldd3DB), [SH17B] Pixel Shader Dungeon (Xs2fWD), GLSL Auto Tetris (3dlSzs) |
| uncategorized / sdf-distance-field / single-pass | 4 | Neural Stanford Bunny (5 kb) (wtVyWK), Origami [318] (ctGyWK), generative art deco 4 (mds3DX), Bezier - Signed Distance (ltXSDB) |
| water-ocean / lighting-materials / single-pass | 4 | Palettes (ll2GD3), DVD Bounce (wtcSzN), Painting with Code Demo (dtSfzR), Plasma Waves (ltXczj) |
| water-ocean / procedural-noise-fbm / other-pass | 4 | [SIG15] Mario World 1-1 (XtlSD7), starDust (4sSSWz), Techno Song (sound) (sls3WM), Synthwave song (sound) (NddSzl) |
| abstract-pattern / lighting-materials / buffered | 3 |  expansive reaction-diffusion (4dcGW2), Rock-Paper-Scissor-4D (4sK3RD), Lattice Boltzmann  (WdyGzy) |
| cloud-sky-atmosphere / sdf-distance-field / buffered | 3 | Voxel game Evolution (wsByWV), Radiance Cascades (mtlBzX), Photoreal Clouds (tlcSzs) |
| creature-character / lighting-materials / single-pass | 3 | Heartfelt (ltffzl), Smiley Tutorial (lsXcWn), Bokeh blur (ldf3RN) |
| fluid-smoke-particles / procedural-noise-fbm / buffered | 3 | Synaptic (MdG3Dd), Sand Rain (wdGSzw), single pass CFD (MdKXRy) |
| fractal-form / procedural-noise-fbm / single-pass | 3 | Vorocracks marble (Xs3fR4), Noise - value - 2D (lsf3WH), 3d simplex noise (XsX3zB) |
| geometry-sdf-demo / raymarching / other-pass | 3 | Hybrid SDF-Voxel Traversal (dtVSzw), Sphere Gears (tt2XzG), DULL SKULL - Prologue (4XsfDs) |
| space-astronomy / basic-fragment-shader / single-pass | 3 | Fovea detector (4dsXzM), Smooth HSV (MsS3Wc), Camera Obsession #1 (MssXDn) |
| space-astronomy / lighting-materials / single-pass | 3 | Starry planes (MfjyWK), Kirby Jump (lt2fD3), Planetary gears (MsGczV) |
| space-astronomy / procedural-noise-fbm / buffered | 3 | Lover 2 (ssjyWc), Suture Fluid (XddSRX), Fractal Explorer DOF (MdyGRW) |
| terrain-nature / lighting-materials / single-pass | 3 | The Drive Home (MdfBRX), Reclaim the streets (fdSGWw), Echeveria (wlVGRz) |
| uncategorized / fractal-iteration / single-pass | 3 | Bumped Sinusoidal Warp (4l2XWK), Transparent Cube Field (ll2SRy), Annotated Ray Tracing (4ljGRd) |
| uncategorized / postprocess / single-pass | 3 | Supah frosted glass (7tyyDy), Twisted Columns (Xl2GRc), 70s Melt (XsX3zl) |
| uncategorized / procedural-noise-fbm / single-pass | 3 | GLSL 2D Tutorials (Md23DV), A lot of spheres (lsX3WH), Inside the Matrix (4t3BWl) |
| uncategorized / raymarching / buffered | 3 | [SH17C] Raymarching tutorial (4dSfRc), Old watch (IBL) (lscBW4), when voxels wed pixels (MsKfRw) |
| uncategorized / sdf-distance-field / other-pass | 3 | Trailing the Twinkling Tunnel .. (WfcGWj), Radiance Cascades 3D (X3XfRM), 2D Vector Graphics Library (lslXW8) |
| water-ocean / lighting-materials / buffered | 3 | Outrun The Rain (ltccRl), Wave Propagation Effect (Xsd3DB), Waterfall - Procedural GFX (ts2cWD) |
| water-ocean / procedural-noise-fbm / buffered | 3 | up in the cloud sea (Ndc3zl), Global Wind Circulation (MdGBWG), Crowdy waves 2 (3ty3Dy) |
| water-ocean / procedural-noise-fbm / single-pass | 3 | galaxy3 (Xsl3zX), enlightened dark cloud (4slGWM), Waterworld (lsBSWm) |
| water-ocean / sdf-distance-field / buffered | 3 | Bidirectional Laser Tracer (7tjSDh), LEGO Denoising (msG3zG), Moana Water Shader (wlsyzH) |
| architecture-city / procedural-noise-fbm / single-pass | 2 | Analytic Motionblur 2D (MdSGDm), Corridor Travel (3sXyRN) |
| fire-energy / fractal-iteration / single-pass | 2 | Rocaille [200] (WXyczK), Plasma [238] (WfS3Dd) |
| fluid-smoke-particles / voronoi-cellular / buffered | 2 | Viscous Fingering (Xst3Dj), SmoothLife(L)  (XtdSDn) |
| fractal-form / raymarching / other-pass | 2 | Fractal Land (XsBXWt), Remnant X (4sjSW1) |
| fractal-form / voronoi-cellular / single-pass | 2 | Digital Brain (4sl3Dr), Mandelbrot Pattern Decoration (ttscWn) |
| geometry-sdf-demo / fractal-iteration / single-pass | 2 | Shield [284] (cltfRf), sphere intersect pub (XsfBRH) |
| geometry-sdf-demo / procedural-noise-fbm / buffered | 2 | Morning Commute (wdKBz1), [SH16B]Escape (4lcGWr) |
| postprocess-image / raymarching / buffered | 2 | Full Scene Radial Blur (XsKGRW), Three Pass DOF Example (MsG3Dz) |
| space-astronomy / fractal-iteration / buffered | 2 | Galaxy of Universes (MdXSzS), Path Tracer MIS (progressive) (MsXfz4) |
| space-astronomy / lighting-materials / buffered | 2 | Anisotropic Blur Image Warp (ldcSDB), Magic Particles Multi-Pass (ld3GWS) |
| terrain-nature / procedural-noise-fbm / single-pass | 2 | Coastal Landscape (fstyD4), Echeveria II (WtGXWm) |
| terrain-nature / raymarching / other-pass | 2 | Robin  (4tl3RM), Asymmetric Hexagon Landscape (tdtyDs) |
| terrain-nature / sdf-distance-field / single-pass | 2 | It's a Question of Time (lljfRD), Lindenmayer Systems (XtyGzh) |
| ui-text-game / raymarching / single-pass | 2 | UI Test 5 (Dsf3WH), glyphspinner (XsVcDy) |
| uncategorized / lighting-materials / buffered | 2 | Handwritten Digit Recognizer CNN (msVXWD), 20210930_CLUB-CAVE-09 (ss3SD8) |
| uncategorized / procedural-noise-fbm / other-pass | 2 | Music - Pirates (ldXXDj), Hash Functions for GPU Rendering (XlGcRh) |
| uncategorized / raymarching / other-pass | 2 | Tentacle Object (3tXXRn), The Inversion Machine (4dsGD7) |
| uncategorized / volumetric-rendering / buffered | 2 | Displacement with Dispersion (4ldGDB), GLSL smallpt (4sfGDB) |
| water-ocean / height-field / buffered | 2 | Multiscale MIP Fluid (tsKXR3), Tiny Planet: Earth (lt3XDM) |
| water-ocean / height-field / single-pass | 2 | Seascape (Ms2SD1), Stockholms Ström (4dd3Rl) |
| abstract-pattern / basic-fragment-shader / single-pass | 1 | tiles, interesting patterns (mdBSRt) |
| abstract-pattern / fractal-iteration / other-pass | 1 | Jeweled Vortex (fdjfDc) |
| abstract-pattern / fractal-iteration / single-pass | 1 | Tilings (4sf3zX) |
| abstract-pattern / height-field / buffered | 1 | Liquid Toy (fljBWc) |
| abstract-pattern / postprocess / buffered | 1 | Buffer pass bloom (lsBfRc) |
| abstract-pattern / raymarching / other-pass | 1 | Wait.. what? CyberTruck! (wdGXzK) |
| abstract-pattern / sdf-distance-field / other-pass | 1 | Sparks from fire (wl2Gzc) |
| abstract-pattern / texture-sampling / single-pass | 1 | Texture Repetition V (Xtl3zf) |
| abstract-pattern / voronoi-cellular / buffered | 1 | Fluid Mosaic (MlVfDR) |
| abstract-pattern / voronoi-cellular / other-pass | 1 | Straight Flagstone Tiles (7tKGRc) |
| abstract-pattern / voronoi-cellular / single-pass | 1 | Rounded Voronoi Borders (ll3GRM) |
| architecture-city / lighting-materials / single-pass | 1 | Reprojection II (Msf3z4) |
| architecture-city / volumetric-rendering / buffered | 1 | physics engine (MdXBD8) |
| cloud-sky-atmosphere / height-field / single-pass | 1 | Imposter Syndrome (cdlyWr) |
| cloud-sky-atmosphere / lighting-materials / buffered | 1 | Sunrise on saturn (DldXDX) |
| cloud-sky-atmosphere / postprocess / single-pass | 1 | Toon Cloud (4t23RR) |
| cloud-sky-atmosphere / sdf-distance-field / other-pass | 1 | [NV15] Impact (ltj3zR) |
| cloud-sky-atmosphere / volumetric-rendering / buffered | 1 | oilArt (lsKGDW) |
| cloud-sky-atmosphere / voronoi-cellular / single-pass | 1 | Relentless (lss3WS) |
| creature-character / basic-fragment-shader / single-pass | 1 | Heart - 2D (XsfGRn) |
| creature-character / procedural-noise-fbm / buffered | 1 | Face Generator  (WtXfDs) |
| creature-character / procedural-noise-fbm / single-pass | 1 | Grid of Cylinders (4dSGW1) |
| creature-character / voronoi-cellular / single-pass | 1 | [SH2014] Cellular (Xs2GDd) |
| fire-energy / audio-reactive / single-pass | 1 | Rainbow Laser Beam (XtBXW3) |
| fire-energy / basic-fragment-shader / other-pass | 1 | Zippy Zaps [394 Chars] (XXyGzh) |
| fire-energy / basic-fragment-shader / single-pass | 1 | glowingMarblingBlack (WtdXR8) |
| fire-energy / fractal-iteration / buffered | 1 | vt220 coding at night edition (XdtfzX) |
| fire-energy / lighting-materials / buffered | 1 | pixelScreen (XdG3Wc) |
| fire-energy / lighting-materials / other-pass | 1 | GLOW TUTORIAL (3s3GDn) |
| fire-energy / lighting-materials / single-pass | 1 | Shiny Circle (ltBXRc) |
| fire-energy / sdf-distance-field / single-pass | 1 | CineShader Lava (3sySRK) |
| fire-energy / texture-sampling / single-pass | 1 | edge glow (Mdf3zr) |
| fire-energy / volumetric-rendering / buffered | 1 | Futuristic 3D circle (WsG3D3) |
| fluid-smoke-particles / fractal-iteration / buffered | 1 | Multistep Fluid Simulation (MdSczK) |
| fluid-smoke-particles / raymarching / buffered | 1 | Emergence of life (Wt2BR1) |
| fluid-smoke-particles / raymarching / other-pass | 1 | [SIG15] Fight Club End Scene (ltlXzl) |
| fluid-smoke-particles / volumetric-rendering / buffered | 1 | Chimera's Breath (4tGfDW) |
| fluid-smoke-particles / volumetric-rendering / single-pass | 1 | Single Scattering (ltj3zW) |
| fractal-form / sdf-distance-field / buffered | 1 | Playing around shader (NdscDf) |
| fractal-form / sdf-distance-field / single-pass | 1 | Shader Art Coding Introduction (mtyGWy) |
| geometry-sdf-demo / audio-reactive / single-pass | 1 | I/O (XsfGDS) |
| geometry-sdf-demo / basic-fragment-shader / single-pass | 1 | Weird Truchet | New Keyboard (4ccfRn) |
| geometry-sdf-demo / lighting-materials / buffered | 1 | [4k] Sync Cord - Revision 2020 (Ws2cDD) |
| geometry-sdf-demo / lighting-materials / other-pass | 1 | Shiny sphere lights (ltjGDd) |
| geometry-sdf-demo / postprocess / single-pass | 1 | Motion Blur Visualization (XdXXz4) |
| geometry-sdf-demo / procedural-noise-fbm / other-pass | 1 | sound - acid jam (ldfSW2) |
| geometry-sdf-demo / procedural-noise-fbm / single-pass | 1 | Sphere - antialias (MsSSWV) |
| geometry-sdf-demo / sdf-distance-field / buffered | 1 | Path Tracing (Disney BSDF) (Dtl3WS) |
| geometry-sdf-demo / sdf-distance-field / other-pass | 1 | NEON LOVE (WdK3Dz) |
| geometry-sdf-demo / temporal-feedback / buffered | 1 | One Sample Blur (MsdGD2) |
| geometry-sdf-demo / volumetric-rendering / single-pass | 1 | Traced Tunnel (tdjfDR) |
| postprocess-image / fractal-iteration / single-pass | 1 | Bokeh disc (4d2Xzw) |
| postprocess-image / lighting-materials / single-pass | 1 | FixingPixelArt (XsjSzR) |
| postprocess-image / postprocess / single-pass | 1 | Discoteq 2 (DtXfDr) |
| postprocess-image / procedural-noise-fbm / single-pass | 1 | More spheres (lsX3DH) |
| postprocess-image / sdf-distance-field / buffered | 1 | Raytraced Rolling Ball (DstcWn) |
| postprocess-image / sdf-distance-field / single-pass | 1 | Bokeh Paralax (4s2yW1) |
| postprocess-image / volumetric-rendering / single-pass | 1 | Single-pass gaussian blur - fast (ltScRG) |
| space-astronomy / sdf-distance-field / other-pass | 1 | Orbital Megastructure (WlKXzm) |
| space-astronomy / temporal-feedback / single-pass | 1 | The Universe Within (lscczl) |
| space-astronomy / texture-sampling / buffered | 1 | Nebula Explained (DlySDD) |
| space-astronomy / texture-sampling / single-pass | 1 | Starleidoscope (ftt3R7) |
| terrain-nature / fractal-iteration / buffered | 1 | curtain and ball (MldXWX) |
| terrain-nature / fractal-iteration / single-pass | 1 | quadtree 3 (lljSDy) |
| terrain-nature / height-field / single-pass | 1 | Over the Moon (4s33zf) |
| terrain-nature / lighting-materials / buffered | 1 | [SH16C] Contra (XltGDr) |
| terrain-nature / procedural-noise-fbm / other-pass | 1 | E1M1 - Hangar (lsSXzD) |
| terrain-nature / sdf-distance-field / buffered | 1 | Portal 1 (tl3GW2) |
| terrain-nature / temporal-feedback / single-pass | 1 | ice and fire (MdfBzl) |
| ui-text-game / basic-fragment-shader / single-pass | 1 | A quine (llcyD2) |
| ui-text-game / lighting-materials / buffered | 1 | Super Shader GUI 98 (Xs2cR1) |
| ui-text-game / lighting-materials / single-pass | 1 | AsciiArt Teapot -  1117ch (XsSGzG) |
| ui-text-game / texture-sampling / single-pass | 1 | Ascii Art (lssGDj) |
| uncategorized / texture-sampling / buffered | 1 | maze worms / graffitis 3c (Xs2cRD) |
| uncategorized / volumetric-rendering / single-pass | 1 | Cook-Torrance (XsXXDB) |
| water-ocean / audio-reactive / single-pass | 1 | Waves Remix (4ljGD1) |
| water-ocean / fractal-iteration / buffered | 1 | Waving particle surface (ttB3Rt) |
| water-ocean / postprocess / single-pass | 1 | square wave (4tXSzM) |
| water-ocean / sdf-distance-field / single-pass | 1 | For the neon style enjoyers (ddcGW8) |
| water-ocean / temporal-feedback / single-pass | 1 | Input - Sound (Xds3Rr) |
| water-ocean / texture-sampling / buffered | 1 | Sinking (MsVfWy) |
| water-ocean / texture-sampling / single-pass | 1 | synthetic aperture (ldlSzX) |
| water-ocean / voronoi-cellular / other-pass | 1 | Frozen Lake (MsXyzN) |
| water-ocean / voronoi-cellular / single-pass | 1 | [TWITCH] Sous l'ocean (wsfXDS) |

## 详细分组

### cloud-sky-atmosphere / raymarching / single-pass

- 数量：37
- 视觉标签：abstract-pattern x27, architecture-city x1, cloud-sky-atmosphere x37, fire-energy x5, fluid-smoke-particles x4, fractal-form x2, geometry-sdf-demo x6, postprocess-image x3, space-astronomy x8, terrain-nature x6, ui-text-game x1
- 技术标签：audio-reactive x12, fractal-iteration x16, height-field x2, lighting-materials x36, path-ray-tracing x5, postprocess x16, procedural-noise-fbm x23, raymarching x37, sdf-distance-field x17, simulation x1, temporal-feedback x17, texture-sampling x25, volumetric-rendering x24, voronoi-cellular x2
- 代表条目：
  - [Clouds](shaders/XslGRr-Clouds.md) - XslGRr, likes 1613
  - [Cloud Ten](shaders/XtS3DD-Cloud_Ten.md) - XtS3DD, likes 584
  - [Volumetric explosion](shaders/lsySzd-Volumetric_explosion.md) - lsySzd, likes 569
  - [20221105_inercia intended one](shaders/cs2GWD-20221105_inercia_intended_one.md) - cs2GWD, likes 559
  - [Hell](shaders/MdfGRX-Hell.md) - MdfGRX, likes 501
  - [Supernova remnant](shaders/MdKXzc-Supernova_remnant.md) - MdKXzc, likes 358
  - [HOWTO: Ray Marching](shaders/XllGW4-HOWTO_Ray_Marching.md) - XllGW4, likes 317
  - [h e e e l i x](shaders/4sVczV-h_e_e_e_l_i_x.md) - 4sVczV, likes 313
  - [Mountains](shaders/4slGD4-Mountains.md) - 4slGD4, likes 304
  - [Desert Canyon](shaders/Xs33Df-Desert_Canyon.md) - Xs33Df, likes 293
  - [Dusty nebula 4](shaders/MsVXWW-Dusty_nebula_4.md) - MsVXWW, likes 265
  - [Sunset [280]](shaders/wXjSRt-Sunset_280_.md) - wXjSRt, likes 239

### abstract-pattern / procedural-noise-fbm / single-pass

- 数量：36
- 视觉标签：abstract-pattern x36, architecture-city x1, creature-character x3, fire-energy x10, fluid-smoke-particles x1, postprocess-image x5
- 技术标签：fractal-iteration x2, lighting-materials x19, path-ray-tracing x4, postprocess x8, procedural-noise-fbm x36, simulation x2, temporal-feedback x5, texture-sampling x14, volumetric-rendering x3, voronoi-cellular x7
- 代表条目：
  - [Warping - procedural 2](shaders/lsl3RH-Warping_-_procedural_2.md) - lsl3RH, likes 585
  - [Noise animation - Electric](shaders/ldlXRS-Noise_animation_-_Electric.md) - ldlXRS, likes 466
  - [Voronoi - distances](shaders/ldl3W8-Voronoi_-_distances.md) - ldl3W8, likes 444
  - [Base warp fBM](shaders/tdG3Rd-Base_warp_fBM.md) - tdG3Rd, likes 401
  - [Fires](shaders/XsXSWS-Fires.md) - XsXSWS, likes 390
  - [Warping - procedural 1](shaders/4s23zz-Warping_-_procedural_1.md) - 4s23zz, likes 355
  - [Voronoise](shaders/Xd23Dh-Voronoise.md) - Xd23Dh, likes 344
  - [Hexagons - distance](shaders/Xd2GR3-Hexagons_-_distance.md) - Xd2GR3, likes 286
  - [Truchet + Kaleidoscope FTW](shaders/7lKSWW-Truchet_Kaleidoscope_FTW.md) - 7lKSWW, likes 273
  - [Lens Flare Example](shaders/4sX3Rs-Lens_Flare_Example.md) - 4sX3Rs, likes 255
  - [glow shader test 2](shaders/4dSfDK-glow_shader_test_2.md) - 4dSfDK, likes 245
  - [Combustible Voronoi](shaders/4tlSzl-Combustible_Voronoi.md) - 4tlSzl, likes 231

### geometry-sdf-demo / raymarching / single-pass

- 数量：33
- 视觉标签：abstract-pattern x16, creature-character x3, fire-energy x2, fluid-smoke-particles x1, geometry-sdf-demo x33, postprocess-image x2
- 技术标签：audio-reactive x7, fractal-iteration x10, lighting-materials x33, path-ray-tracing x9, postprocess x18, procedural-noise-fbm x14, raymarching x33, sdf-distance-field x24, temporal-feedback x8, texture-sampling x13, volumetric-rendering x6, voronoi-cellular x2
- 代表条目：
  - [Raymarching - Primitives](shaders/Xds3zN-Raymarching_-_Primitives.md) - Xds3zN, likes 1671
  - [Happy Jumping](shaders/3lsSzf-Happy_Jumping.md) - 3lsSzf, likes 911
  - [Flame](shaders/MdX3zr-Flame.md) - MdX3zr, likes 868
  - [Plasma Globe](shaders/XsjXRm-Plasma_Globe.md) - XsjXRm, likes 765
  - [Octagrams](shaders/tlVGDt-Octagrams.md) - tlVGDt, likes 535
  - [Geodesic tiling](shaders/llVXRd-Geodesic_tiling.md) - llVXRd, likes 481
  - [Let's self reflect](shaders/XfyXRV-Let_s_self_reflect.md) - XfyXRV, likes 461
  - [Wet stone](shaders/ldSSzV-Wet_stone.md) - ldSSzV, likes 450
  - [Generators](shaders/Xtf3Rn-Generators.md) - Xtf3Rn, likes 373
  - [Fish swimming](shaders/ldj3Dm-Fish_swimming.md) - ldj3Dm, likes 287
  - [Trippy Triangle](shaders/fslcDS-Trippy_Triangle.md) - fslcDS, likes 287
  - [Full Spectrum Cyber](shaders/XcXXzS-Full_Spectrum_Cyber.md) - XcXXzS, likes 286

### abstract-pattern / raymarching / single-pass

- 数量：25
- 视觉标签：abstract-pattern x25, architecture-city x2, fire-energy x2, fluid-smoke-particles x1, postprocess-image x2
- 技术标签：audio-reactive x9, fractal-iteration x9, height-field x3, lighting-materials x24, path-ray-tracing x3, postprocess x11, procedural-noise-fbm x16, raymarching x25, sdf-distance-field x12, temporal-feedback x8, texture-sampling x14, volumetric-rendering x9, voronoi-cellular x4
- 代表条目：
  - [Perspex Web Lattice](shaders/Mld3Rn-Perspex_Web_Lattice.md) - Mld3Rn, likes 602
  - [Skyline](shaders/XtsSWs-Skyline.md) - XtsSWs, likes 424
  - [Demo - Volumetric Lines](shaders/4slGz4-Demo_-_Volumetric_Lines.md) - 4slGz4, likes 406
  - [Warped Extruded Skewed Grid](shaders/wtfBDf-Warped_Extruded_Skewed_Grid.md) - wtfBDf, likes 372
  - [Glitch transform](shaders/XtyXzW-Glitch_transform.md) - XtyXzW, likes 363
  - [Magnetismic](shaders/XlB3zV-Magnetismic.md) - XlB3zV, likes 359
  - [Raymarched Hexagonal Truchet](shaders/4td3zj-Raymarched_Hexagonal_Truchet.md) - 4td3zj, likes 332
  - [Neon Lit Hexagons](shaders/MsVfz1-Neon_Lit_Hexagons.md) - MsVfz1, likes 325
  - [Hexagonal Maze Flow](shaders/llSyDh-Hexagonal_Maze_Flow.md) - llSyDh, likes 263
  - [Storm](shaders/Xd23zh-Storm.md) - Xd23zh, likes 255
  - [Hologram Boxes](shaders/3tX3R4-Hologram_Boxes.md) - 3tX3R4, likes 206
  - [Cellular Tiled Tunnel](shaders/MscSDB-Cellular_Tiled_Tunnel.md) - MscSDB, likes 192

### water-ocean / raymarching / single-pass

- 数量：25
- 视觉标签：abstract-pattern x17, architecture-city x2, cloud-sky-atmosphere x10, creature-character x3, fire-energy x1, fluid-smoke-particles x1, fractal-form x2, geometry-sdf-demo x8, space-astronomy x4, terrain-nature x6, ui-text-game x1, water-ocean x25
- 技术标签：audio-reactive x6, fractal-iteration x9, height-field x4, lighting-materials x25, path-ray-tracing x5, postprocess x17, procedural-noise-fbm x15, raymarching x25, sdf-distance-field x16, simulation x2, temporal-feedback x8, texture-sampling x17, volumetric-rendering x15, voronoi-cellular x1
- 代表条目：
  - [Snail](shaders/ld3Gz2-Snail.md) - ld3Gz2, likes 798
  - [Tribute - Journey!](shaders/ldlcRf-Tribute_-_Journey_.md) - ldlcRf, likes 773
  - [Very fast procedural ocean](shaders/MdXyzX-Very_fast_procedural_ocean.md) - MdXyzX, likes 685
  - [Where the River Goes](shaders/Xl2XRW-Where_the_River_Goes.md) - Xl2XRW, likes 399
  - [Luminescence](shaders/4sXBRn-Luminescence.md) - 4sXBRn, likes 385
  - [Buoy](shaders/XdsGDB-Buoy.md) - XdsGDB, likes 373
  - [Oceanic](shaders/4sXGRM-Oceanic.md) - 4sXGRM, likes 324
  - [Spout](shaders/lsXGzH-Spout.md) - lsXGzH, likes 305
  - [Tiny Planet Clouds](shaders/ldyXRw-Tiny_Planet_Clouds.md) - ldyXRw, likes 296
  - [Misty Lake](shaders/MsB3WR-Misty_Lake.md) - MsB3WR, likes 281
  - [Dolphin](shaders/4sS3zG-Dolphin.md) - 4sS3zG, likes 275
  - [Accretion [312]](shaders/WcKXDV-Accretion_312_.md) - WcKXDV, likes 237

### cloud-sky-atmosphere / raymarching / buffered

- 数量：24
- 视觉标签：abstract-pattern x16, architecture-city x5, cloud-sky-atmosphere x24, fire-energy x5, fluid-smoke-particles x1, fractal-form x1, geometry-sdf-demo x6, postprocess-image x5, space-astronomy x10, terrain-nature x10, ui-text-game x3
- 技术标签：audio-reactive x9, fractal-iteration x10, height-field x4, lighting-materials x24, path-ray-tracing x8, postprocess x23, procedural-noise-fbm x18, raymarching x24, sdf-distance-field x14, simulation x5, temporal-feedback x18, texture-sampling x24, volumetric-rendering x21, voronoi-cellular x4
- 代表条目：
  - [Rainforest](shaders/4ttSWf-Rainforest.md) - 4ttSWf, likes 1336
  - [Sirenian Dawn](shaders/XsyGWV-Sirenian_Dawn.md) - XsyGWV, likes 612
  - [Volcanic](shaders/XsX3RB-Volcanic.md) - XsX3RB, likes 511
  - [Himalayas](shaders/MdGfzh-Himalayas.md) - MdGfzh, likes 433
  - [Meta CRT](shaders/4dlyWX-Meta_CRT.md) - 4dlyWX, likes 400
  - [Tree in the wind](shaders/tdjyzz-Tree_in_the_wind.md) - tdjyzz, likes 378
  - [English Lane](shaders/fsXXzX-English_Lane.md) - fsXXzX, likes 353
  - [STELLAR CLOUDS](shaders/DtdSz7-STELLAR_CLOUDS.md) - DtdSz7, likes 336
  - [Quake / Introduction](shaders/lsKfWd-Quake_Introduction.md) - lsKfWd, likes 314
  - [Red Crash - Procedural GFX](shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) - ssBGRG, likes 278
  - [Clickable Starfield](shaders/XlcSDr-Clickable_Starfield.md) - XlcSDr, likes 264
  - [Shader Rally](shaders/XdcGWS-Shader_Rally.md) - XdcGWS, likes 258

### uncategorized / raymarching / single-pass

- 数量：18
- 视觉标签：uncategorized x18
- 技术标签：audio-reactive x2, fractal-iteration x4, lighting-materials x17, path-ray-tracing x4, postprocess x3, raymarching x18, sdf-distance-field x9, temporal-feedback x3, texture-sampling x4, volumetric-rendering x5
- 代表条目：
  - [VolumetricIntegration](shaders/XlBSRz-VolumetricIntegration.md) - XlBSRz, likes 564
  - [furball](shaders/XsfGWN-furball.md) - XsfGWN, likes 401
  - [Raymarching in Raymarching](shaders/wlSGWy-Raymarching_in_Raymarching.md) - wlSGWy, likes 304
  - [Tribute to Marc-Antoine Mathieu](shaders/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) - XlfBR7, likes 280
  - [Soft Shadow Variation](shaders/lsKcDD-Soft_Shadow_Variation.md) - lsKcDD, likes 232
  - [Reprojection](shaders/XdlGzH-Reprojection.md) - XdlGzH, likes 229
  - [Liberation of the True Self](shaders/tlGfzd-Liberation_of_the_True_Self.md) - tlGfzd, likes 228
  - [Ray Marching: Part 1](shaders/llt3R4-Ray_Marching_Part_1.md) - llt3R4, likes 223
  - [Branchless Voxel Raycasting](shaders/4dX3zl-Branchless_Voxel_Raycasting.md) - 4dX3zl, likes 188
  - [Raymarching Basic](shaders/Ml2XRD-Raymarching_Basic.md) - Ml2XRD, likes 177
  - [Ray Marching: Part 6](shaders/4tcGDr-Ray_Marching_Part_6.md) - 4tcGDr, likes 172
  - [Structures](shaders/Ms2SDc-Structures.md) - Ms2SDc, likes 167

### water-ocean / raymarching / buffered

- 数量：15
- 视觉标签：abstract-pattern x11, architecture-city x1, cloud-sky-atmosphere x9, fire-energy x3, fluid-smoke-particles x1, fractal-form x1, geometry-sdf-demo x5, postprocess-image x2, space-astronomy x4, terrain-nature x5, ui-text-game x1, water-ocean x15
- 技术标签：audio-reactive x8, fractal-iteration x4, height-field x4, lighting-materials x15, path-ray-tracing x6, postprocess x13, procedural-noise-fbm x12, raymarching x15, sdf-distance-field x12, simulation x5, temporal-feedback x10, texture-sampling x15, volumetric-rendering x9
- 代表条目：
  - [Goo](shaders/lllBDM-Goo.md) - lllBDM, likes 551
  - [Enscape Cube](shaders/4dSBDt-Enscape_Cube.md) - 4dSBDt, likes 432
  - [Cloudy Terrain](shaders/MdlGW7-Cloudy_Terrain.md) - MdlGW7, likes 401
  - [Turn n' Burn](shaders/MlscWX-Turn_n_Burn.md) - MlscWX, likes 236
  - [OCEAN ELEMENTAL](shaders/NdS3zK-OCEAN_ELEMENTAL.md) - NdS3zK, likes 229
  - [Sunset Drive Unlimited](shaders/wtS3W3-Sunset_Drive_Unlimited.md) - wtS3W3, likes 212
  - [Blueprint of the Architekt](shaders/4tySDW-Blueprint_of_the_Architekt.md) - 4tySDW, likes 205
  - [Surfer Boy](shaders/ldd3DX-Surfer_Boy.md) - ldd3DX, likes 205
  - [Green Field Diorama](shaders/7dSGW1-Green_Field_Diorama.md) - 7dSGW1, likes 183
  - [Liquid in glass](shaders/3tfcRS-Liquid_in_glass.md) - 3tfcRS, likes 179
  - [Malmousque](shaders/fldSRB-Malmousque.md) - fldSRB, likes 154
  - [Castaway](shaders/wt3XDj-Castaway.md) - wt3XDj, likes 150

### fractal-form / raymarching / single-pass

- 数量：14
- 视觉标签：abstract-pattern x4, creature-character x1, fire-energy x1, fractal-form x14, geometry-sdf-demo x6, postprocess-image x1
- 技术标签：audio-reactive x3, fractal-iteration x14, lighting-materials x14, path-ray-tracing x1, postprocess x5, procedural-noise-fbm x5, raymarching x14, sdf-distance-field x10, temporal-feedback x1, texture-sampling x6, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [Playing marble](shaders/MtX3Ws-Playing_marble.md) - MtX3Ws, likes 794
  - [Fractal Flythrough](shaders/4s3SRN-Fractal_Flythrough.md) - 4s3SRN, likes 293
  - [Exit the Matrix](shaders/NlsXDH-Exit_the_Matrix.md) - NlsXDH, likes 283
  - [mandelbulb_](shaders/MdXSWn-mandelbulb_.md) - MdXSWn, likes 281
  - [Menger Journey](shaders/Mdf3z7-Menger_Journey.md) - Mdf3z7, likes 269
  - [Apollonian](shaders/4ds3zn-Apollonian.md) - 4ds3zn, likes 263
  - [Protophore](shaders/XljGDz-Protophore.md) - XljGDz, likes 236
  - [Monster](shaders/4sX3R2-Monster.md) - 4sX3R2, likes 217
  - [Julia - Quaternion 1](shaders/MsfGRr-Julia_-_Quaternion_1.md) - MsfGRr, likes 214
  - [Sphere FBM](shaders/Ws3XWl-Sphere_FBM.md) - Ws3XWl, likes 192
  - [Winding Menger Tunnel](shaders/4scXzn-Winding_Menger_Tunnel.md) - 4scXzn, likes 181
  - [a study of glass](shaders/lttBzN-a_study_of_glass.md) - lttBzN, likes 170

### terrain-nature / raymarching / single-pass

- 数量：14
- 视觉标签：abstract-pattern x10, architecture-city x3, fire-energy x3, fluid-smoke-particles x1, fractal-form x3, geometry-sdf-demo x3, postprocess-image x1, space-astronomy x1, terrain-nature x14
- 技术标签：audio-reactive x3, fractal-iteration x5, lighting-materials x13, path-ray-tracing x1, postprocess x7, procedural-noise-fbm x7, raymarching x14, sdf-distance-field x8, temporal-feedback x6, texture-sampling x10, volumetric-rendering x3, voronoi-cellular x2
- 代表条目：
  - [Voxel Edges](shaders/4dfGzs-Voxel_Edges.md) - 4dfGzs, likes 772
  - [[2TC 15] Mystery Mountains](shaders/llsGW7-_2TC_15_Mystery_Mountains.md) - llsGW7, likes 458
  - [Canyon](shaders/MdBGzG-Canyon.md) - MdBGzG, likes 308
  - [fractal trees gif](shaders/llXfRr-fractal_trees_gif.md) - llXfRr, likes 272
  - [Abstract Terrain Objects](shaders/ttXGWH-Abstract_Terrain_Objects.md) - ttXGWH, likes 247
  - [Abstract Plane](shaders/4sGSRV-Abstract_Plane.md) - 4sGSRV, likes 207
  - [Insect](shaders/Mss3zM-Insect.md) - Mss3zM, likes 196
  - [[TWITCH] Mandelbox Sweeper](shaders/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) - 3lyXDm, likes 194
  - [Plants growing from nowhere](shaders/cdVXDK-Plants_growing_from_nowhere.md) - cdVXDK, likes 183
  - [Woods](shaders/XsfGD4-Woods.md) - XsfGD4, likes 175
  - [Isometric City 2.5D](shaders/MljXzz-Isometric_City_2.5D.md) - MljXzz, likes 164
  - [Unreal Intro](shaders/ls2SDD-Unreal_Intro.md) - ls2SDD, likes 163

### geometry-sdf-demo / sdf-distance-field / single-pass

- 数量：13
- 视觉标签：abstract-pattern x3, architecture-city x1, creature-character x2, fire-energy x2, geometry-sdf-demo x13, postprocess-image x1
- 技术标签：audio-reactive x5, fractal-iteration x5, height-field x1, lighting-materials x12, postprocess x5, procedural-noise-fbm x3, sdf-distance-field x13, temporal-feedback x2, texture-sampling x3, voronoi-cellular x1
- 代表条目：
  - [Ether](shaders/MsjSW3-Ether.md) - MsjSW3, likes 481
  - [2d signed distance functions](shaders/4dfXDn-2d_signed_distance_functions.md) - 4dfXDn, likes 440
  - [Bubble rings](shaders/WdB3Dw-Bubble_rings.md) - WdB3Dw, likes 328
  - [[SH18] Woman](shaders/4tdcWS-_SH18_Woman.md) - 4tdcWS, likes 207
  - [Whack-A-Mole Pistons](shaders/WtXcWB-Whack-A-Mole_Pistons.md) - WtXcWB, likes 198
  - [Shaderdough fairy](shaders/4lGyW1-Shaderdough_fairy.md) - 4lGyW1, likes 196
  - [SDF Tracing Visualization](shaders/lslXD8-SDF_Tracing_Visualization.md) - lslXD8, likes 190
  - [Shaderdough](shaders/4tc3WB-Shaderdough.md) - 4tc3WB, likes 167
  - [Umbrellar](shaders/4t2SRh-Umbrellar.md) - 4t2SRh, likes 161
  - [KITTIES!!](shaders/7lcyz8-KITTIES_.md) - 7lcyz8, likes 157
  - [Infinite City](shaders/4df3DS-Infinite_City.md) - 4df3DS, likes 153
  - [Icosahedron twist](shaders/Mtc3RX-Icosahedron_twist.md) - Mtc3RX, likes 152

### geometry-sdf-demo / raymarching / buffered

- 数量：11
- 视觉标签：abstract-pattern x2, architecture-city x1, creature-character x2, fire-energy x1, geometry-sdf-demo x11, postprocess-image x2, ui-text-game x2
- 技术标签：audio-reactive x1, fractal-iteration x1, height-field x1, lighting-materials x11, path-ray-tracing x3, postprocess x9, procedural-noise-fbm x5, raymarching x11, sdf-distance-field x9, temporal-feedback x5, texture-sampling x9, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [[SH17C] Physically Based Shading](shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) - 4sSfzK, likes 618
  - [Refractive Polyhedron](shaders/DtjSWh-Refractive_Polyhedron.md) - DtjSWh, likes 272
  - [Neon World](shaders/MlscDj-Neon_World.md) - MlscDj, likes 230
  - [IcePrimitives](shaders/MscXzn-IcePrimitives.md) - MscXzn, likes 224
  - [[SH18] The Eye](shaders/MsKBDG-_SH18_The_Eye.md) - MsKBDG, likes 219
  - [Ray Tracing - Primitives](shaders/tl23Rm-Ray_Tracing_-_Primitives.md) - tl23Rm, likes 218
  - [Alien corridor](shaders/4slyRs-Alien_corridor.md) - 4slyRs, likes 201
  - [Ishigami Kouko](shaders/lcV3Dt-Ishigami_Kouko.md) - lcV3Dt, likes 169
  - [Refraction + post proc](shaders/flGyDd-Refraction_post_proc.md) - flGyDd, likes 166
  - [Alexander horned sphere zoom](shaders/ttyGzW-Alexander_horned_sphere_zoom.md) - ttyGzW, likes 159
  - [[SH17C] Let's Make A Ray Marcher](shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) - MdBfRK, likes 148

### abstract-pattern / raymarching / buffered

- 数量：10
- 视觉标签：abstract-pattern x10, creature-character x2, fire-energy x1, postprocess-image x2
- 技术标签：audio-reactive x4, fractal-iteration x4, height-field x1, lighting-materials x10, path-ray-tracing x5, postprocess x6, procedural-noise-fbm x5, raymarching x10, sdf-distance-field x6, temporal-feedback x7, texture-sampling x10, volumetric-rendering x6, voronoi-cellular x1
- 代表条目：
  - [Rhodium liquid carbon](shaders/llK3Dy-Rhodium_liquid_carbon.md) - llK3Dy, likes 729
  - [Taste of Noise 7](shaders/NddSWs-Taste_of_Noise_7.md) - NddSWs, likes 474
  - [Noise Contour](shaders/MscSzf-Noise_Contour.md) - MscSzf, likes 348
  - [[SH18] Human Document](shaders/XtcyW4-_SH18_Human_Document.md) - XtcyW4, likes 274
  - [Fractured Orb](shaders/ttycWW-Fractured_Orb.md) - ttycWW, likes 268
  - [Precalculated Voronoi Heightmap](shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) - ldtGWj, likes 237
  - [stochastic path tracer v1](shaders/4ddcRn-stochastic_path_tracer_v1.md) - 4ddcRn, likes 174
  - [tardigrade](shaders/ldcyW4-tardigrade.md) - ldcyW4, likes 172
  - [Spectral Path Tracer Test](shaders/4s3cRr-Spectral_Path_Tracer_Test.md) - 4s3cRr, likes 165
  - [[SH18] BabyToy](shaders/lldyWn-_SH18_BabyToy.md) - lldyWn, likes 151

### cloud-sky-atmosphere / procedural-noise-fbm / single-pass

- 数量：10
- 视觉标签：abstract-pattern x9, cloud-sky-atmosphere x10, creature-character x1, fire-energy x1, fractal-form x2, space-astronomy x4
- 技术标签：audio-reactive x3, fractal-iteration x5, lighting-materials x9, postprocess x3, procedural-noise-fbm x10, temporal-feedback x1, texture-sampling x6, volumetric-rendering x7
- 代表条目：
  - [2D Clouds](shaders/4tdSWr-2D_Clouds.md) - 4tdSWr, likes 721
  - [jetstream](shaders/XlsGRs-jetstream.md) - XlsGRs, likes 292
  - [[SH16B] WIP: Warp Tunnel](shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) - XtdGR7, likes 259
  - [Pegasus Galaxy](shaders/lty3Rt-Pegasus_Galaxy.md) - lty3Rt, likes 244
  - [textured ellipsoids](shaders/XsfXW8-textured_ellipsoids.md) - XsfXW8, likes 239
  - [doski canady](shaders/ldS3Wm-doski_canady.md) - ldS3Wm, likes 231
  - [The sun, the sky and the clouds](shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md) - tdSXzD, likes 229
  - [Weather](shaders/4dsXWn-Weather.md) - 4dsXWn, likes 204
  - [♫ Sailing Beyond - Hyper Tunnel](shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) - 4t2cR1, likes 182
  - [Volume raycasting](shaders/lss3zr-Volume_raycasting.md) - lss3zr, likes 160

### terrain-nature / raymarching / buffered

- 数量：10
- 视觉标签：abstract-pattern x8, architecture-city x2, fire-energy x1, geometry-sdf-demo x5, postprocess-image x1, space-astronomy x3, terrain-nature x10, ui-text-game x2
- 技术标签：audio-reactive x6, fractal-iteration x3, height-field x2, lighting-materials x10, path-ray-tracing x6, postprocess x7, procedural-noise-fbm x10, raymarching x10, sdf-distance-field x8, simulation x3, temporal-feedback x7, texture-sampling x10, volumetric-rendering x5, voronoi-cellular x3
- 代表条目：
  - [Elevated](shaders/MdX3Rr-Elevated.md) - MdX3Rr, likes 787
  - [Selfie Girl](shaders/WsSBzh-Selfie_Girl.md) - WsSBzh, likes 649
  - [Greek Temple](shaders/ldScDh-Greek_Temple.md) - ldScDh, likes 357
  - [Ladybug](shaders/4tByz3-Ladybug.md) - 4tByz3, likes 298
  - [Mouse-Paint Eroded Mountains](shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) - sf23W1, likes 237
  - [Terrain Erosion Noise](shaders/7ljcRW-Terrain_Erosion_Noise.md) - 7ljcRW, likes 191
  - [Crossy Penguin [MIGJRV]](shaders/4dKXDG-Crossy_Penguin_MIGJRV_.md) - 4dKXDG, likes 180
  - [[SH16C] Doom](shaders/lldGDr-_SH16C_Doom.md) - lldGDr, likes 160
  - [MountainBytes: PPPP 4KiB Windows](shaders/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) - lX2GzD, likes 160
  - [Elephant](shaders/4dKGWm-Elephant.md) - 4dKGWm, likes 153

### space-astronomy / fractal-iteration / single-pass

- 数量：9
- 视觉标签：abstract-pattern x1, architecture-city x1, fire-energy x1, fluid-smoke-particles x1, fractal-form x6, space-astronomy x9
- 技术标签：audio-reactive x3, fractal-iteration x9, lighting-materials x1, postprocess x2, temporal-feedback x1, texture-sampling x3, volumetric-rendering x2
- 代表条目：
  - [Star Nest](shaders/XlfGRj-Star_Nest.md) - XlfGRj, likes 1172
  - [Simplicity Galaxy](shaders/MslGWN-Simplicity_Galaxy.md) - MslGWN, likes 603
  - [Starship [320]](shaders/l3cfW4-Starship_320_.md) - l3cfW4, likes 408
  - [Singularity [381]](shaders/3csSWB-Singularity_381_.md) - 3csSWB, likes 370
  - [Hot Shower](shaders/4lf3Rj-Hot_Shower.md) - 4lf3Rj, likes 328
  - [Cosmic [256 Chars]](shaders/msjXRK-Cosmic_256_Chars_.md) - msjXRK, likes 237
  - [mandelbrot orbit trap periods](shaders/Wl2Gz1-mandelbrot_orbit_trap_periods.md) - Wl2Gz1, likes 201
  - [Warp speed](shaders/Msl3WH-Warp_speed.md) - Msl3WH, likes 179
  - [Path to the colorful infinity](shaders/WtjyzR-Path_to_the_colorful_infinity.md) - WtjyzR, likes 165

### space-astronomy / procedural-noise-fbm / single-pass

- 数量：9
- 视觉标签：abstract-pattern x9, architecture-city x1, creature-character x2, fire-energy x2, fluid-smoke-particles x1, geometry-sdf-demo x1, postprocess-image x2, space-astronomy x9, ui-text-game x1
- 技术标签：audio-reactive x1, lighting-materials x8, path-ray-tracing x1, postprocess x2, procedural-noise-fbm x9, temporal-feedback x1, texture-sampling x5
- 代表条目：
  - [Main Sequence Star](shaders/4dXGR4-Main_Sequence_Star.md) - 4dXGR4, likes 482
  - [Sparks drifting](shaders/MlKSWm-Sparks_drifting.md) - MlKSWm, likes 465
  - [Interstellar](shaders/Xdl3D2-Interstellar.md) - Xdl3D2, likes 383
  - [Noise blur](shaders/4dlGDN-Noise_blur.md) - 4dlGDN, likes 263
  - [Isoline triangle](shaders/Xt3yDS-Isoline_triangle.md) - Xt3yDS, likes 207
  - [dithering: Color Banding Removal](shaders/MslGR8-dithering_Color_Banding_Removal.md) - MslGR8, likes 180
  - [Awesome star](shaders/4lfSzS-Awesome_star.md) - 4lfSzS, likes 160
  - [Cyberspace data warehouse](shaders/NlK3Wt-Cyberspace_data_warehouse.md) - NlK3Wt, likes 160
  - [Dying Universe](shaders/MllSDX-Dying_Universe.md) - MllSDX, likes 157

### space-astronomy / raymarching / single-pass

- 数量：9
- 视觉标签：abstract-pattern x5, architecture-city x2, fire-energy x1, fluid-smoke-particles x1, fractal-form x3, geometry-sdf-demo x4, postprocess-image x1, space-astronomy x9
- 技术标签：audio-reactive x1, fractal-iteration x4, lighting-materials x9, postprocess x3, procedural-noise-fbm x5, raymarching x9, sdf-distance-field x5, temporal-feedback x5, texture-sampling x4, volumetric-rendering x4, voronoi-cellular x1
- 代表条目：
  - [Phantom Star for CineShader](shaders/ttKGDt-Phantom_Star_for_CineShader.md) - ttKGDt, likes 440
  - [Tokyo](shaders/Xtf3zn-Tokyo.md) - Xtf3zn, likes 261
  - [Flames](shaders/MsXGRf-Flames.md) - MsXGRf, likes 230
  - [Planet Fall](shaders/lltBWB-Planet_Fall.md) - lltBWB, likes 184
  - [Hyperbolic Group Limit Set](shaders/NstSDs-Hyperbolic_Group_Limit_Set.md) - NstSDs, likes 181
  - [Gas Giant!](shaders/llj3zV-Gas_Giant_.md) - llj3zV, likes 170
  - [Industrial Complex](shaders/MtdSWS-Industrial_Complex.md) - MtdSWS, likes 162
  - [Inside the torus](shaders/XcS3zK-Inside_the_torus.md) - XcS3zK, likes 162
  - [Black hole with accretion disk](shaders/tsBXW3-Black_hole_with_accretion_disk.md) - tsBXW3, likes 161

### uncategorized / basic-fragment-shader / single-pass

- 数量：9
- 视觉标签：uncategorized x9
- 技术标签：basic-fragment-shader x9
- 代表条目：
  - [Creation by Silexars](shaders/XsXXDn-Creation_by_Silexars.md) - XsXXDn, likes 1351
  - [Bubbles](shaders/4dl3zn-Bubbles.md) - 4dl3zn, likes 360
  - [[SIG2014] - Total Noob](shaders/XdlSDs-_SIG2014_-_Total_Noob.md) - XdlSDs, likes 291
  - [Pretty Hip](shaders/XsBfRW-Pretty_Hip.md) - XsBfRW, likes 199
  - [Da Rasterizer](shaders/MsjSzz-Da_Rasterizer.md) - MsjSzz, likes 194
  - [Bandlimited Synthesis 1](shaders/WtScDt-Bandlimited_Synthesis_1.md) - WtScDt, likes 186
  - [Ring Twister](shaders/Xt23z3-Ring_Twister.md) - Xt23z3, likes 181
  - [Gaussian Splatting 3](shaders/dtSfDD-Gaussian_Splatting_3.md) - dtSfDD, likes 164
  - [Linear To Hilbert](shaders/llGcDm-Linear_To_Hilbert.md) - llGcDm, likes 157

### abstract-pattern / procedural-noise-fbm / buffered

- 数量：8
- 视觉标签：abstract-pattern x8, creature-character x1, fire-energy x1, fluid-smoke-particles x3, postprocess-image x1, ui-text-game x1
- 技术标签：lighting-materials x6, postprocess x3, procedural-noise-fbm x8, simulation x2, temporal-feedback x6, texture-sampling x8, volumetric-rendering x2
- 代表条目：
  - [isovalues 3](shaders/ldfczS-isovalues_3.md) - ldfczS, likes 349
  - [Sinuous](shaders/4sGSDw-Sinuous.md) - 4sGSDw, likes 304
  - [[SH16C] Voxel Game](shaders/MtcGDH-_SH16C_Voxel_Game.md) - MtcGDH, likes 289
  - [Hex marching](shaders/NdKyDw-Hex_marching.md) - NdKyDw, likes 254
  - [Dynamism](shaders/MtKSWW-Dynamism.md) - MtKSWW, likes 244
  - [Lover](shaders/fsjyR3-Lover.md) - fsjyR3, likes 177
  - [Curling Smoke](shaders/cl23Wt-Curling_Smoke.md) - cl23Wt, likes 162
  - [Satin Flow](shaders/Mstczn-Satin_Flow.md) - Mstczn, likes 161

### cloud-sky-atmosphere / raymarching / other-pass

- 数量：8
- 视觉标签：abstract-pattern x6, cloud-sky-atmosphere x8, fire-energy x1, fluid-smoke-particles x2, geometry-sdf-demo x3, space-astronomy x2, terrain-nature x1
- 技术标签：audio-reactive x7, fractal-iteration x3, lighting-materials x8, path-ray-tracing x2, postprocess x5, procedural-noise-fbm x6, raymarching x8, sdf-distance-field x4, temporal-feedback x6, texture-sampling x7, volumetric-rendering x2, voronoi-cellular x1
- 代表条目：
  - [[NV15] Space Curvature](shaders/llj3Rz-_NV15_Space_Curvature.md) - llj3Rz, likes 642
  - [Xyptonjtroz](shaders/4ts3z2-Xyptonjtroz.md) - 4ts3z2, likes 453
  - [Volumetric lighting](shaders/tdjBR1-Volumetric_lighting.md) - tdjBR1, likes 415
  - [Frozen wasteland](shaders/Xls3D2-Frozen_wasteland.md) - Xls3D2, likes 365
  - [Neptune Racing](shaders/XtX3Rr-Neptune_Racing.md) - XtX3Rr, likes 218
  - [DULL SKULL - Prometheus](shaders/DlyyWR-DULL_SKULL_-_Prometheus.md) - DlyyWR, likes 180
  - [ [SIG15] Oblivion](shaders/XtfXDN-_SIG15_Oblivion.md) - XtfXDN, likes 175
  - [Fidget Cube](shaders/M3sXDS-Fidget_Cube.md) - M3sXDS, likes 153

### fire-energy / raymarching / single-pass

- 数量：7
- 视觉标签：fire-energy x7, fluid-smoke-particles x1
- 技术标签：audio-reactive x3, fractal-iteration x4, lighting-materials x7, path-ray-tracing x2, postprocess x4, raymarching x7, sdf-distance-field x3, simulation x1, temporal-feedback x4, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Abstract Glassy Field](shaders/4ttGDH-Abstract_Glassy_Field.md) - 4ttGDH, likes 357
  - [ED-209](shaders/wsGczG-ED-209.md) - wsGczG, likes 271
  - [Just another cube](shaders/3XdXRr-Just_another_cube.md) - 3XdXRr, likes 252
  - [Clearly a bug](shaders/33cGDj-Clearly_a_bug.md) - 33cGDj, likes 235
  - [3D Fire [340]](shaders/3XXSWS-3D_Fire_340_.md) - 3XXSWS, likes 224
  - [4D Beats](shaders/tfK3Dy-4D_Beats.md) - tfK3Dy, likes 187
  - [@Party Concert Visuals 2020](shaders/WtscW4-_Party_Concert_Visuals_2020.md) - WtscW4, likes 156

### fractal-form / fractal-iteration / single-pass

- 数量：7
- 视觉标签：abstract-pattern x1, architecture-city x1, fractal-form x7, geometry-sdf-demo x1, postprocess-image x1
- 技术标签：fractal-iteration x7, lighting-materials x3, path-ray-tracing x1, texture-sampling x3, volumetric-rendering x1
- 代表条目：
  - [Circuits](shaders/XlX3Rj-Circuits.md) - XlX3Rj, likes 264
  - [Simplicity](shaders/lslGWr-Simplicity.md) - lslGWr, likes 240
  - [Apollian with a twist](shaders/Wl3fzM-Apollian_with_a_twist.md) - Wl3fzM, likes 225
  - [Ethereal](shaders/ltB3DG-Ethereal.md) - ltB3DG, likes 192
  - [Mandelbrot - distance](shaders/lsX3W4-Mandelbrot_-_distance.md) - lsX3W4, likes 186
  - [Fractal Tiling](shaders/Ml2GWy-Fractal_Tiling.md) - Ml2GWy, likes 174
  - [Fractal Texturing](shaders/mds3R4-Fractal_Texturing.md) - mds3R4, likes 157

### fractal-form / raymarching / buffered

- 数量：7
- 视觉标签：abstract-pattern x2, architecture-city x2, fluid-smoke-particles x1, fractal-form x7, geometry-sdf-demo x2, postprocess-image x1
- 技术标签：fractal-iteration x7, lighting-materials x6, path-ray-tracing x3, postprocess x6, procedural-noise-fbm x1, raymarching x7, sdf-distance-field x4, simulation x1, temporal-feedback x3, texture-sampling x7, volumetric-rendering x2
- 代表条目：
  - [Inside the mandelbulb II](shaders/mtScRc-Inside_the_mandelbulb_II.md) - mtScRc, likes 330
  - [Dust [417 Chars]](shaders/cdG3Wd-Dust_417_Chars_.md) - cdG3Wd, likes 294
  - [Colored lines](shaders/tsBSWD-Colored_lines.md) - tsBSWD, likes 221
  - [Basic Montecarlo](shaders/MsdGzl-Basic_Montecarlo.md) - MsdGzl, likes 218
  - [Saturday weirdness](shaders/43jXWt-Saturday_weirdness.md) - 43jXWt, likes 175
  - [Fractal Explorer Multi-res.](shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) - MdV3Wz, likes 165
  - [Julia - Quaternion 3](shaders/3tsyzl-Julia_-_Quaternion_3.md) - 3tsyzl, likes 158

### uncategorized / lighting-materials / single-pass

- 数量：7
- 视觉标签：uncategorized x7
- 技术标签：audio-reactive x1, lighting-materials x7, texture-sampling x4
- 代表条目：
  - [notebook drawings](shaders/XtVGD1-notebook_drawings.md) - XtVGD1, likes 572
  - [Oblivion radar](shaders/4s2SRt-Oblivion_radar.md) - 4s2SRt, likes 353
  - [Ray Marching Experiment n°35](shaders/4t2SWW-Ray_Marching_Experiment_n_35.md) - 4t2SWW, likes 225
  - [rosace 3c](shaders/Ms3SzB-rosace_3c.md) - Ms3SzB, likes 223
  - [Hexagone](shaders/wsl3WB-Hexagone.md) - wsl3WB, likes 192
  - [Rasterizer - Object](shaders/4slGzn-Rasterizer_-_Object.md) - 4slGzn, likes 192
  - [Load Custom Textures](shaders/lsGGDd-Load_Custom_Textures.md) - lsGGDd, likes 168

### water-ocean / raymarching / other-pass

- 数量：7
- 视觉标签：abstract-pattern x4, cloud-sky-atmosphere x2, fire-energy x1, geometry-sdf-demo x2, postprocess-image x2, space-astronomy x2, terrain-nature x1, water-ocean x7
- 技术标签：audio-reactive x6, fractal-iteration x3, height-field x2, lighting-materials x7, path-ray-tracing x2, postprocess x2, procedural-noise-fbm x4, raymarching x7, sdf-distance-field x3, temporal-feedback x1, texture-sampling x4, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [Planet Shadertoy](shaders/4tjGRh-Planet_Shadertoy.md) - 4tjGRh, likes 481
  - [Miracle Snowflakes](shaders/Xsd3zf-Miracle_Snowflakes.md) - Xsd3zf, likes 222
  - [Abandoned base](shaders/XsSSRW-Abandoned_base.md) - XsSSRW, likes 173
  - [Terminator](shaders/MdSXzG-Terminator.md) - MdSXzG, likes 164
  - [sin_wave](shaders/tsKSzR-sin_wave.md) - tsKSzR, likes 162
  - [Cross-Galactic Ocean](shaders/4l2XWh-Cross-Galactic_Ocean.md) - 4l2XWh, likes 153
  - [Random Subdivision Traversal](shaders/W3VXWc-Random_Subdivision_Traversal.md) - W3VXWc, likes 149

### abstract-pattern / lighting-materials / single-pass

- 数量：6
- 视觉标签：abstract-pattern x6, architecture-city x1, fire-energy x1, ui-text-game x2
- 技术标签：lighting-materials x6, postprocess x1, temporal-feedback x1, texture-sampling x2
- 代表条目：
  - [Abstract Corridor](shaders/MlXSWX-Abstract_Corridor.md) - MlXSWX, likes 414
  - [UI noise halo](shaders/3tBGRm-UI_noise_halo.md) - 3tBGRm, likes 291
  - [Rainier mood](shaders/ldfyzl-Rainier_mood.md) - ldfyzl, likes 290
  - [noise distributions](shaders/4ssXRX-noise_distributions.md) - 4ssXRX, likes 213
  - [Dark Transit](shaders/WcdczB-Dark_Transit.md) - WcdczB, likes 169
  - [TextCandy](shaders/4sfGRH-TextCandy.md) - 4sfGRH, likes 164

### abstract-pattern / sdf-distance-field / single-pass

- 数量：6
- 视觉标签：abstract-pattern x6, fire-energy x1
- 技术标签：fractal-iteration x2, lighting-materials x4, postprocess x3, procedural-noise-fbm x4, sdf-distance-field x6, temporal-feedback x2, texture-sampling x1, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [Triangle Grid Contouring](shaders/WtfGDX-Triangle_Grid_Contouring.md) - WtfGDX, likes 362
  - [Brush Experiment 3](shaders/ltj3Wc-Brush_Experiment_3.md) - ltj3Wc, likes 340
  - [Sun surface](shaders/XlSSzK-Sun_surface.md) - XlSSzK, likes 282
  - [electron](shaders/MslGRn-electron.md) - MslGRn, likes 200
  - [A Spiral of Circles](shaders/Md2yWR-A_Spiral_of_Circles.md) - Md2yWR, likes 155
  - [Poincare Disc Animation](shaders/mlGfzV-Poincare_Disc_Animation.md) - mlGfzV, likes 152

### cloud-sky-atmosphere / procedural-noise-fbm / buffered

- 数量：6
- 视觉标签：abstract-pattern x4, cloud-sky-atmosphere x6, fire-energy x1, fluid-smoke-particles x2, space-astronomy x3, ui-text-game x2
- 技术标签：audio-reactive x1, fractal-iteration x1, lighting-materials x5, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x6, simulation x3, temporal-feedback x5, texture-sampling x6, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [Dry ice 2](shaders/WlVyRV-Dry_ice_2.md) - WlVyRV, likes 476
  - [Interactive thinks](shaders/Xt3SR4-Interactive_thinks.md) - Xt3SR4, likes 302
  - [Jupiter and Io](shaders/XXjSRc-Jupiter_and_Io.md) - XXjSRc, likes 199
  - [Tileable Perlin-Worley 3D](shaders/3dVXDc-Tileable_Perlin-Worley_3D.md) - 3dVXDc, likes 180
  - [Candy Crush](shaders/XdtSDH-Candy_Crush.md) - XdtSDH, likes 166
  - [Homecomputer](shaders/XdVGWt-Homecomputer.md) - XdVGWt, likes 151

### cloud-sky-atmosphere / sdf-distance-field / single-pass

- 数量：6
- 视觉标签：abstract-pattern x3, architecture-city x1, cloud-sky-atmosphere x6, creature-character x1, fractal-form x1, geometry-sdf-demo x2, space-astronomy x1, terrain-nature x1
- 技术标签：audio-reactive x1, fractal-iteration x1, lighting-materials x5, postprocess x6, procedural-noise-fbm x3, sdf-distance-field x6, temporal-feedback x1, texture-sampling x1, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [Cyber Fuji 2020](shaders/Wt33Wf-Cyber_Fuji_2020.md) - Wt33Wf, likes 460
  - [Physically-based SDF](shaders/XlKSDR-Physically-based_SDF.md) - XlKSDR, likes 217
  - [Rolling hills](shaders/Xsf3zX-Rolling_hills.md) - Xsf3zX, likes 199
  - [Stars and galaxy](shaders/stBcW1-Stars_and_galaxy.md) - stBcW1, likes 196
  - [2015/12/12](shaders/4d3GW7-2015_12_12.md) - 4d3GW7, likes 152
  - [Meditation for dummies](shaders/Md3GR4-Meditation_for_dummies.md) - Md3GR4, likes 148

### cloud-sky-atmosphere / volumetric-rendering / single-pass

- 数量：6
- 视觉标签：abstract-pattern x1, cloud-sky-atmosphere x6, space-astronomy x1
- 技术标签：audio-reactive x1, lighting-materials x5, temporal-feedback x2, texture-sampling x2, volumetric-rendering x6
- 代表条目：
  - [Protean clouds](shaders/3l23Rh-Protean_clouds.md) - 3l23Rh, likes 1578
  - [Auroras](shaders/XtGGRt-Auroras.md) - XtGGRt, likes 723
  - [Atmospheric Scattering Sample](shaders/lslXDr-Atmospheric_Scattering_Sample.md) - lslXDr, likes 349
  - [[SH17A] Tiny Clouds](shaders/lsBfDz-_SH17A_Tiny_Clouds.md) - lsBfDz, likes 227
  - [Atmosphere system test](shaders/XtBXDz-Atmosphere_system_test.md) - XtBXDz, likes 190
  - [Cloudy spikeball](shaders/MljXDw-Cloudy_spikeball.md) - MljXDw, likes 187

### space-astronomy / raymarching / buffered

- 数量：6
- 视觉标签：abstract-pattern x5, architecture-city x1, fire-energy x1, fluid-smoke-particles x1, geometry-sdf-demo x2, postprocess-image x2, space-astronomy x6, ui-text-game x1
- 技术标签：audio-reactive x3, fractal-iteration x3, lighting-materials x6, path-ray-tracing x2, postprocess x5, procedural-noise-fbm x4, raymarching x6, sdf-distance-field x6, simulation x1, temporal-feedback x6, texture-sampling x6, volumetric-rendering x4
- 代表条目：
  - [Gargantua With HDR Bloom](shaders/lstSRS-Gargantua_With_HDR_Bloom.md) - lstSRS, likes 489
  - [Wythoff explorer](shaders/Md3yRB-Wythoff_explorer.md) - Md3yRB, likes 345
  - [Campfire at night](shaders/Wtc3W2-Campfire_at_night.md) - Wtc3W2, likes 280
  - [Kerr Newman Black Hole](shaders/wXdfzj-Kerr_Newman_Black_Hole.md) - wXdfzj, likes 240
  - [Copper / Flesh](shaders/WljSWz-Copper_Flesh.md) - WljSWz, likes 223
  - [Cartoon Galaxy](shaders/4lGGRG-Cartoon_Galaxy.md) - 4lGGRG, likes 164

### fluid-smoke-particles / lighting-materials / buffered

- 数量：5
- 视觉标签：fluid-smoke-particles x5, postprocess-image x1
- 技术标签：audio-reactive x3, lighting-materials x5, postprocess x1, simulation x4, temporal-feedback x5, texture-sampling x5
- 代表条目：
  - [spilled](shaders/MsGSRd-spilled.md) - MsGSRd, likes 623
  - [molten bismuth](shaders/WdVXWy-molten_bismuth.md) - WdVXWy, likes 469
  - [strange fluid](shaders/XdcGW2-strange_fluid.md) - XdcGW2, likes 223
  - [Branching Paths](shaders/ts33DS-Branching_Paths.md) - ts33DS, likes 202
  - [Reaction Diffusion - 2 Pass](shaders/XsG3z1-Reaction_Diffusion_-_2_Pass.md) - XsG3z1, likes 186

### space-astronomy / sdf-distance-field / buffered

- 数量：5
- 视觉标签：abstract-pattern x2, fractal-form x1, space-astronomy x5, ui-text-game x3
- 技术标签：audio-reactive x3, fractal-iteration x1, lighting-materials x5, path-ray-tracing x4, postprocess x1, procedural-noise-fbm x3, sdf-distance-field x5, simulation x1, temporal-feedback x4, texture-sampling x4, volumetric-rendering x2
- 代表条目：
  - [Bricks Game](shaders/MddGzf-Bricks_Game.md) - MddGzf, likes 460
  - [Pacman Game](shaders/Ms3XWN-Pacman_Game.md) - Ms3XWN, likes 327
  - [Screen Space Horizon GI](shaders/dsGBzW-Screen_Space_Horizon_GI.md) - dsGBzW, likes 268
  - [in my crawl space](shaders/ttlXRf-in_my_crawl_space.md) - ttlXRf, likes 231
  - [Marble Marcher: SE](shaders/3lKyDR-Marble_Marcher_SE.md) - 3lKyDR, likes 195

### uncategorized / texture-sampling / single-pass

- 数量：5
- 视觉标签：uncategorized x5
- 技术标签：texture-sampling x5
- 代表条目：
  - [Tissue](shaders/XdBSzd-Tissue.md) - XdBSzd, likes 257
  - [Texture - Better Filtering](shaders/XsfGDn-Texture_-_Better_Filtering.md) - XsfGDn, likes 251
  - [[SH17B] HellCarting](shaders/Ms2fWW-_SH17B_HellCarting.md) - Ms2fWW, likes 167
  - [mpeg artifacts](shaders/Md2GDw-mpeg_artifacts.md) - Md2GDw, likes 165
  - [Photoshop blends](shaders/XdS3RW-Photoshop_blends.md) - XdS3RW, likes 150

### water-ocean / basic-fragment-shader / single-pass

- 数量：5
- 视觉标签：abstract-pattern x1, ui-text-game x1, water-ocean x5
- 技术标签：basic-fragment-shader x5
- 代表条目：
  - [Tileable Water Caustic](shaders/MdlXz8-Tileable_Water_Caustic.md) - MdlXz8, likes 505
  - [cube wave 3](shaders/lcSGDD-cube_wave_3.md) - lcSGDD, likes 172
  - [Balatro Background Shaders](shaders/XXtBRr-Balatro_Background_Shaders.md) - XXtBRr, likes 161
  - [Waves](shaders/4dsGzH-Waves.md) - 4dsGzH, likes 160
  - [Gabor^2](shaders/4ljSRR-Gabor_2.md) - 4ljSRR, likes 154

### abstract-pattern / procedural-noise-fbm / other-pass

- 数量：4
- 视觉标签：abstract-pattern x4, fire-energy x1
- 技术标签：audio-reactive x3, fractal-iteration x1, lighting-materials x2, postprocess x1, procedural-noise-fbm x4, temporal-feedback x1, texture-sampling x2, volumetric-rendering x1, voronoi-cellular x1
- 代表条目：
  - [Hash without Sine](shaders/4djSRW-Hash_without_Sine.md) - 4djSRW, likes 746
  - [Power (Chainsaw Man)](shaders/cljGR3-Power_Chainsaw_Man_.md) - cljGR3, likes 257
  - [[Inércia 2022] Glowing Fibers](shaders/md2GWW-_In_rcia_2022_Glowing_Fibers.md) - md2GWW, likes 184
  - [SHTOY128](shaders/XlBGz3-SHTOY128.md) - XlBGz3, likes 153

### abstract-pattern / sdf-distance-field / buffered

- 数量：4
- 视觉标签：abstract-pattern x4, fire-energy x1, fluid-smoke-particles x1
- 技术标签：audio-reactive x2, fractal-iteration x2, lighting-materials x4, path-ray-tracing x3, postprocess x2, procedural-noise-fbm x3, sdf-distance-field x4, simulation x1, temporal-feedback x1, texture-sampling x4, volumetric-rendering x2, voronoi-cellular x1
- 代表条目：
  - [Hex Glitch](shaders/lfscD7-Hex_Glitch.md) - lfscD7, likes 573
  - [Then and Before - PC4k by Altair](shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) - 3ddGzn, likes 275
  - [Image Based PBR Material](shaders/ld3SRr-Image_Based_PBR_Material.md) - ld3SRr, likes 218
  - [Fire!Fire!](shaders/sdGBzt-Fire_Fire_.md) - sdGBzt, likes 184

### creature-character / raymarching / single-pass

- 数量：4
- 视觉标签：creature-character x4, ui-text-game x1
- 技术标签：audio-reactive x2, height-field x1, lighting-materials x4, path-ray-tracing x1, postprocess x2, procedural-noise-fbm x3, raymarching x4, sdf-distance-field x2, temporal-feedback x1, texture-sampling x3, volumetric-rendering x1
- 代表条目：
  - [Cubescape](shaders/Msl3Rr-Cubescape.md) - Msl3Rr, likes 497
  - [Hexagonal Grid Traversal - 3D](shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) - WtSfWK, likes 271
  - [Wolfenstein 3D](shaders/4sfGWX-Wolfenstein_3D.md) - 4sfGWX, likes 239
  - [Danger Noodle](shaders/wlVSDK-Danger_Noodle.md) - wlVSDK, likes 233

### fluid-smoke-particles / sdf-distance-field / buffered

- 数量：4
- 视觉标签：fluid-smoke-particles x4
- 技术标签：audio-reactive x2, fractal-iteration x1, lighting-materials x3, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x1, sdf-distance-field x4, simulation x3, temporal-feedback x4, texture-sampling x3, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [Paint streams](shaders/WtfyDj-Paint_streams.md) - WtfyDj, likes 621
  - [ballpoint sketch](shaders/ldtcWS-ballpoint_sketch.md) - ldtcWS, likes 240
  - [2D Cloth](shaders/4dG3R1-2D_Cloth.md) - 4dG3R1, likes 200
  - [Anisotropic surface reconstruct](shaders/csdfD2-Anisotropic_surface_reconstruct.md) - csdfD2, likes 151

### geometry-sdf-demo / lighting-materials / single-pass

- 数量：4
- 视觉标签：abstract-pattern x2, geometry-sdf-demo x4, postprocess-image x1
- 技术标签：lighting-materials x4, path-ray-tracing x2, postprocess x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [Cube lines](shaders/NslGRN-Cube_lines.md) - NslGRN, likes 929
  - [Spherical polyhedra](shaders/4dBXWD-Spherical_polyhedra.md) - 4dBXWD, likes 164
  - [Filtered grid (box, 2D)](shaders/XtBfzz-Filtered_grid_box_2D_.md) - XtBfzz, likes 159
  - [Path tracing cornellbox with MIS](shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) - 4lfcDr, likes 149

### postprocess-image / raymarching / single-pass

- 数量：4
- 视觉标签：postprocess-image x4
- 技术标签：fractal-iteration x2, lighting-materials x4, procedural-noise-fbm x1, raymarching x4, sdf-distance-field x2, texture-sampling x2
- 代表条目：
  - [Hand-drawn Sketch](shaders/MsSGD1-Hand-drawn_Sketch.md) - MsSGD1, likes 288
  - [Palette Dithering Test](shaders/MtjGRd-Palette_Dithering_Test.md) - MtjGRd, likes 220
  - [Fast edge detection](shaders/4s2XRd-Fast_edge_detection.md) - 4s2XRd, likes 153
  - [Bacterium](shaders/MdBSDt-Bacterium.md) - MdBSDt, likes 149

### space-astronomy / sdf-distance-field / single-pass

- 数量：4
- 视觉标签：abstract-pattern x2, fractal-form x2, geometry-sdf-demo x2, space-astronomy x4
- 技术标签：audio-reactive x1, fractal-iteration x3, lighting-materials x4, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x2, sdf-distance-field x4, temporal-feedback x1, texture-sampling x1, volumetric-rendering x2
- 代表条目：
  - [fractal pyramid](shaders/tsXBzS-fractal_pyramid.md) - tsXBzS, likes 668
  - [Flux Core](shaders/ltlSWf-Flux_Core.md) - ltlSWf, likes 243
  - [Giant Ventifacts Of Calientis V](shaders/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) - 7dGfWW, likes 219
  - [Sphere - projection](shaders/XdBGzd-Sphere_-_projection.md) - XdBGzd, likes 150

### ui-text-game / sdf-distance-field / buffered

- 数量：4
- 视觉标签：ui-text-game x4
- 技术标签：audio-reactive x2, fractal-iteration x1, lighting-materials x2, postprocess x2, procedural-noise-fbm x2, sdf-distance-field x4, simulation x1, temporal-feedback x4, texture-sampling x3
- 代表条目：
  - [iResolution, iMouse, iDate, etc](shaders/llySRh-iResolution_iMouse_iDate_etc.md) - llySRh, likes 356
  - [Interactive Shoal of fish](shaders/ldd3DB-Interactive_Shoal_of_fish.md) - ldd3DB, likes 272
  - [[SH17B] Pixel Shader Dungeon](shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) - Xs2fWD, likes 236
  - [GLSL Auto Tetris](shaders/3dlSzs-GLSL_Auto_Tetris.md) - 3dlSzs, likes 149

### uncategorized / sdf-distance-field / single-pass

- 数量：4
- 视觉标签：uncategorized x4
- 技术标签：audio-reactive x1, fractal-iteration x2, lighting-materials x2, path-ray-tracing x1, postprocess x1, sdf-distance-field x4, texture-sampling x1
- 代表条目：
  - [Neural Stanford Bunny (5 kb)](shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) - wtVyWK, likes 350
  - [Origami [318]](shaders/ctGyWK-Origami_318_.md) - ctGyWK, likes 235
  - [generative art deco 4](shaders/mds3DX-generative_art_deco_4.md) - mds3DX, likes 229
  - [Bezier - Signed Distance](shaders/ltXSDB-Bezier_-_Signed_Distance.md) - ltXSDB, likes 166

### water-ocean / lighting-materials / single-pass

- 数量：4
- 视觉标签：cloud-sky-atmosphere x1, fire-energy x1, terrain-nature x1, water-ocean x4
- 技术标签：audio-reactive x1, lighting-materials x4, path-ray-tracing x1, postprocess x1, texture-sampling x2
- 代表条目：
  - [Palettes](shaders/ll2GD3-Palettes.md) - ll2GD3, likes 584
  - [DVD Bounce](shaders/wtcSzN-DVD_Bounce.md) - wtcSzN, likes 235
  - [Painting with Code Demo](shaders/dtSfzR-Painting_with_Code_Demo.md) - dtSfzR, likes 176
  - [Plasma Waves](shaders/ltXczj-Plasma_Waves.md) - ltXczj, likes 165

### water-ocean / procedural-noise-fbm / other-pass

- 数量：4
- 视觉标签：abstract-pattern x4, architecture-city x1, cloud-sky-atmosphere x1, fire-energy x1, fluid-smoke-particles x1, space-astronomy x1, ui-text-game x1, water-ocean x4
- 技术标签：audio-reactive x4, fractal-iteration x1, lighting-materials x3, path-ray-tracing x1, postprocess x3, procedural-noise-fbm x4, temporal-feedback x1, texture-sampling x1, volumetric-rendering x3
- 代表条目：
  - [[SIG15] Mario World 1-1](shaders/XtlSD7-_SIG15_Mario_World_1-1.md) - XtlSD7, likes 536
  - [starDust](shaders/4sSSWz-starDust.md) - 4sSSWz, likes 221
  - [Techno Song (sound)](shaders/sls3WM-Techno_Song_sound_.md) - sls3WM, likes 185
  - [Synthwave song (sound)](shaders/NddSzl-Synthwave_song_sound_.md) - NddSzl, likes 153

### abstract-pattern / lighting-materials / buffered

- 数量：3
- 视觉标签：abstract-pattern x3, fluid-smoke-particles x3, postprocess-image x2
- 技术标签：lighting-materials x3, postprocess x2, simulation x3, temporal-feedback x3, texture-sampling x3
- 代表条目：
  - [ expansive reaction-diffusion](shaders/4dcGW2-_expansive_reaction-diffusion.md) - 4dcGW2, likes 954
  - [Rock-Paper-Scissor-4D](shaders/4sK3RD-Rock-Paper-Scissor-4D.md) - 4sK3RD, likes 385
  - [Lattice Boltzmann ](shaders/WdyGzy-Lattice_Boltzmann_.md) - WdyGzy, likes 271

### cloud-sky-atmosphere / sdf-distance-field / buffered

- 数量：3
- 视觉标签：abstract-pattern x2, cloud-sky-atmosphere x3, geometry-sdf-demo x1, terrain-nature x1, ui-text-game x2
- 技术标签：height-field x1, lighting-materials x3, path-ray-tracing x1, postprocess x2, procedural-noise-fbm x2, sdf-distance-field x3, temporal-feedback x3, texture-sampling x3, volumetric-rendering x3
- 代表条目：
  - [Voxel game Evolution](shaders/wsByWV-Voxel_game_Evolution.md) - wsByWV, likes 323
  - [Radiance Cascades](shaders/mtlBzX-Radiance_Cascades.md) - mtlBzX, likes 184
  - [Photoreal Clouds](shaders/tlcSzs-Photoreal_Clouds.md) - tlcSzs, likes 181

### creature-character / lighting-materials / single-pass

- 数量：3
- 视觉标签：creature-character x3, postprocess-image x1
- 技术标签：audio-reactive x1, lighting-materials x3, postprocess x3, texture-sampling x1
- 代表条目：
  - [Heartfelt](shaders/ltffzl-Heartfelt.md) - ltffzl, likes 1086
  - [Smiley Tutorial](shaders/lsXcWn-Smiley_Tutorial.md) - lsXcWn, likes 251
  - [Bokeh blur](shaders/ldf3RN-Bokeh_blur.md) - ldf3RN, likes 194

### fluid-smoke-particles / procedural-noise-fbm / buffered

- 数量：3
- 视觉标签：fluid-smoke-particles x3
- 技术标签：audio-reactive x1, fractal-iteration x1, lighting-materials x1, procedural-noise-fbm x3, simulation x3, temporal-feedback x2, texture-sampling x3
- 代表条目：
  - [Synaptic](shaders/MdG3Dd-Synaptic.md) - MdG3Dd, likes 298
  - [Sand Rain](shaders/wdGSzw-Sand_Rain.md) - wdGSzw, likes 209
  - [single pass CFD](shaders/MdKXRy-single_pass_CFD.md) - MdKXRy, likes 194

### fractal-form / procedural-noise-fbm / single-pass

- 数量：3
- 视觉标签：abstract-pattern x3, fractal-form x3
- 技术标签：fractal-iteration x3, lighting-materials x1, procedural-noise-fbm x3, volumetric-rendering x1, voronoi-cellular x2
- 代表条目：
  - [Vorocracks marble](shaders/Xs3fR4-Vorocracks_marble.md) - Xs3fR4, likes 186
  - [Noise - value - 2D](shaders/lsf3WH-Noise_-_value_-_2D.md) - lsf3WH, likes 151
  - [3d simplex noise](shaders/XsX3zB-3d_simplex_noise.md) - XsX3zB, likes 147

### geometry-sdf-demo / raymarching / other-pass

- 数量：3
- 视觉标签：creature-character x1, geometry-sdf-demo x3
- 技术标签：audio-reactive x2, lighting-materials x3, path-ray-tracing x1, postprocess x3, raymarching x3, sdf-distance-field x3, temporal-feedback x3, texture-sampling x2, volumetric-rendering x1
- 代表条目：
  - [Hybrid SDF-Voxel Traversal](shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) - dtVSzw, likes 297
  - [Sphere Gears](shaders/tt2XzG-Sphere_Gears.md) - tt2XzG, likes 295
  - [DULL SKULL - Prologue](shaders/4XsfDs-DULL_SKULL_-_Prologue.md) - 4XsfDs, likes 178

### space-astronomy / basic-fragment-shader / single-pass

- 数量：3
- 视觉标签：creature-character x1, fluid-smoke-particles x1, postprocess-image x1, space-astronomy x3
- 技术标签：basic-fragment-shader x3
- 代表条目：
  - [Fovea detector](shaders/4dsXzM-Fovea_detector.md) - 4dsXzM, likes 280
  - [Smooth HSV](shaders/MsS3Wc-Smooth_HSV.md) - MsS3Wc, likes 197
  - [Camera Obsession #1](shaders/MssXDn-Camera_Obsession_1.md) - MssXDn, likes 149

### space-astronomy / lighting-materials / single-pass

- 数量：3
- 视觉标签：space-astronomy x3
- 技术标签：lighting-materials x3, path-ray-tracing x1, postprocess x1
- 代表条目：
  - [Starry planes](shaders/MfjyWK-Starry_planes.md) - MfjyWK, likes 307
  - [Kirby Jump](shaders/lt2fD3-Kirby_Jump.md) - lt2fD3, likes 238
  - [Planetary gears](shaders/MsGczV-Planetary_gears.md) - MsGczV, likes 150

### space-astronomy / procedural-noise-fbm / buffered

- 数量：3
- 视觉标签：abstract-pattern x2, creature-character x1, fluid-smoke-particles x1, fractal-form x1, space-astronomy x3
- 技术标签：audio-reactive x3, fractal-iteration x1, lighting-materials x3, postprocess x1, procedural-noise-fbm x3, simulation x2, temporal-feedback x3, texture-sampling x3
- 代表条目：
  - [Lover 2](shaders/ssjyWc-Lover_2.md) - ssjyWc, likes 513
  - [Suture Fluid](shaders/XddSRX-Suture_Fluid.md) - XddSRX, likes 363
  - [Fractal Explorer DOF](shaders/MdyGRW-Fractal_Explorer_DOF.md) - MdyGRW, likes 179

### terrain-nature / lighting-materials / single-pass

- 数量：3
- 视觉标签：architecture-city x2, postprocess-image x2, terrain-nature x3
- 技术标签：audio-reactive x1, lighting-materials x3, postprocess x2
- 代表条目：
  - [The Drive Home](shaders/MdfBRX-The_Drive_Home.md) - MdfBRX, likes 789
  - [Reclaim the streets](shaders/fdSGWw-Reclaim_the_streets.md) - fdSGWw, likes 222
  - [Echeveria](shaders/wlVGRz-Echeveria.md) - wlVGRz, likes 163

### uncategorized / fractal-iteration / single-pass

- 数量：3
- 视觉标签：uncategorized x3
- 技术标签：audio-reactive x1, fractal-iteration x3, lighting-materials x3, path-ray-tracing x2, postprocess x3, temporal-feedback x2, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Bumped Sinusoidal Warp](shaders/4l2XWK-Bumped_Sinusoidal_Warp.md) - 4l2XWK, likes 261
  - [Transparent Cube Field](shaders/ll2SRy-Transparent_Cube_Field.md) - ll2SRy, likes 218
  - [Annotated Ray Tracing](shaders/4ljGRd-Annotated_Ray_Tracing.md) - 4ljGRd, likes 147

### uncategorized / postprocess / single-pass

- 数量：3
- 视觉标签：uncategorized x3
- 技术标签：postprocess x3, texture-sampling x1
- 代表条目：
  - [Supah frosted glass](shaders/7tyyDy-Supah_frosted_glass.md) - 7tyyDy, likes 211
  - [Twisted Columns](shaders/Xl2GRc-Twisted_Columns.md) - Xl2GRc, likes 195
  - [70s Melt](shaders/XsX3zl-70s_Melt.md) - XsX3zl, likes 152

### uncategorized / procedural-noise-fbm / single-pass

- 数量：3
- 视觉标签：uncategorized x3
- 技术标签：fractal-iteration x1, lighting-materials x2, path-ray-tracing x1, procedural-noise-fbm x3, texture-sampling x1
- 代表条目：
  - [GLSL 2D Tutorials](shaders/Md23DV-GLSL_2D_Tutorials.md) - Md23DV, likes 622
  - [A lot of spheres](shaders/lsX3WH-A_lot_of_spheres.md) - lsX3WH, likes 160
  - [Inside the Matrix](shaders/4t3BWl-Inside_the_Matrix.md) - 4t3BWl, likes 153

### uncategorized / raymarching / buffered

- 数量：3
- 视觉标签：uncategorized x3
- 技术标签：height-field x1, lighting-materials x3, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x1, raymarching x3, sdf-distance-field x3, temporal-feedback x3, texture-sampling x3, volumetric-rendering x1
- 代表条目：
  - [[SH17C] Raymarching tutorial](shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) - 4dSfRc, likes 403
  - [Old watch (IBL)](shaders/lscBW4-Old_watch_IBL_.md) - lscBW4, likes 283
  - [when voxels wed pixels](shaders/MsKfRw-when_voxels_wed_pixels.md) - MsKfRw, likes 159

### uncategorized / sdf-distance-field / other-pass

- 数量：3
- 视觉标签：uncategorized x3
- 技术标签：audio-reactive x2, lighting-materials x3, path-ray-tracing x1, postprocess x2, sdf-distance-field x3, temporal-feedback x2, texture-sampling x2, volumetric-rendering x1
- 代表条目：
  - [Trailing the Twinkling Tunnel ..](shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_.md) - WfcGWj, likes 335
  - [Radiance Cascades 3D](shaders/X3XfRM-Radiance_Cascades_3D.md) - X3XfRM, likes 255
  - [2D Vector Graphics Library](shaders/lslXW8-2D_Vector_Graphics_Library.md) - lslXW8, likes 150

### water-ocean / lighting-materials / buffered

- 数量：3
- 视觉标签：abstract-pattern x1, fluid-smoke-particles x1, geometry-sdf-demo x1, water-ocean x3
- 技术标签：audio-reactive x1, lighting-materials x3, path-ray-tracing x1, postprocess x1, temporal-feedback x3, texture-sampling x3
- 代表条目：
  - [Outrun The Rain](shaders/ltccRl-Outrun_The_Rain.md) - ltccRl, likes 220
  - [Wave Propagation Effect](shaders/Xsd3DB-Wave_Propagation_Effect.md) - Xsd3DB, likes 219
  - [Waterfall - Procedural GFX](shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) - ts2cWD, likes 180

### water-ocean / procedural-noise-fbm / buffered

- 数量：3
- 视觉标签：abstract-pattern x3, architecture-city x1, cloud-sky-atmosphere x2, fluid-smoke-particles x2, geometry-sdf-demo x1, space-astronomy x2, water-ocean x3
- 技术标签：fractal-iteration x1, lighting-materials x2, postprocess x1, procedural-noise-fbm x3, simulation x2, temporal-feedback x2, texture-sampling x3, voronoi-cellular x1
- 代表条目：
  - [up in the cloud sea](shaders/Ndc3zl-up_in_the_cloud_sea.md) - Ndc3zl, likes 561
  - [Global Wind Circulation](shaders/MdGBWG-Global_Wind_Circulation.md) - MdGBWG, likes 245
  - [Crowdy waves 2](shaders/3ty3Dy-Crowdy_waves_2.md) - 3ty3Dy, likes 194

### water-ocean / procedural-noise-fbm / single-pass

- 数量：3
- 视觉标签：abstract-pattern x3, architecture-city x1, cloud-sky-atmosphere x2, creature-character x1, fluid-smoke-particles x3, fractal-form x1, space-astronomy x1, terrain-nature x1, water-ocean x3
- 技术标签：audio-reactive x1, fractal-iteration x1, lighting-materials x2, procedural-noise-fbm x3, texture-sampling x2, volumetric-rendering x2
- 代表条目：
  - [galaxy3](shaders/Xsl3zX-galaxy3.md) - Xsl3zX, likes 437
  - [enlightened dark cloud](shaders/4slGWM-enlightened_dark_cloud.md) - 4slGWM, likes 184
  - [Waterworld](shaders/lsBSWm-Waterworld.md) - lsBSWm, likes 166

### water-ocean / sdf-distance-field / buffered

- 数量：3
- 视觉标签：abstract-pattern x2, cloud-sky-atmosphere x1, fire-energy x1, geometry-sdf-demo x2, water-ocean x3
- 技术标签：audio-reactive x1, fractal-iteration x1, height-field x1, lighting-materials x3, path-ray-tracing x3, postprocess x2, procedural-noise-fbm x1, sdf-distance-field x3, simulation x1, temporal-feedback x3, texture-sampling x3, volumetric-rendering x3, voronoi-cellular x1
- 代表条目：
  - [Bidirectional Laser Tracer](shaders/7tjSDh-Bidirectional_Laser_Tracer.md) - 7tjSDh, likes 231
  - [LEGO Denoising](shaders/msG3zG-LEGO_Denoising.md) - msG3zG, likes 188
  - [Moana Water Shader](shaders/wlsyzH-Moana_Water_Shader.md) - wlsyzH, likes 150

### architecture-city / procedural-noise-fbm / single-pass

- 数量：2
- 视觉标签：architecture-city x2, postprocess-image x1
- 技术标签：lighting-materials x1, path-ray-tracing x1, postprocess x2, procedural-noise-fbm x2, simulation x1
- 代表条目：
  - [Analytic Motionblur 2D](shaders/MdSGDm-Analytic_Motionblur_2D.md) - MdSGDm, likes 307
  - [Corridor Travel](shaders/3sXyRN-Corridor_Travel.md) - 3sXyRN, likes 262

### fire-energy / fractal-iteration / single-pass

- 数量：2
- 视觉标签：fire-energy x2, fluid-smoke-particles x1
- 技术标签：fractal-iteration x2, postprocess x2, simulation x2
- 代表条目：
  - [Rocaille [200]](shaders/WXyczK-Rocaille_200_.md) - WXyczK, likes 164
  - [Plasma [238]](shaders/WfS3Dd-Plasma_238_.md) - WfS3Dd, likes 150

### fluid-smoke-particles / voronoi-cellular / buffered

- 数量：2
- 视觉标签：fluid-smoke-particles x2, ui-text-game x1
- 技术标签：lighting-materials x2, simulation x2, temporal-feedback x2, texture-sampling x2, voronoi-cellular x2
- 代表条目：
  - [Viscous Fingering](shaders/Xst3Dj-Viscous_Fingering.md) - Xst3Dj, likes 264
  - [SmoothLife(L) ](shaders/XtdSDn-SmoothLife_L_.md) - XtdSDn, likes 178

### fractal-form / raymarching / other-pass

- 数量：2
- 视觉标签：abstract-pattern x1, fire-energy x1, fractal-form x2, postprocess-image x1
- 技术标签：audio-reactive x2, fractal-iteration x2, lighting-materials x2, postprocess x2, procedural-noise-fbm x1, raymarching x2, temporal-feedback x1, texture-sampling x2
- 代表条目：
  - [Fractal Land](shaders/XsBXWt-Fractal_Land.md) - XsBXWt, likes 1067
  - [Remnant X](shaders/4sjSW1-Remnant_X.md) - 4sjSW1, likes 438

### fractal-form / voronoi-cellular / single-pass

- 数量：2
- 视觉标签：abstract-pattern x2, fractal-form x2
- 技术标签：fractal-iteration x2, lighting-materials x1, postprocess x1, texture-sampling x1, voronoi-cellular x2
- 代表条目：
  - [Digital Brain](shaders/4sl3Dr-Digital_Brain.md) - 4sl3Dr, likes 367
  - [Mandelbrot Pattern Decoration](shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) - ttscWn, likes 334

### geometry-sdf-demo / fractal-iteration / single-pass

- 数量：2
- 视觉标签：geometry-sdf-demo x2
- 技术标签：fractal-iteration x2, lighting-materials x1, path-ray-tracing x1, postprocess x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Shield [284]](shaders/cltfRf-Shield_284_.md) - cltfRf, likes 172
  - [sphere intersect pub](shaders/XsfBRH-sphere_intersect_pub.md) - XsfBRH, likes 152

### geometry-sdf-demo / procedural-noise-fbm / buffered

- 数量：2
- 视觉标签：architecture-city x1, geometry-sdf-demo x2
- 技术标签：lighting-materials x2, postprocess x2, procedural-noise-fbm x2, simulation x1, temporal-feedback x1, texture-sampling x2
- 代表条目：
  - [Morning Commute](shaders/wdKBz1-Morning_Commute.md) - wdKBz1, likes 212
  - [[SH16B]Escape](shaders/4lcGWr-_SH16B_Escape.md) - 4lcGWr, likes 168

### postprocess-image / raymarching / buffered

- 数量：2
- 视觉标签：postprocess-image x2
- 技术标签：audio-reactive x1, fractal-iteration x1, lighting-materials x2, postprocess x2, procedural-noise-fbm x1, raymarching x2, sdf-distance-field x1, temporal-feedback x1, texture-sampling x2, volumetric-rendering x1
- 代表条目：
  - [Full Scene Radial Blur](shaders/XsKGRW-Full_Scene_Radial_Blur.md) - XsKGRW, likes 177
  - [Three Pass DOF Example](shaders/MsG3Dz-Three_Pass_DOF_Example.md) - MsG3Dz, likes 159

### space-astronomy / fractal-iteration / buffered

- 数量：2
- 视觉标签：fractal-form x1, space-astronomy x2
- 技术标签：audio-reactive x2, fractal-iteration x2, lighting-materials x1, path-ray-tracing x1, postprocess x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Galaxy of Universes](shaders/MdXSzS-Galaxy_of_Universes.md) - MdXSzS, likes 294
  - [Path Tracer MIS (progressive)](shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) - MsXfz4, likes 174

### space-astronomy / lighting-materials / buffered

- 数量：2
- 视觉标签：fluid-smoke-particles x1, postprocess-image x1, space-astronomy x2
- 技术标签：audio-reactive x2, lighting-materials x2, postprocess x2, simulation x1, texture-sampling x2
- 代表条目：
  - [Anisotropic Blur Image Warp](shaders/ldcSDB-Anisotropic_Blur_Image_Warp.md) - ldcSDB, likes 231
  - [Magic Particles Multi-Pass](shaders/ld3GWS-Magic_Particles_Multi-Pass.md) - ld3GWS, likes 157

### terrain-nature / procedural-noise-fbm / single-pass

- 数量：2
- 视觉标签：abstract-pattern x2, terrain-nature x2
- 技术标签：lighting-materials x1, postprocess x1, procedural-noise-fbm x2, temporal-feedback x1, volumetric-rendering x1, voronoi-cellular x1
- 代表条目：
  - [Coastal Landscape](shaders/fstyD4-Coastal_Landscape.md) - fstyD4, likes 594
  - [Echeveria II](shaders/WtGXWm-Echeveria_II.md) - WtGXWm, likes 206

### terrain-nature / raymarching / other-pass

- 数量：2
- 视觉标签：abstract-pattern x2, architecture-city x2, geometry-sdf-demo x1, terrain-nature x2
- 技术标签：audio-reactive x2, fractal-iteration x1, lighting-materials x2, postprocess x2, procedural-noise-fbm x2, raymarching x2, sdf-distance-field x1, temporal-feedback x2, texture-sampling x2, volumetric-rendering x2, voronoi-cellular x1
- 代表条目：
  - [Robin ](shaders/4tl3RM-Robin_.md) - 4tl3RM, likes 254
  - [Asymmetric Hexagon Landscape](shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) - tdtyDs, likes 172

### terrain-nature / sdf-distance-field / single-pass

- 数量：2
- 视觉标签：fractal-form x2, geometry-sdf-demo x2, terrain-nature x2
- 技术标签：audio-reactive x1, procedural-noise-fbm x1, sdf-distance-field x2, volumetric-rendering x1
- 代表条目：
  - [It's a Question of Time](shaders/lljfRD-It_s_a_Question_of_Time.md) - lljfRD, likes 172
  - [Lindenmayer Systems](shaders/XtyGzh-Lindenmayer_Systems.md) - XtyGzh, likes 151

### ui-text-game / raymarching / single-pass

- 数量：2
- 视觉标签：ui-text-game x2
- 技术标签：lighting-materials x2, postprocess x1, raymarching x2, sdf-distance-field x1, texture-sampling x1
- 代表条目：
  - [UI Test 5](shaders/Dsf3WH-UI_Test_5.md) - Dsf3WH, likes 247
  - [glyphspinner](shaders/XsVcDy-glyphspinner.md) - XsVcDy, likes 224

### uncategorized / lighting-materials / buffered

- 数量：2
- 视觉标签：uncategorized x2
- 技术标签：lighting-materials x2, path-ray-tracing x1, temporal-feedback x1, texture-sampling x2
- 代表条目：
  - [Handwritten Digit Recognizer CNN](shaders/msVXWD-Handwritten_Digit_Recognizer_CNN.md) - msVXWD, likes 277
  - [20210930_CLUB-CAVE-09](shaders/ss3SD8-20210930_CLUB-CAVE-09.md) - ss3SD8, likes 212

### uncategorized / procedural-noise-fbm / other-pass

- 数量：2
- 视觉标签：uncategorized x2
- 技术标签：audio-reactive x2, lighting-materials x1, procedural-noise-fbm x2, texture-sampling x1
- 代表条目：
  - [Music - Pirates](shaders/ldXXDj-Music_-_Pirates.md) - ldXXDj, likes 558
  - [Hash Functions for GPU Rendering](shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) - XlGcRh, likes 260

### uncategorized / raymarching / other-pass

- 数量：2
- 视觉标签：uncategorized x2
- 技术标签：audio-reactive x2, fractal-iteration x1, lighting-materials x2, postprocess x1, procedural-noise-fbm x1, raymarching x2, sdf-distance-field x1, simulation x1, texture-sampling x1
- 代表条目：
  - [Tentacle Object](shaders/3tXXRn-Tentacle_Object.md) - 3tXXRn, likes 244
  - [The Inversion Machine](shaders/4dsGD7-The_Inversion_Machine.md) - 4dsGD7, likes 227

### uncategorized / volumetric-rendering / buffered

- 数量：2
- 视觉标签：uncategorized x2
- 技术标签：audio-reactive x1, lighting-materials x2, path-ray-tracing x1, postprocess x1, simulation x1, temporal-feedback x2, texture-sampling x2, volumetric-rendering x2
- 代表条目：
  - [Displacement with Dispersion](shaders/4ldGDB-Displacement_with_Dispersion.md) - 4ldGDB, likes 252
  - [GLSL smallpt](shaders/4sfGDB-GLSL_smallpt.md) - 4sfGDB, likes 184

### water-ocean / height-field / buffered

- 数量：2
- 视觉标签：abstract-pattern x1, architecture-city x1, cloud-sky-atmosphere x1, fluid-smoke-particles x1, postprocess-image x1, space-astronomy x1, terrain-nature x1, water-ocean x2
- 技术标签：audio-reactive x1, fractal-iteration x1, height-field x2, lighting-materials x2, path-ray-tracing x1, postprocess x2, procedural-noise-fbm x2, simulation x1, temporal-feedback x2, texture-sampling x2, volumetric-rendering x1
- 代表条目：
  - [Multiscale MIP Fluid](shaders/tsKXR3-Multiscale_MIP_Fluid.md) - tsKXR3, likes 698
  - [Tiny Planet: Earth](shaders/lt3XDM-Tiny_Planet_Earth.md) - lt3XDM, likes 422

### water-ocean / height-field / single-pass

- 数量：2
- 视觉标签：abstract-pattern x2, fractal-form x1, water-ocean x2
- 技术标签：fractal-iteration x1, height-field x2, lighting-materials x2, procedural-noise-fbm x2
- 代表条目：
  - [Seascape](shaders/Ms2SD1-Seascape.md) - Ms2SD1, likes 2218
  - [Stockholms Ström](shaders/4dd3Rl-Stockholms_Str_m.md) - 4dd3Rl, likes 186

### abstract-pattern / basic-fragment-shader / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1
- 技术标签：basic-fragment-shader x1
- 代表条目：
  - [tiles, interesting patterns](shaders/mdBSRt-tiles_interesting_patterns.md) - mdBSRt, likes 155

### abstract-pattern / fractal-iteration / other-pass

- 数量：1
- 视觉标签：abstract-pattern x1
- 技术标签：fractal-iteration x1, texture-sampling x1
- 代表条目：
  - [Jeweled Vortex](shaders/fdjfDc-Jeweled_Vortex.md) - fdjfDc, likes 172

### abstract-pattern / fractal-iteration / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1
- 技术标签：fractal-iteration x1, lighting-materials x1
- 代表条目：
  - [Tilings](shaders/4sf3zX-Tilings.md) - 4sf3zX, likes 157

### abstract-pattern / height-field / buffered

- 数量：1
- 视觉标签：abstract-pattern x1, fluid-smoke-particles x1
- 技术标签：fractal-iteration x1, height-field x1, lighting-materials x1, procedural-noise-fbm x1, simulation x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [Liquid Toy](shaders/fljBWc-Liquid_Toy.md) - fljBWc, likes 449

### abstract-pattern / postprocess / buffered

- 数量：1
- 视觉标签：abstract-pattern x1, postprocess-image x1
- 技术标签：audio-reactive x1, postprocess x1, texture-sampling x1
- 代表条目：
  - [Buffer pass bloom](shaders/lsBfRc-Buffer_pass_bloom.md) - lsBfRc, likes 154

### abstract-pattern / raymarching / other-pass

- 数量：1
- 视觉标签：abstract-pattern x1
- 技术标签：audio-reactive x1, lighting-materials x1, postprocess x1, procedural-noise-fbm x1, raymarching x1, sdf-distance-field x1, texture-sampling x1
- 代表条目：
  - [Wait.. what? CyberTruck!](shaders/wdGXzK-Wait.._what_CyberTruck_.md) - wdGXzK, likes 198

### abstract-pattern / sdf-distance-field / other-pass

- 数量：1
- 视觉标签：abstract-pattern x1, fire-energy x1, fluid-smoke-particles x1
- 技术标签：postprocess x1, sdf-distance-field x1, voronoi-cellular x1
- 代表条目：
  - [Sparks from fire](shaders/wl2Gzc-Sparks_from_fire.md) - wl2Gzc, likes 182

### abstract-pattern / texture-sampling / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [Texture Repetition V](shaders/Xtl3zf-Texture_Repetition_V.md) - Xtl3zf, likes 168

### abstract-pattern / voronoi-cellular / buffered

- 数量：1
- 视觉标签：abstract-pattern x1, fluid-smoke-particles x1
- 技术标签：simulation x1, temporal-feedback x1, texture-sampling x1, voronoi-cellular x1
- 代表条目：
  - [Fluid Mosaic](shaders/MlVfDR-Fluid_Mosaic.md) - MlVfDR, likes 232

### abstract-pattern / voronoi-cellular / other-pass

- 数量：1
- 视觉标签：abstract-pattern x1
- 技术标签：lighting-materials x1, path-ray-tracing x1, postprocess x1, texture-sampling x1, voronoi-cellular x1
- 代表条目：
  - [Straight Flagstone Tiles](shaders/7tKGRc-Straight_Flagstone_Tiles.md) - 7tKGRc, likes 147

### abstract-pattern / voronoi-cellular / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1, creature-character x1
- 技术标签：postprocess x1, voronoi-cellular x1
- 代表条目：
  - [Rounded Voronoi Borders](shaders/ll3GRM-Rounded_Voronoi_Borders.md) - ll3GRM, likes 163

### architecture-city / lighting-materials / single-pass

- 数量：1
- 视觉标签：architecture-city x1
- 技术标签：lighting-materials x1, path-ray-tracing x1, postprocess x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [Reprojection II](shaders/Msf3z4-Reprojection_II.md) - Msf3z4, likes 195

### architecture-city / volumetric-rendering / buffered

- 数量：1
- 视觉标签：architecture-city x1, postprocess-image x1
- 技术标签：lighting-materials x1, simulation x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [physics engine](shaders/MdXBD8-physics_engine.md) - MdXBD8, likes 206

### cloud-sky-atmosphere / height-field / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1, cloud-sky-atmosphere x1, fire-energy x1, space-astronomy x1
- 技术标签：height-field x1, lighting-materials x1, postprocess x1, procedural-noise-fbm x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Imposter Syndrome](shaders/cdlyWr-Imposter_Syndrome.md) - cdlyWr, likes 170

### cloud-sky-atmosphere / lighting-materials / buffered

- 数量：1
- 视觉标签：cloud-sky-atmosphere x1, space-astronomy x1
- 技术标签：lighting-materials x1, postprocess x1, texture-sampling x1
- 代表条目：
  - [Sunrise on saturn](shaders/DldXDX-Sunrise_on_saturn.md) - DldXDX, likes 207

### cloud-sky-atmosphere / postprocess / single-pass

- 数量：1
- 视觉标签：cloud-sky-atmosphere x1
- 技术标签：postprocess x1
- 代表条目：
  - [Toon Cloud](shaders/4t23RR-Toon_Cloud.md) - 4t23RR, likes 169

### cloud-sky-atmosphere / sdf-distance-field / other-pass

- 数量：1
- 视觉标签：abstract-pattern x1, cloud-sky-atmosphere x1, space-astronomy x1
- 技术标签：audio-reactive x1, fractal-iteration x1, lighting-materials x1, procedural-noise-fbm x1, sdf-distance-field x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [[NV15] Impact](shaders/ltj3zR-_NV15_Impact.md) - ltj3zR, likes 196

### cloud-sky-atmosphere / volumetric-rendering / buffered

- 数量：1
- 视觉标签：cloud-sky-atmosphere x1
- 技术标签：audio-reactive x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [oilArt](shaders/lsKGDW-oilArt.md) - lsKGDW, likes 349

### cloud-sky-atmosphere / voronoi-cellular / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1, cloud-sky-atmosphere x1, geometry-sdf-demo x1, ui-text-game x1
- 技术标签：audio-reactive x1, lighting-materials x1, path-ray-tracing x1, temporal-feedback x1, voronoi-cellular x1
- 代表条目：
  - [Relentless](shaders/lss3WS-Relentless.md) - lss3WS, likes 148

### creature-character / basic-fragment-shader / single-pass

- 数量：1
- 视觉标签：creature-character x1
- 技术标签：basic-fragment-shader x1
- 代表条目：
  - [Heart - 2D](shaders/XsfGRn-Heart_-_2D.md) - XsfGRn, likes 184

### creature-character / procedural-noise-fbm / buffered

- 数量：1
- 视觉标签：creature-character x1
- 技术标签：lighting-materials x1, procedural-noise-fbm x1, texture-sampling x1
- 代表条目：
  - [Face Generator ](shaders/WtXfDs-Face_Generator_.md) - WtXfDs, likes 162

### creature-character / procedural-noise-fbm / single-pass

- 数量：1
- 视觉标签：creature-character x1
- 技术标签：lighting-materials x1, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x1, texture-sampling x1
- 代表条目：
  - [Grid of Cylinders](shaders/4dSGW1-Grid_of_Cylinders.md) - 4dSGW1, likes 241

### creature-character / voronoi-cellular / single-pass

- 数量：1
- 视觉标签：creature-character x1
- 技术标签：voronoi-cellular x1
- 代表条目：
  - [[SH2014] Cellular](shaders/Xs2GDd-_SH2014_Cellular.md) - Xs2GDd, likes 213

### fire-energy / audio-reactive / single-pass

- 数量：1
- 视觉标签：fire-energy x1
- 技术标签：audio-reactive x1
- 代表条目：
  - [Rainbow Laser Beam](shaders/XtBXW3-Rainbow_Laser_Beam.md) - XtBXW3, likes 168

### fire-energy / basic-fragment-shader / other-pass

- 数量：1
- 视觉标签：fire-energy x1
- 技术标签：basic-fragment-shader x1
- 代表条目：
  - [Zippy Zaps [394 Chars]](shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) - XXyGzh, likes 638

### fire-energy / basic-fragment-shader / single-pass

- 数量：1
- 视觉标签：fire-energy x1
- 技术标签：basic-fragment-shader x1
- 代表条目：
  - [glowingMarblingBlack](shaders/WtdXR8-glowingMarblingBlack.md) - WtdXR8, likes 187

### fire-energy / fractal-iteration / buffered

- 数量：1
- 视觉标签：fire-energy x1, ui-text-game x1
- 技术标签：fractal-iteration x1, lighting-materials x1, postprocess x1, texture-sampling x1
- 代表条目：
  - [vt220 coding at night edition](shaders/XdtfzX-vt220_coding_at_night_edition.md) - XdtfzX, likes 273

### fire-energy / lighting-materials / buffered

- 数量：1
- 视觉标签：fire-energy x1, postprocess-image x1
- 技术标签：audio-reactive x1, lighting-materials x1, postprocess x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [pixelScreen](shaders/XdG3Wc-pixelScreen.md) - XdG3Wc, likes 216

### fire-energy / lighting-materials / other-pass

- 数量：1
- 视觉标签：fire-energy x1, postprocess-image x1
- 技术标签：lighting-materials x1, postprocess x1
- 代表条目：
  - [GLOW TUTORIAL](shaders/3s3GDn-GLOW_TUTORIAL.md) - 3s3GDn, likes 154

### fire-energy / lighting-materials / single-pass

- 数量：1
- 视觉标签：fire-energy x1
- 技术标签：lighting-materials x1
- 代表条目：
  - [Shiny Circle](shaders/ltBXRc-Shiny_Circle.md) - ltBXRc, likes 193

### fire-energy / sdf-distance-field / single-pass

- 数量：1
- 视觉标签：fire-energy x1
- 技术标签：lighting-materials x1, sdf-distance-field x1
- 代表条目：
  - [CineShader Lava](shaders/3sySRK-CineShader_Lava.md) - 3sySRK, likes 430

### fire-energy / texture-sampling / single-pass

- 数量：1
- 视觉标签：fire-energy x1, postprocess-image x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [edge glow](shaders/Mdf3zr-edge_glow.md) - Mdf3zr, likes 165

### fire-energy / volumetric-rendering / buffered

- 数量：1
- 视觉标签：fire-energy x1, postprocess-image x1, ui-text-game x1
- 技术标签：lighting-materials x1, postprocess x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Futuristic 3D circle](shaders/WsG3D3-Futuristic_3D_circle.md) - WsG3D3, likes 176

### fluid-smoke-particles / fractal-iteration / buffered

- 数量：1
- 视觉标签：fluid-smoke-particles x1, postprocess-image x1
- 技术标签：fractal-iteration x1, simulation x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Multistep Fluid Simulation](shaders/MdSczK-Multistep_Fluid_Simulation.md) - MdSczK, likes 257

### fluid-smoke-particles / raymarching / buffered

- 数量：1
- 视觉标签：fluid-smoke-particles x1
- 技术标签：audio-reactive x1, height-field x1, lighting-materials x1, raymarching x1, sdf-distance-field x1, simulation x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Emergence of life](shaders/Wt2BR1-Emergence_of_life.md) - Wt2BR1, likes 206

### fluid-smoke-particles / raymarching / other-pass

- 数量：1
- 视觉标签：architecture-city x1, creature-character x1, fluid-smoke-particles x1, ui-text-game x1
- 技术标签：audio-reactive x1, fractal-iteration x1, lighting-materials x1, path-ray-tracing x1, postprocess x1, raymarching x1, sdf-distance-field x1, texture-sampling x1
- 代表条目：
  - [[SIG15] Fight Club End Scene](shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) - ltlXzl, likes 150

### fluid-smoke-particles / volumetric-rendering / buffered

- 数量：1
- 视觉标签：architecture-city x1, fluid-smoke-particles x1
- 技术标签：simulation x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Chimera's Breath](shaders/4tGfDW-Chimera_s_Breath.md) - 4tGfDW, likes 489

### fluid-smoke-particles / volumetric-rendering / single-pass

- 数量：1
- 视觉标签：fluid-smoke-particles x1, postprocess-image x1
- 技术标签：lighting-materials x1, postprocess x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Single Scattering](shaders/ltj3zW-Single_Scattering.md) - ltj3zW, likes 149

### fractal-form / sdf-distance-field / buffered

- 数量：1
- 视觉标签：abstract-pattern x1, fractal-form x1, geometry-sdf-demo x1, postprocess-image x1
- 技术标签：fractal-iteration x1, lighting-materials x1, postprocess x1, procedural-noise-fbm x1, sdf-distance-field x1, temporal-feedback x1, texture-sampling x1, voronoi-cellular x1
- 代表条目：
  - [Playing around shader](shaders/NdscDf-Playing_around_shader.md) - NdscDf, likes 183

### fractal-form / sdf-distance-field / single-pass

- 数量：1
- 视觉标签：fractal-form x1, geometry-sdf-demo x1
- 技术标签：fractal-iteration x1, sdf-distance-field x1
- 代表条目：
  - [Shader Art Coding Introduction](shaders/mtyGWy-Shader_Art_Coding_Introduction.md) - mtyGWy, likes 1070

### geometry-sdf-demo / audio-reactive / single-pass

- 数量：1
- 视觉标签：geometry-sdf-demo x1
- 技术标签：audio-reactive x1, texture-sampling x1
- 代表条目：
  - [I/O](shaders/XsfGDS-I_O.md) - XsfGDS, likes 168

### geometry-sdf-demo / basic-fragment-shader / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1, geometry-sdf-demo x1, ui-text-game x1
- 技术标签：basic-fragment-shader x1
- 代表条目：
  - [Weird Truchet | New Keyboard](shaders/4ccfRn-Weird_Truchet_New_Keyboard.md) - 4ccfRn, likes 213

### geometry-sdf-demo / lighting-materials / buffered

- 数量：1
- 视觉标签：geometry-sdf-demo x1
- 技术标签：audio-reactive x1, lighting-materials x1, path-ray-tracing x1, postprocess x1, texture-sampling x1
- 代表条目：
  - [[4k] Sync Cord - Revision 2020](shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) - Ws2cDD, likes 189

### geometry-sdf-demo / lighting-materials / other-pass

- 数量：1
- 视觉标签：geometry-sdf-demo x1
- 技术标签：audio-reactive x1, lighting-materials x1, path-ray-tracing x1
- 代表条目：
  - [Shiny sphere lights](shaders/ltjGDd-Shiny_sphere_lights.md) - ltjGDd, likes 184

### geometry-sdf-demo / postprocess / single-pass

- 数量：1
- 视觉标签：geometry-sdf-demo x1, postprocess-image x1
- 技术标签：postprocess x1
- 代表条目：
  - [Motion Blur Visualization](shaders/XdXXz4-Motion_Blur_Visualization.md) - XdXXz4, likes 184

### geometry-sdf-demo / procedural-noise-fbm / other-pass

- 数量：1
- 视觉标签：geometry-sdf-demo x1
- 技术标签：audio-reactive x1, lighting-materials x1, procedural-noise-fbm x1
- 代表条目：
  - [sound - acid jam](shaders/ldfSW2-sound_-_acid_jam.md) - ldfSW2, likes 336

### geometry-sdf-demo / procedural-noise-fbm / single-pass

- 数量：1
- 视觉标签：geometry-sdf-demo x1, postprocess-image x1
- 技术标签：lighting-materials x1, path-ray-tracing x1, procedural-noise-fbm x1
- 代表条目：
  - [Sphere - antialias](shaders/MsSSWV-Sphere_-_antialias.md) - MsSSWV, likes 162

### geometry-sdf-demo / sdf-distance-field / buffered

- 数量：1
- 视觉标签：geometry-sdf-demo x1
- 技术标签：audio-reactive x1, lighting-materials x1, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x1, sdf-distance-field x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [Path Tracing (Disney BSDF)](shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) - Dtl3WS, likes 147

### geometry-sdf-demo / sdf-distance-field / other-pass

- 数量：1
- 视觉标签：creature-character x1, fire-energy x1, geometry-sdf-demo x1
- 技术标签：postprocess x1, sdf-distance-field x1
- 代表条目：
  - [NEON LOVE](shaders/WdK3Dz-NEON_LOVE.md) - WdK3Dz, likes 257

### geometry-sdf-demo / temporal-feedback / buffered

- 数量：1
- 视觉标签：geometry-sdf-demo x1, postprocess-image x1
- 技术标签：postprocess x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [One Sample Blur](shaders/MsdGD2-One_Sample_Blur.md) - MsdGD2, likes 151

### geometry-sdf-demo / volumetric-rendering / single-pass

- 数量：1
- 视觉标签：architecture-city x1, geometry-sdf-demo x1, postprocess-image x1
- 技术标签：audio-reactive x1, lighting-materials x1, path-ray-tracing x1, postprocess x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Traced Tunnel](shaders/tdjfDR-Traced_Tunnel.md) - tdjfDR, likes 271

### postprocess-image / fractal-iteration / single-pass

- 数量：1
- 视觉标签：postprocess-image x1
- 技术标签：fractal-iteration x1, postprocess x1, texture-sampling x1
- 代表条目：
  - [Bokeh disc](shaders/4d2Xzw-Bokeh_disc.md) - 4d2Xzw, likes 260

### postprocess-image / lighting-materials / single-pass

- 数量：1
- 视觉标签：postprocess-image x1
- 技术标签：lighting-materials x1, texture-sampling x1
- 代表条目：
  - [FixingPixelArt](shaders/XsjSzR-FixingPixelArt.md) - XsjSzR, likes 209

### postprocess-image / postprocess / single-pass

- 数量：1
- 视觉标签：postprocess-image x1
- 技术标签：postprocess x1
- 代表条目：
  - [Discoteq 2](shaders/DtXfDr-Discoteq_2.md) - DtXfDr, likes 324

### postprocess-image / procedural-noise-fbm / single-pass

- 数量：1
- 视觉标签：postprocess-image x1
- 技术标签：lighting-materials x1, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x1, temporal-feedback x1
- 代表条目：
  - [More spheres](shaders/lsX3DH-More_spheres.md) - lsX3DH, likes 187

### postprocess-image / sdf-distance-field / buffered

- 数量：1
- 视觉标签：postprocess-image x1
- 技术标签：audio-reactive x1, lighting-materials x1, path-ray-tracing x1, postprocess x1, sdf-distance-field x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Raytraced Rolling Ball](shaders/DstcWn-Raytraced_Rolling_Ball.md) - DstcWn, likes 151

### postprocess-image / sdf-distance-field / single-pass

- 数量：1
- 视觉标签：postprocess-image x1
- 技术标签：sdf-distance-field x1
- 代表条目：
  - [Bokeh Paralax](shaders/4s2yW1-Bokeh_Paralax.md) - 4s2yW1, likes 187

### postprocess-image / volumetric-rendering / single-pass

- 数量：1
- 视觉标签：postprocess-image x1
- 技术标签：postprocess x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Single-pass gaussian blur - fast](shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) - ltScRG, likes 156

### space-astronomy / sdf-distance-field / other-pass

- 数量：1
- 视觉标签：architecture-city x1, space-astronomy x1
- 技术标签：fractal-iteration x1, lighting-materials x1, path-ray-tracing x1, postprocess x1, procedural-noise-fbm x1, sdf-distance-field x1, temporal-feedback x1, texture-sampling x1, volumetric-rendering x1
- 代表条目：
  - [Orbital Megastructure](shaders/WlKXzm-Orbital_Megastructure.md) - WlKXzm, likes 337

### space-astronomy / temporal-feedback / single-pass

- 数量：1
- 视觉标签：space-astronomy x1
- 技术标签：audio-reactive x1, temporal-feedback x1
- 代表条目：
  - [The Universe Within](shaders/lscczl-The_Universe_Within.md) - lscczl, likes 645

### space-astronomy / texture-sampling / buffered

- 数量：1
- 视觉标签：space-astronomy x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [Nebula Explained](shaders/DlySDD-Nebula_Explained.md) - DlySDD, likes 175

### space-astronomy / texture-sampling / single-pass

- 数量：1
- 视觉标签：space-astronomy x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [Starleidoscope](shaders/ftt3R7-Starleidoscope.md) - ftt3R7, likes 185

### terrain-nature / fractal-iteration / buffered

- 数量：1
- 视觉标签：postprocess-image x1, terrain-nature x1
- 技术标签：fractal-iteration x1, lighting-materials x1, path-ray-tracing x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [curtain and ball](shaders/MldXWX-curtain_and_ball.md) - MldXWX, likes 324

### terrain-nature / fractal-iteration / single-pass

- 数量：1
- 视觉标签：terrain-nature x1
- 技术标签：fractal-iteration x1
- 代表条目：
  - [quadtree 3](shaders/lljSDy-quadtree_3.md) - lljSDy, likes 209

### terrain-nature / height-field / single-pass

- 数量：1
- 视觉标签：fire-energy x1, space-astronomy x1, terrain-nature x1
- 技术标签：audio-reactive x1, height-field x1, lighting-materials x1, postprocess x1
- 代表条目：
  - [Over the Moon](shaders/4s33zf-Over_the_Moon.md) - 4s33zf, likes 152

### terrain-nature / lighting-materials / buffered

- 数量：1
- 视觉标签：fire-energy x1, terrain-nature x1, ui-text-game x1
- 技术标签：lighting-materials x1, postprocess x1, simulation x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [[SH16C] Contra](shaders/XltGDr-_SH16C_Contra.md) - XltGDr, likes 189

### terrain-nature / procedural-noise-fbm / other-pass

- 数量：1
- 视觉标签：abstract-pattern x1, space-astronomy x1, terrain-nature x1
- 技术标签：audio-reactive x1, lighting-materials x1, procedural-noise-fbm x1
- 代表条目：
  - [E1M1 - Hangar](shaders/lsSXzD-E1M1_-_Hangar.md) - lsSXzD, likes 195

### terrain-nature / sdf-distance-field / buffered

- 数量：1
- 视觉标签：abstract-pattern x1, terrain-nature x1
- 技术标签：lighting-materials x1, postprocess x1, procedural-noise-fbm x1, sdf-distance-field x1, texture-sampling x1
- 代表条目：
  - [Portal 1](shaders/tl3GW2-Portal_1.md) - tl3GW2, likes 182

### terrain-nature / temporal-feedback / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1, fire-energy x1, terrain-nature x1
- 技术标签：temporal-feedback x1
- 代表条目：
  - [ice and fire](shaders/MdfBzl-ice_and_fire.md) - MdfBzl, likes 174

### ui-text-game / basic-fragment-shader / single-pass

- 数量：1
- 视觉标签：ui-text-game x1
- 技术标签：basic-fragment-shader x1
- 代表条目：
  - [A quine](shaders/llcyD2-A_quine.md) - llcyD2, likes 165

### ui-text-game / lighting-materials / buffered

- 数量：1
- 视觉标签：ui-text-game x1
- 技术标签：lighting-materials x1, temporal-feedback x1, texture-sampling x1
- 代表条目：
  - [Super Shader GUI 98](shaders/Xs2cR1-Super_Shader_GUI_98.md) - Xs2cR1, likes 200

### ui-text-game / lighting-materials / single-pass

- 数量：1
- 视觉标签：ui-text-game x1
- 技术标签：lighting-materials x1
- 代表条目：
  - [AsciiArt Teapot -  1117ch](shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) - XsSGzG, likes 153

### ui-text-game / texture-sampling / single-pass

- 数量：1
- 视觉标签：ui-text-game x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [Ascii Art](shaders/lssGDj-Ascii_Art.md) - lssGDj, likes 153

### uncategorized / texture-sampling / buffered

- 数量：1
- 视觉标签：uncategorized x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [maze worms / graffitis 3c](shaders/Xs2cRD-maze_worms_graffitis_3c.md) - Xs2cRD, likes 170

### uncategorized / volumetric-rendering / single-pass

- 数量：1
- 视觉标签：uncategorized x1
- 技术标签：lighting-materials x1, path-ray-tracing x1, volumetric-rendering x1
- 代表条目：
  - [Cook-Torrance](shaders/XsXXDB-Cook-Torrance.md) - XsXXDB, likes 208

### water-ocean / audio-reactive / single-pass

- 数量：1
- 视觉标签：water-ocean x1
- 技术标签：audio-reactive x1, texture-sampling x1
- 代表条目：
  - [Waves Remix](shaders/4ljGD1-Waves_Remix.md) - 4ljGD1, likes 158

### water-ocean / fractal-iteration / buffered

- 数量：1
- 视觉标签：abstract-pattern x1, fluid-smoke-particles x1, postprocess-image x1, water-ocean x1
- 技术标签：fractal-iteration x1, postprocess x1, texture-sampling x1
- 代表条目：
  - [Waving particle surface](shaders/ttB3Rt-Waving_particle_surface.md) - ttB3Rt, likes 156

### water-ocean / postprocess / single-pass

- 数量：1
- 视觉标签：water-ocean x1
- 技术标签：postprocess x1
- 代表条目：
  - [square wave](shaders/4tXSzM-square_wave.md) - 4tXSzM, likes 303

### water-ocean / sdf-distance-field / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1, architecture-city x1, fire-energy x1, fractal-form x1, geometry-sdf-demo x1, terrain-nature x1, water-ocean x1
- 技术标签：fractal-iteration x1, lighting-materials x1, postprocess x1, procedural-noise-fbm x1, sdf-distance-field x1
- 代表条目：
  - [For the neon style enjoyers](shaders/ddcGW8-For_the_neon_style_enjoyers.md) - ddcGW8, likes 164

### water-ocean / temporal-feedback / single-pass

- 数量：1
- 视觉标签：water-ocean x1
- 技术标签：audio-reactive x1, temporal-feedback x1
- 代表条目：
  - [Input - Sound](shaders/Xds3Rr-Input_-_Sound.md) - Xds3Rr, likes 219

### water-ocean / texture-sampling / buffered

- 数量：1
- 视觉标签：fluid-smoke-particles x1, space-astronomy x1, water-ocean x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [Sinking](shaders/MsVfWy-Sinking.md) - MsVfWy, likes 159

### water-ocean / texture-sampling / single-pass

- 数量：1
- 视觉标签：space-astronomy x1, water-ocean x1
- 技术标签：texture-sampling x1
- 代表条目：
  - [synthetic aperture](shaders/ldlSzX-synthetic_aperture.md) - ldlSzX, likes 223

### water-ocean / voronoi-cellular / other-pass

- 数量：1
- 视觉标签：abstract-pattern x1, cloud-sky-atmosphere x1, water-ocean x1
- 技术标签：lighting-materials x1, postprocess x1, texture-sampling x1, voronoi-cellular x1
- 代表条目：
  - [Frozen Lake](shaders/MsXyzN-Frozen_Lake.md) - MsXyzN, likes 171

### water-ocean / voronoi-cellular / single-pass

- 数量：1
- 视觉标签：abstract-pattern x1, cloud-sky-atmosphere x1, water-ocean x1
- 技术标签：lighting-materials x1, voronoi-cellular x1
- 代表条目：
  - [[TWITCH] Sous l'ocean](shaders/wsfXDS-_TWITCH_Sous_l_ocean.md) - wsfXDS, likes 185

