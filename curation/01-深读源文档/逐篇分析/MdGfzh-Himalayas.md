# Himalayas

```yaml
id: MdGfzh
name: Himalayas
author: reinder
source_url: https://www.shadertoy.com/view/MdGfzh
local_folder: assets/love-top-1000/000433-MdGfzh-Himalayas
render_sample: artifacts/render-samples/MdGfzh-Himalayas.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_4_terrain_cloud_reprojection_pipeline_quality
```

## 简介

一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。

## 视觉理解

截图是雪山高原和巨大云层，画面上下有电影宽银幕黑边。前景雪坡、中景山脉、远处雾化山体和天空体积云衔接自然，右上角强阳光穿过云层。画面里还有一个极小的人形/旗帜作为尺度参照。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::随机积分的跨帧累积与历史有效性
输入
    当前像素与屏幕尺寸：二维位置/尺寸，像素空间，单位=像素
    时间、帧号、鼠标：相机与随机采样输入；鼠标状态也参与历史有效性
    A/B/C/D 上一帧：二维 RGBA 反馈状态
输出
    Buffer A 当前帧：RGB 二维云基础纹理；非失效帧复制自身历史
    Buffer B 当前帧：R 通道打包的 32^3 Worley 细节体；非失效帧复制自身历史
    Buffer C 当前帧：RGB 地形颜色，A=相机到地形的归一化射线距离
    Buffer D 当前帧：普通像素 RGB=云散射、A=剩余透射率；首行另存状态
    最终颜色：RGBA 显示空间；2.35:1 宽银幕外为黑色
核心数据
    地形命中点：三维位置，场景世界空间；世界比例最终映射到米制山高约 5000 米
    地形距离：标量，相机射线参数；C.a 保存归一化值，D 使用前乘场景尺度转成米
    云积分记录：RGBA，RGB=前到后累计散射，A=0..1 剩余透射率
    D首行状态：上一帧状态纹素，(0,0)=分辨率，(1,0)=鼠标，(2..4,0)=相机矩阵三行

Pass/模块依赖
    A 当前帧读取 A 上一帧与 D 上一帧状态；B 当前帧读取 B 上一帧与 D 上一帧状态
    C 当前帧读取 C 上一帧与 D 上一帧相机状态
    D 当前帧读取 A/B/C 当前帧与 D 上一帧云/状态
    Image 当前帧读取 C/D 当前帧；执行顺序为 A、B、C、D、Image

顶层流程
    Buffer A 与 Buffer B：
        分辨率失效 = f从上一帧D首纹素判断宽度变化(D上一帧, 屏幕尺寸.x)
        如果 分辨率失效：
            [1] A当前帧 = f生成二维云基础页(当前像素, 7层fBm, 多组Voronoi)
            B当前帧 = f生成并按8×4块打包32立方Worley细节体(当前像素, 切片步距=34像素)
        否则：
            A当前帧 = f复制同像素历史(A上一帧)
            B当前帧 = f复制同像素历史(B上一帧)

    Buffer C 地形：
        如果 当前像素位于2.35宽银幕外：C当前帧 = 黑色
        否则：
            相机, 射线 = f建立当前山景相机(当前像素, 时间, 鼠标)
            [2] 地形高度按指定层数累加带解析导数的Value Noise，并用累计坡度抑制高频
            [3] 地形射线最多128步求交，命中后提高层数计算法线、阴影、AO、光照和雾
            当前地形样本 = f追踪并着色山地(相机, 射线)
            历史UV = f用上一帧D相机矩阵重投影地形命中点(当前地形样本.命中点, D上一帧)
            如果 历史UV在宽银幕内 且 分辨率未变 且 鼠标状态未变：
                当前地形样本.rgb = mix(f读取上一帧C(C上一帧, 历史UV).rgb, 当前地形样本.rgb, 0.125)
            C当前帧 = (当前地形样本.rgb, 当前地形样本.射线距离)

    Buffer D 云与状态：
        如果 当前像素属于首行状态槽：
            D当前帧 = f写入当前分辨率鼠标或相机矩阵(当前像素.x)
        否则如果 当前像素位于宽银幕外：D当前帧 = 黑色
        否则：
            相机, 射线 = f建立当前山景相机(当前像素, 时间, 鼠标)
            地形距离_米 = f读取当前地形距离(C当前帧) * 场景尺度
            [4] 云区间裁到地形前，最多12个密度步且每个有效步最多6个太阳向自阴影样本
            当前云 = f沿射线积分地形前方体积云(相机, 射线, 地形距离_米, A当前帧, B当前帧)
            历史UV = f用上一帧D相机矩阵重投影首个云位置(当前云, D上一帧)
            [5] 如果 历史UV在宽银幕内 且 分辨率未变 且 鼠标状态未变：
                当前云 = mix(f读取上一帧D云(D上一帧, 历史UV), 当前云, 0.05)
            D当前帧 = 当前云

    Image：
        如果 当前像素位于宽银幕外：最终颜色 = 黑色
        否则：
            地形 = f读取当前地形(C当前帧, 当前像素)
            云 = f读取当前云(D当前帧, 当前像素)
            [6] 颜色 = 云.rgb + 地形.rgb * 云.a
            如果 相机射线穿过人物包围球 且 人物平面交点距离 < 地形.a：
                颜色 = f用3×3子样本叠加人物和旗杆SDF(颜色, 人物平面交点)
            最终颜色 = f应用镜头光晕Gamma去饱和暗角和噪声(颜色)

关键子过程
    函数 f查询分形地形高度(
        世界XZ: 二维位置<世界空间>,
        层数: 整数
    ) -> 高度<世界单位，最终按5000米山高缩放>:
        累计高度 = 0；累计导数 = (0,0)；振幅 = 初始振幅
        连续执行 层数 次：
            噪声值, 解析导数 = f查询带导数ValueNoise(世界XZ)
            累计导数 += 解析导数
            累计高度 += 振幅 * 噪声值 / (1 + dot(累计导数, 累计导数))
            世界XZ = 倍频旋转矩阵 * 世界XZ；振幅 *= 0.5
        返回 f缩放为山体高度(累计高度)

    函数 f追踪并着色山地(
        相机: 三维位置<世界空间>,
        射线: 单位方向<世界空间>
    ) -> 地形样本<RGB颜色, 命中点, 射线距离>:
        从距离1开始，最多执行128次7层地形查询
        以 abs(高度差) < 0.003 * 射线距离、越过山高上界或距离>10000 停止
        每次推进 0.9 * 高度差；进入地下后允许负值回弹
        命中后用15层法线、5层坡向阴影、10层减7层AO、三点光和高度雾生成颜色
        返回 地形样本

    函数 f沿射线积分地形前方体积云(
        相机: 三维位置<米制云空间>,
        射线: 单位方向<米制云空间>,
        地形距离: 标量<米>,
        基础页: 二维RGB采样器<当前帧>,
        细节体: 打包三维标量采样器<当前帧>
    ) -> 云积分记录:
        如果 射线向上：求半径对应1350..2350米的球壳区间
        否则：求高度-150..-70米的平层区间
        云终点 = min(云区间终点, 地形距离)
        如果 云起点 >= 云终点：返回无云记录
        将区间分成最多12段并随机偏移起点：
            基础密度 = f从A页读取覆盖率与高度梯度(基础页, 当前点)
            细节密度 = f从B页相邻两个打包切片插值(细节体, 当前点)
            密度 = f用细节侵蚀基础云边缘(基础密度, 细节密度)
            如果 密度 > 0：用最多6个太阳向样本估计自阴影并前到后累积散射/透射率
            如果 透射率 <= 0.1：提前结束
        返回 (累计散射, 剩余透射率, 首个云距离)
```

### 逻辑梳理

一句话心智模型：先缓存云的二维基础与三维细节，再分别渲染可重投影的地形和受地形深度裁剪的云，最后按透射率合成并加入人物尺度参照。

1. **建立跨帧执行协议。** 当前帧严格按 A、B、C、D、Image 运行；A/B/C 只能看到上一帧 D 的状态，D 才消费当前 A/B/C 并回读自身历史。首行状态把分辨率、鼠标和上一相机矩阵送到资源失效与两个重投影步骤。
2. **缓存云形状资源。** A/B 检查上一帧 D 的宽度记录；失效时 A 产出二维基础云 RGB，B 产出按 `8×4`、带 padding 图块打包的 `32³` Worley 细节体，否则各自复制上一帧。核心区域外仍执行生成代码，这是保留的成本边界。
3. **追踪当前地形样本。** C 从当前相机射线消费 7 层导数抑制高度，最多 128 步得到命中点与距离；命中后再以 15 层法线、低频坡向阴影、octave 差 AO、三点光和高度雾产出地形颜色。重复实现的 `terrainMapB` 从未被调用。
4. **稳定地形历史。** 当前命中点用上一帧 D 的相机矩阵投到上一帧 C；只有宽银幕范围、分辨率和鼠标检查通过时，才以历史 0.875、当前 0.125 产出 C.rgb，C.a 保留当前地形距离。这里没有历史深度或法线验证，遮挡变化可产生拖影。
5. **积分地形前方的云。** D 消费 C.a 把云终点裁到地形前，再按射线上下方向选择 1350..2350 米球壳云或 -150..-70 米平层云；最多 12 个密度样本，每个有效样本最多 6 次太阳向自阴影，透射率低于 0.1 提前停止。
6. **反馈云与相机状态。** D 普通像素的 RGB/A 分别保存累计散射与剩余透射率，并用首个云位置回投上一帧 D；有效时历史占 0.95。首行同时覆写当前分辨率、鼠标和相机矩阵；有效性检查仍缺少云身份/深度判断，持续运动可能拖影，`mouseChanged` 还依赖 mip 1 读取语义。
7. **按透射率完成画面。** Image 消费当前 C/D，以 `cloud.rgb + terrain.rgb * cloud.a` 合成；只有人物包围球和人物平面都通过且位于地形前，才执行 `3×3` 人物/旗杆抗锯齿。光晕、Gamma、去饱和、暗角、噪声和 2.35 宽银幕遮罩产出最终颜色。

### 关键算法

**1. 按分辨率失效的云资源缓存。** 参见[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。Buffer A 的 R 组合 7 层 tilable fBM 与 8 层 Voronoi，G 组合三个各 3 层 Voronoi，A 的 B 通道再存底部/覆盖形状；Buffer B 每个有效纹素组合 16、4、4 层 Voronoi。32 个 z 切片以 34×34 含 padding 的块按 8×4 排布，核心区域为 272×136。缓存失效依据来自上一帧 D 的 `(0,0).r`，非变化帧 A/B 只自复制；源码未裁掉核心区域外的生成工作。

**2. 导数抑制的地形 fBM。** 参见[多频信号叠加](../公共逻辑/多频信号叠加.md)。`terrainMap()` 每层累积解析导数 `d`，高度项除以 `1+dot(d,d)`，在坡度变大时压低后续噪声，避免高频把山体变成噪声墙。求交 7 层；命中后法线 4×15 层，阴影法线 4×5 层，AO 额外调用 10 层与 7 层。`terrainMapB()` 与 `terrainMap()` 完全重复且未被调用，是死函数。

**3. 地形追踪、着色和 C 历史。** 高度追踪从 `t=1` 开始，最多 128 次，以 `abs(h)<0.003*t` 或越过山高上界/10000 远端停止，推进 `t+=0.9*h`；使用绝对误差允许进入地下后向回弹。C 的当前样本带随机三维 dither，随后回投上一帧 D 相机并执行 `mix(old,current,0.125)`。它只验证 letterbox、分辨率和鼠标符号变化，不比较历史深度/法线。

**4. 两类云区间的改进体积积分。** 高空云把相机放到半径 1500000 的地球表面，求 1350..2350 米球壳；向下视线改用 -150..-70 米平层。两者都固定划分 12 段并随机偏移起点。每个密度样本从 A 读基础，从 B 的相邻 z 切片做两次采样，细节侵蚀边缘；有密度时再沿太阳方向最多 6 步指数衰减。积分用 `(S-S*dTrans)/alpha` 的解析段形式，透射率低于 0.1 提前结束。

**5. D 的反馈状态与历史边界。** 参见[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)。D 当前权重仅 0.05，等效记忆约 20 帧；当前 C 的地形深度先转成米并裁剪云区间。D 首行纹素 0 存分辨率、1 存鼠标、2..4 存相机矩阵，普通像素读取上一帧 D 云。重置只看宽度和鼠标状态，缺少深度/云身份验证；相机持续运动时可能有云拖影。`mouseChanged()` 还从 mip 1 读取鼠标状态，移植时应核对运行时纹理级别语义。

**6. 透射合成和尺度参照。** Image 直接消费当前 C/D：云 alpha 是透射率而非不透明度，所以公式是 `cloudRGB+terrainRGB*cloudA`。人物先以世界球做粗筛，再与 `z=FLAG_POSITION.z` 平面求交，并要求距离小于 C.alpha，3×3 AA 后叠到场景；它提供约 2 米的人体尺度。删除人物不影响山云物理，但 5000 米山高和千米云层会明显失去尺度参照；删除 C 对 D 的深度裁剪则会让前景地形后的云继续积分并穿帮。

### 难点效果怎样形成

- **资源生成与逐帧渲染分离。** A/B 首次或改分辨率时支付昂贵 Worley/fBM，稳定帧只复制；C/D 每帧渲染并分别反馈。取消 A/B 自缓存会保持形状近似不变，却重复支付整屏程序噪声成本。
- **雪山保持大形。** 低 octave 求交保证预算，导数抑制避免高频过陡，15 层法线、octave 差 AO 和远景压暗只在命中后补层次。把法线也降到 7 层时轮廓仍在，雪坡细纹和光照锐度会下降。
- **云既有轮廓也有透光。** A 决定覆盖和大形，B 侵蚀边缘，12 步积分累积散射，6 步自阴影制造厚薄。去掉 B 细节后云体仍在，但边缘更圆更软；去掉自阴影后云内体积层次明显变平。
- **低采样靠历史稳定。** C 当前权重 0.125，D 仅 0.05，分别平滑地形 dither 与 12 步云积分。关闭 D 反馈会看到云采样条带/噪声；提高旧历史权重虽更稳，却会加重运动拖尾。
- **最终构图。** 地形深度裁云、透射率合成、小人旗杆、太阳光晕和宽银幕共同建立电影感。删除 letterbox 只改变构图；删除人物会保留所有技术效果，却削弱最关键的尺度阅读。

## 其他信息

### 可复用技巧

- 大型自然场景可以拆成地形 pass、云 pass、合成 pass，并分别重投影降噪。
- 将 3D 噪声打包进 2D buffer 是 Shadertoy 里模拟 volume 纹理 的常见策略。
- 给大尺度景观加入微小人形能显著增强尺度感。

### 局限

- 渲染依赖多 buffer 稳定积累，截图前需要足够 settle time。
- 云模型参考 HZD/Frostbite 论文，但作者说明最终仍有大量 trial and error。
- 许可证为 CC BY-NC-SA 4.0，后续公开复用要谨慎。

### 二次复查记录

Himalayas 是这批自然场景里最接近“完整生产管线”的样本。Common 先统一了场景尺度、相机、重投影和噪声函数；Buffer A 生成云基础形状 lookup；Buffer B 把 32x32x32 Worley 细节噪声打包进 2D buffer；Buffer C 渲染地形；Buffer D 渲染云；Image 负责合成、人物尺度参照、镜头光晕、调色和黑边。

地形部分来自 Elevated 系高度场思想。`terrainMap` 使用带导数的 value noise 累积山脉高度，`render` 沿高度场 march，命中后用高 octave 法线、低频法线近似阴影、AO 差值、三点 outdoor lighting 和高度雾塑造雪山。Buffer C 会对地形结果做 temporal reprojection：用上一帧相机矩阵把当前命中点投回旧屏幕，再以小比例混合新结果，降低抖动。

云部分是更大的重点。`cloudMapBase` 从 Buffer A 的 RGB 读基础形状、底部/顶部梯度和 coverage，`cloudMapDetail` 从 Buffer B 的打包 3D texture 读取细节并侵蚀云边。`renderClouds` 在地球曲率近似的云壳内积分，只走 12 步，但每步用 Henyey-Greenstein 相函数、环境光、太阳光和 6 步自阴影估算散射；向下看的视线则走单独的低空云层 `renderCloudLayer`。

Image pass 的人物和旗帜非常值得在教学里强调。宏大的山云系统容易失去尺度，作者用一个 2D SDF humanoid 放在固定世界位置，并用 plane intersection 判断是否被地形遮挡。这个小剪影让雪山高度、云层厚度和摄影机距离立刻有了参照，是场景构图层面的关键技术。

迁移时可以把它拆成四个可学习模块：预计算/缓存云形状、地形高度场与雾、体积云积分与自阴影、最终合成和尺度参照。它不适合直接作为轻量 shader 复制，但非常适合当“复杂自然场景如何拆 pass”的课程案例。真正项目化时，还需要把 trial-and-error 的云 coverage 参数、重投影重置条件和分辨率依赖整理成可配置系统。

### 质量审计记录

这篇应归到“大型自然场景管线 / 高度场雪山 / 实时体积云 / temporal reprojection”。它不是单一云 shader，也不是单纯地形 shader，而是完整多 pass 场景组织案例。本地样张中的电影宽银幕、雪山、体积云、雾化远景和小人尺度参照都来自 Image、Buffer C、Buffer D 的协作。

源码的 pass 划分是核心：Buffer A 生成云基础 lookup；Buffer B 把 32x32x32 Worley detail volume 打包进 2D buffer；Buffer C 用 `terrainMap()` 渲染雪山高度场并做 temporal reprojection；Buffer D 用 `cloudMapBase()`、`cloudMapDetail()`、`renderClouds()` 和 `renderCloudLayer()` 进行体积云积分、自阴影和重投影；Image pass 再合成 terrain/cloud、添加 humanoid/flag、lens flare、letterbox 和调色。

教学上应把它拆成“缓存噪声资源、地形高度场、体积云积分、自阴影、重投影降噪、尺度参照、最终合成”七层。源码明确标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International，并引用 HZD、Frostbite、Elevated、Rain Forest 等技术来源；知识库中要强调它是综合管线案例，不适合作为轻量可直接移植 shader。

### 原有教学拆解（归档）

#### Pass 与数据流

这是大型多 pass 场景。Buffer A/B 预生成云形状 lookup：A 是云基础形状纹理，B 把 32x32x32 Worley noise 打包进 2D buffer 作为云细节。Buffer C 渲染地形，Buffer D 渲染云，Image pass 合成地形、云和人形。

地形 `terrainMap` 基于 value noise 和解析导数，接近 IQ 的 Elevated，高度按 `MOUNTAIN_HEIGHT` 缩放。Buffer C 对地形做时间重投影降噪。云层在 Buffer D：`cloudMapBase` 取基础纹理，`cloudMapDetail` 采样打包的 3D 细节噪声，`renderClouds` 用 Hillaire/Frostbite 风格体积积分和自阴影，最后同样做 temporal reprojection。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:self history, 1:Buffer D camera/state | cloud base shape lookup |
| Buffer B | buffer | `buffer_b.glsl` | 0:self history, 1:Buffer D camera/state | 32x32x32 Worley detail volume packed into 2D |
| Buffer C | buffer | `buffer_c.glsl` | 0:self history, 1:Buffer D camera/state | terrain color + terrain distance with temporal reprojection |
| Buffer D | buffer | `buffer_d.glsl` | 0:Buffer A, 1:self history/camera, 2:Buffer C terrain distance, 3:Buffer B packed detail | volumetric clouds + cloud distance/transmittance with temporal reprojection |
| Image | image | `image.glsl` | 0:Buffer C terrain, 1:Buffer D clouds | final composite, humanoid/flag scale reference, lens flare, letterbox |
| Common | common | `common.glsl` | - | scene scale, camera storage/reprojection, noise helpers, sky/lighting |

数据流的关键是“资源、几何、体积、合成”分层：Buffer A/B 只在分辨率变化时更新云噪声资源；Buffer C 用同一相机渲染雪山高度场并保存命中距离；Buffer D 用 terrain distance 裁剪云积分，避免云穿过前景地形，并把云也做重投影稳定；Image 不再重新求地形或云，而是把两个稳定后的结果合成，再加入人物尺度参照和后期。

#### 核心函数与带注释代码

`terrainMap()` 继承 Elevated 式导数噪声。循环里把导数累积到 `d`，再用 `1.0 + dot(d,d)` 抑制过陡细节，这让大山有高频层次但不至于变成噪声墙。

```glsl
float terrainMap(in vec2 x, const int OCTAVES)
{
    vec2 p = x * (MOUNTAIN_HW_RATIO * SCENE_SCALE);
    float a = 0.0;
    float b = 1.0;
    vec2 d = vec2(0.0);
    for (int i = 0; i < OCTAVES; i++) {
        vec3 n = noised(p);              // x: height, yz: analytic derivative
        d += n.yz;
        a += b * n.x / (1.0 + dot(d, d));
        b *= 0.5;
        p = m2 * p;
    }
    return a * (MOUNTAIN_HEIGHT * INV_SCENE_SCALE * 0.5);
}
```

Buffer C 的 `render()` 先用 128 步高度场追踪雪山，命中后计算高 octave 法线、低频阴影、AO、高度雾和三点 outdoor lighting。随后 `mainImage()` 把当前命中点投回上一帧，混合少量新结果，降低地形抖动。

```glsl
vec4 res = render(ro + rd * o.z, rd);
vec2 spos = reprojectPos(ro + rd * res.w, iResolution.xy, iChannel1);

if (!resolutionChanged() && !mouseChanged()) {
    vec4 ocol = texture(iChannel0, spos, 0.0);
    res.rgb = mix(max(ocol.rgb, vec3(0)), res.rgb, 0.125);
}
```

云层资源分两级。`cloudMapBase()` 从 Buffer A 的 RGB 取大形、coverage 和高度梯度；`cloudMapDetail()` 从 Buffer B 的 2D 打包纹理中按 y 切片读回 32x32x32 Worley 细节，并在相邻切片之间插值。

```glsl
float cloudMapDetail(vec3 p)
{
    p = abs(p) * (0.0016 * CLOUDS_BASE_SCALE * CLOUDS_DETAIL_SCALE);
    float yi = mod(p.y, 32.0);
    ivec2 offset = ivec2(mod(yi, 8.0), mod(floor(yi / 8.0), 4.0)) * 34 + 1;
    float a = texture(iChannel3, (mod(p.xz, 32.0) + vec2(offset) + 1.0) / iResolution.xy).r;

    yi = mod(p.y + 1.0, 32.0);
    offset = ivec2(mod(yi, 8.0), mod(floor(yi / 8.0), 4.0)) * 34 + 1;
    float b = texture(iChannel3, (mod(p.xz, 32.0) + vec2(offset) + 1.0) / iResolution.xy).r;
    return mix(a, b, fract(p.y));
}
```

`renderClouds()` 在地球曲率近似的云壳中积分 12 步。每步先查密度，再用 Henyey-Greenstein 相函数和 6 步 `volumetricShadow()` 估算太阳透射，最后用改进散射积分累加颜色并更新 transmittance；当透射率低于阈值就提前退出。

```glsl
for (int s = 0; s < CLOUD_MARCH_STEPS; s++) {
    vec3 p = ro + d * rd;
    float norY = clamp((length(p) - (EARTH_RADIUS + CLOUDS_BOTTOM))
                       / (CLOUDS_TOP - CLOUDS_BOTTOM), 0.0, 1.0);
    float alpha = cloudMap(p, rd, norY);
    if (alpha > 0.0) {
        vec3 S = (ambientLight + SUN_COLOR * (scattering * volumetricShadow(p, sundotrd))) * alpha;
        float dTrans = exp(-alpha * dD);
        scatteredLight += transmittance * (S - S * dTrans) / alpha;
        transmittance *= dTrans;
    }
    if (transmittance <= CLOUDS_MIN_TRANSMITTANCE) break;
    d += dD;
}
```

Image pass 的人形和旗帜是教学上必须保留的部分。它们不是装饰，而是把 5000 米级雪山、千米级云层和相机距离放回可感知尺度；改写大型自然场景时，也应保留类似的尺度参照。

#### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。

学习说明：

一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。

学习要点：
- 这是完整自然场景管线：Buffer A 云基础 lookup，Buffer B 打包 Worley 细节 volume，Buffer C 地形，Buffer D 云，Image 合成。
- Buffer B 把 32x32x32 Worley 噪声打包进 2D buffer，是在 Shadertoy 中模拟 volume texture 的关键策略。
- Buffer C 的 `terrainMap` 使用带导数 value noise 生成雪山高度场，并通过 temporal reprojection 降低地形抖动。
- Buffer D 的 `cloudMapBase/cloudMapDetail/renderClouds` 做体积云形状、细节侵蚀、Henyey-Greenstein 相函数和自阴影。
- Image pass 的小人/旗帜不是装饰，它提供尺度参照，让雪山高度、云层厚度和相机距离成立。

练习方向：
- 先做一个单 pass 高度场雪山，输出高度、法线、低频 AO、雪线/岩石 mask 和高度雾调试图；确认山体大形、雪坡和远景雾化先成立，再考虑多 pass 云。
- 把 3D Worley 噪声切片打包进 2D buffer，再写一个采样函数从 volume 坐标读回细节噪声；单独可视化 x/y/z 切片，理解 Shadertoy 中用 2D buffer 模拟 volume texture 的策略。
- 单独实现体积云积分：基础 coverage、底部/顶部梯度、细节侵蚀、Henyey-Greenstein 太阳相函数和少步自阴影；分别保存 coverage、detail erosion、light transmittance 和最终云色，避免把所有云参数混在一起调。
- 给地形和云分别加入 temporal reprojection，比较开关前后的噪声稳定性、拖影、相机移动重置条件和 settle time；这一步要把“多 buffer 稳定积累”当成大型自然场景管线的一部分。
- 在最终合成中加入小人或旗帜的 2D/SDF 尺度参照，并测试地形遮挡关系、远近雾和颜色是否匹配。结论里写清它是完整多 pass 场景组织案例，许可为 CC BY-NC-SA 4.0，不适合作轻量 shader 直接搬用。
- 增加 pass 预算表。记录 Buffer A/B/C/D/Image 各自的分辨率、采样次数、历史依赖和视觉职责，明确大型自然场景的成本不是集中在单个 `mainImage`。
- 做重投影错误案例。故意关闭相机变化 reset、错用历史坐标或提高历史权重，观察云/地形拖影和鬼影，帮助理解 temporal reprojection 的边界。
- 做管线瘦身计划。列出只保留雪山、只保留云海、保留地形+低质云、完整电影版四档，方便前端和教学手册按复杂度组织阅读路径。

前端展示建议：做成“Himalayas 自然场景管线页”，先展示 Buffer A/B/C/D/Image 的 pass 预算表：分辨率、采样次数、历史依赖、视觉职责和 settle 需求。地形层单独展示高度、法线、低频 AO、雪线/岩石 mask、高度雾和地形 temporal reprojection；云层展示基础 shape lookup、打包 3D Worley 切片、coverage、detail erosion、light transmittance、HG 相函数、自阴影和云重投影。重投影错误案例需要可见：关闭相机 reset、错用历史坐标、提高历史权重时的鬼影和拖影。
