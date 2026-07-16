# grass field with blades

```yaml
id: dd2cWh
name: grass field with blades
author: MonterMan
source_url: https://www.shadertoy.com/view/dd2cWh
local_folder: assets/love-top-1000/000135-dd2cWh-grass_field_with_blades
thumbnail: assets/love-top-1000/000135-dd2cWh-grass_field_with_blades/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_grass_taa
```

## 简介

一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。

## 视觉理解

画面是低机位草地丘陵，密集草叶覆盖起伏地形，远处被雾和天空蓝逐渐吞没。缩略图能看到草叶个体，而不是单纯贴图草皮。

原始标签包括：grass。原始描述说明目标是用 solid individual grass blades 组成草场，并在 2023-06-29 加入 TAA 平滑 aliasing。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::随机积分的跨帧累积与历史有效性
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    帧号：标量，当前帧索引
    Buffer A历史：采样器，上一帧RGBA；首行四槽保存双缓冲相机，普通像素RGB=颜色、A=深度
    Buffer A当前：采样器，当前帧RGBA；首行四槽含当前与上一帧相机元数据
    Buffer C历史：采样器，上一帧RGB为时域累计颜色
    Buffer B当前：采样器，当前帧RGB为裁剪后的时域混合结果
    Buffer C当前：采样器，当前帧RGB为下一帧历史写回结果
输出
    最终颜色：RGBA，显示空间
核心数据
    相机元数据：状态，Buffer A首行四槽在奇偶帧间双缓冲相机原点与目标，世界空间
    当前颜色深度：瞬时Pass产物，Buffer A当前帧RGB=显示颜色、A=命中距离或大数
    历史颜色：状态，Buffer C上一帧读取、当前帧由Buffer C写回
    世界命中点：三维位置，世界空间，由当前深度重建
    历史纹理坐标：二维位置，上一帧屏幕纹理空间
    历史有效权重：权重，屏内=0.9，屏外或无有效深度=0

顶层流程
    函数 f生成分形地形高度(世界XZ：二维位置<世界水平面>, 层数：标量) -> 高度<世界单位>
        [1] 高度信号 = f多频信号叠加(世界XZ * 0.02, 层数, 值噪声, 每层旋转0.45并倍频, 振幅减半)
        返回 20 * 高度信号

    函数 f查询草叶与地形距离(采样点：三维位置<世界空间>, 近似地形高：高度<世界单位>) -> 近似带符号距离<世界单位>
        地形距离 = 0.5 * (采样点.y - 近似地形高)
        如果 地形距离 > 1.1: 返回 地形距离 - 0.1
        精确地形高 = f生成分形地形高度(采样点.xz, 10)
        单元内点, 单元编号 = f把水平位置归入0.25周期单元(采样点.xz)
        [2] 对 当前单元周围3乘3邻域:
            随机旋转平移缩放单元内点
            草叶距离 = min(草叶距离, 薄片草叶SDF(随机点, 厚度=0.002))
        返回 min(草叶距离, 0.5 * (采样点.y - 精确地形高))

    Buffer A:
        抖动 = Halton23(帧号 mod 16)
        当前相机原点, 当前相机目标 = f建立沿地形前进的相机(时间)
        在当前奇偶帧对应的两个元数据槽写入当前相机；另两个槽复制Buffer A历史中的上一帧相机
        对普通像素建立带抖动的世界空间观察射线
        [3] 最多循环512次且行进距离<500:
            如果 观察射线向上: 以未命中停止
            近似地形高 = f生成分形地形高度(当前射线点.xz, 2) + 5
            场距离 = f查询草叶与地形距离(当前射线点, 近似地形高)
            如果 场距离 < 0.25 * 当前行进距离对应的投影像素宽: 以命中停止
            行进距离 += 场距离
        [4] 当前颜色深度 = f用地形法线草色遮蔽Fresnel与雾着色命中(命中状态, 行进距离, 观察射线)
        输出 Buffer A当前帧普通像素=RGBA(当前颜色, 命中距离或大数)

    Buffer B:
        如果 帧号=0 或 Buffer A当前深度为大数: 输出 Buffer A当前像素并结束本Pass像素
        世界命中点 = f由当前相机射线与深度重建世界点(Buffer A当前)
        历史纹理坐标 = f把世界命中点投影到上一帧相机(Buffer A当前的元数据槽)
        历史颜色 = f用九次CatmullRom采样历史(Buffer C历史, 历史纹理坐标)
        当前邻域盒 = f统计当前A三乘三邻域的YCoCg最小值与最大值(Buffer A当前)
        [5] 历史颜色 = f把重投影历史裁到当前邻域颜色盒(历史颜色, 当前邻域盒)
        历史有效权重 = 历史纹理坐标在屏内 ? 0.9 : 0
        输出 Buffer B当前帧 = mix(Buffer A当前颜色, 历史颜色, 历史有效权重)

    Buffer C:
        Buffer C当前帧 = 逐像素复制Buffer B当前帧，作为下一帧历史颜色

    Image:
        [6] 如果 启用TAA: 显示颜色 = f用中心1.8与八邻居负0.1锐化(Buffer C当前帧)
        否则: 显示颜色 = Buffer A当前帧RGB
        最终颜色 = RGBA(显示颜色, 1)
```

### 逻辑梳理

一句话心智模型：先用远处低细节、近处真实草叶的距离场渲染当前颜色和深度，再把命中点重投影到上一帧并裁剪历史，最后写回历史并锐化得到稳定草海。

1. **抖动像素并双缓冲相机。** Buffer A 已有帧号、时间和上一帧自身纹理，本步用 16 帧 Halton(2,3) 序列抖动普通像素，并在首行四个纹素中按奇偶帧写入当前相机原点与目标、复制上一帧相机。输出当前观察射线和完整相机元数据；Buffer B 稍后用这些槽重建跨帧运动。
2. **用两档地形预算包住草地。** 已有当前射线点，本步先用 2 层值噪声 fBM 并上抬 5 单位形成廉价近似外壳；只有距离外壳不超过 `1.1` 时才计算 10 层精确高度。输出近似或精确地形距离给草叶查询，远处推进因而不必每步支付完整地形成本。
3. **只在近地面展开真实草叶。** 已有精确地形高度，本步把世界 `xz` 归入 `0.25` 周期格，并检查当前格周围 3×3 共 9 个随机旋转、平移、缩放的薄片草叶，最后与地形距离取并集。输出近似带符号场距离；共享地形高度是省时近似，陡坡格边可能留下轻微误差。
4. **按投影像素精度追踪并着色。** 已有观察射线与分层场查询，本步最多推进 512 次，达到 500 单位、射线向上或距离低于随观察距离放宽的投影像素阈值时停止。命中后输出草色、精确地形法线、经验遮蔽、Fresnel 与雾；Buffer A 的 RGB 保存当前颜色，Alpha 保存命中距离，天空和元数据槽写大数深度。
5. **把当前命中重投影到历史帧。** 已有 Buffer A 当前颜色深度和两帧相机元数据，本步由深度重建世界命中点，再投影到上一帧纹理坐标，以 9 tap Catmull-Rom 从 Buffer C 历史读取颜色。无有效深度的天空直接复制当前 A，屏外历史则把权重清零，输出待验证历史颜色。
6. **裁剪历史并完成时域混合。** 已有重投影历史和当前 A 的 3×3 邻域，本步在 YCoCg 空间建立邻域最小最大盒，把历史色裁入盒内，再以 0.9 权重混合到当前色，输出 Buffer B。裁剪限制错误历史与拖影，同时保留跨帧平均来抑制远景草叶闪烁。
7. **写回下一帧状态并锐化。** 已有当前 Buffer B，本步由 Buffer C 逐像素复制，成为下一帧读取的历史颜色；Image 再用中心 1.8、八邻居各 -0.1 的固定核恢复 TAA 模糊掉的边缘。输出不透明 RGBA；关闭 TAA 时 Image 直接读取当前 Buffer A，历史稳定和锐化都退出。

### 关键算法

**1. 两套细节预算的地形 fBM。** 参见[多频信号叠加](../公共逻辑/多频信号叠加.md)。`fbm()` 每层频率乘 2、振幅乘 0.5，并在倍频前旋转坐标 `0.45` 弧度；`calcTerrainHeight()` 调 10 层，`approxTerrainHeight()` 只调 2 层并加 `20*0.25=5` 的上抬量。近似版本参与相机高度、远距离 guard 和 Fresnel 法线，精确版本只在接近表面后进入距离与着色，避免每个远处 march 点都支付 10 层成本。

**2. 重复单元的邻域 SDF。** `sdGrassBlade2d()` 用两个圆的差集再裁底边与侧边，`sdGrassBlade()` 把二维轮廓沿局部 z 扩成厚度 `0.002` 的薄片。每次精确 `map()` 固定检查 9 个单元；`hash42()` 的四个分量控制平移、旋转和以 `sqrt(rand.w)` 为尺度的缩放。源码故意让 9 个邻居共享当前点的地形高度，这是省时近似，会在陡坡单元边界留下轻微误差。

**3. 投影像素控制的距离推进。** 循环上限 512，距离上限 500，向上射线立即退出。命中阈值为 `0.25 * (2/iResolution.x) / 1.3 * t`，随距离线性增大，因此远景不追求亚像素草叶精度。这里的 `map()` 含高度场缩放和重复薄片，不应被理解为处处严格的欧氏 SDF；TAA 承担了剩余的远景闪烁控制。

**4. 几何着色与深度协议。** 命中点以 10 层高度的三次查询构造前向差分法线，AO 直接由草叶点离地高度的平方根生成，而不是额外遮挡采样；近似地形法线提供掠射 Fresnel。RGB 经指数雾与 `smoothstep` 调色，alpha 保留 `t`。首行相机槽的 alpha 和天空 alpha 都是大数，Buffer B 会按深度分支绕过重投影。

**5. 历史反馈的生命周期。** 参见[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)与[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)。首帧直接复制 A；后续帧从当前 A 读取颜色、深度和两组相机元数据，从上一帧 C 读取历史。历史重建固定使用 9 次纹理采样，当前邻域固定使用 9 次采样；YCoCg 盒裁剪限制错误历史，屏外 UV 将权重清零。B 是当前求解结果，C 的逐像素复制才是下一帧状态写回。

**6. TAA 后锐化。** Image 的中心权重是 `1+8*0.1=1.8`，八个邻居各为 `-0.1`，总权重仍为 1。它恢复草叶边缘对比度但也会放大 ringing；若只删除 Image 锐化，构图和历史稳定性不变，细叶会明显更软。若删除 B/C 历史链，远景草叶与地平线会随相机前进重新闪烁。

### 难点效果怎样形成

- **独立草叶的可读轮廓。** 圆差集给出弯曲尖叶，薄片扩展给出可命中的厚度，3×3 邻域保证格边最近草叶不会漏查；只查当前格时，格线附近会出现距离跳变和草叶缺口。
- **密集草场仍可推进。** 2 层上抬地形外壳先把射线送到离地约一米的区域，才开启 10 层地形和 9 片草叶查询。删除 guard 不改变理论形体，但绝大多数步都会进入昂贵邻域查询，帧成本显著上升。
- **自然分布而非整齐阵列。** 每格哈希改变方位、位置和尺度，低频草色 fBM 再打破颜色一致性；把哈希变换替换为恒等变换，会立刻暴露 `0.25` 周期网格。
- **远景时间稳定。** 深度重投影负责跟随相机运动，Catmull-Rom 减少历史放大模糊，邻域裁剪抑制拖影，0.9 历史权重积累子像素草叶，最后锐化补回局部对比。单独去掉邻域裁剪时，遮挡变化处的旧草色更容易拖尾。

## 其他信息

### 可复用技巧

- 单片草叶可由 2D SDF 轮廓扩成 3D thin blade，再通过网格 repeat 生成草场。
- 先用近似地形高度做 guard，可以显著减少不必要的草叶距离计算。
- TAA 需要保存深度和上一帧相机矩阵/位置，不能只混合颜色。
- YCoCg 空间 neighborhood clipping 能降低 TAA ghosting。

### 局限

- 512 步 raymarch 加 TAA 多 pass 成本较高。
- 草叶随机但没有真实风场摆动，动态主要来自相机前进。
- 依赖历史 buffer；首帧或分辨率变化时会有收敛过程。

### 二次复查记录

### 学习定位

这个 shader 应该放在“显式草叶 SDF / 地形 guard / TAA 稳定化”这一类。它不是普通草贴图，而是在地形上 raymarch 大量独立草叶；又不是只靠几何技巧，最终画面稳定性很大程度依赖 Buffer B/C 的时间抗锯齿。

### 源码确认

Buffer A 的 `sdGrassBlade2d` 用两个圆形相减，再裁掉底部和侧边，得到一片弯曲草叶的 2D 轮廓。`sdGrassBlade` 把这个 2D 轮廓扩成有厚度的 3D thin blade。`map` 先用 `approxTerrainHeight` 得到近似地形高度，如果离地很远就直接返回 terrain guard；接近地表后再调用高迭代 `calcTerrainHeight`，然后把 xz 按 `repeatPeriod = 0.25` repeat。

为了避免 cell 边界漏掉草叶，源码检查当前 cell 周围 3x3 邻域。每个邻居用 `hash42(neighborId)` 做旋转、偏移和缩放随机化。主 raymarch 最多 512 步，并根据投影像素大小放宽远处命中条件。Buffer A alpha 写深度，前几个 texel 写当前/上一帧相机位置和目标点。

### TAA 链路

Buffer B 读取当前深度重建世界位置，再投影到上一帧相机得到历史 UV。历史颜色用 Catmull-Rom 9 tap 采样，然后转换到 YCoCg，在当前 3x3 邻域 min/max 盒内 clipping，再按 0.9 历史权重混合。Buffer C 复制 Buffer B 作为下一帧历史，Image pass 再做轻微锐化。

### 学习建议

这个案例要分两部分学：先学 Buffer A 的草叶 SDF 和 terrain guard，再学 Buffer B/C 的 TAA。只看 raymarch 会低估它的工程重点，因为密集草叶的远景闪烁主要靠重投影和 neighborhood clipping 控制。复用时应先抽出单片草叶 SDF 可视化，再逐步接入 repeat、地形和 TAA。

### 质量审计记录

审计结论：这是独立草叶 SDF 草场和 TAA 稳定化结合的高成本自然场景案例，源码没有明确统一许可证。它应放在 natural.terrain-landscape / vegetation raymarch TAA 节点，而不是普通草贴图。

教学拆解应分两半：Buffer A 用 `sdGrassBlade2d/sdGrassBlade` 构造单片草叶，地形 guard 先排除远离地面的 ray，接近地面后在 repeat cell 和 3x3 邻域中随机旋转/缩放草叶并 raymarch；Buffer B/C 读取深度与相机元数据做历史重投影、Catmull-Rom 采样、YCoCg neighborhood clipping 和 0.9 历史混合。密集草叶能稳定，TAA 和草叶 SDF 同样重要。

质量边界：512 步 raymarch 与多 pass 历史缓冲成本高，首帧/分辨率变化需要收敛；缺真实风场。手册中应配关闭 TAA、开启 TAA、锐化后三张对比。

### 原有教学拆解（归档）

#### Pass 与数据流

这是 Common + Buffer A/B/C + Image 的多 pass 草地 renderer。Buffer A 做主 raymarch：`sdGrassBlade2d()` 用圆形相减构造一片 2D 草叶轮廓，`sdGrassBlade()` 把它扩成带厚度的 3D blade。`map()` 先用低迭代 `approxTerrainHeight()` 作为 terrain guard 加速，再在接近地表时计算精确 terrain FBM，并把 xz 平面按 0.25 周期 repeat。每个 cell 通过 `hash42()` 随机旋转、偏移和缩放草叶，同时检查邻近 cell，避免边界漏检。

主循环最多 512 步 raymarch，命中后按 terrain normal、草色 FBM、AO、fresnel 和 fog 着色。Buffer A 的 alpha 存深度，前几个 texel 存当前/上一帧相机位置和目标点，供 TAA 重投影。

Buffer B 是 TAA pass：根据当前深度和相机矩阵把当前像素重建到世界位置，再投影到上一帧 UV，从 Buffer C 历史图中 Catmull-Rom 采样；随后把历史颜色转换到 YCoCg，并用当前 3x3 邻域 min/max 做 neighborhood clipping，最后按 0.9 history weight 混合。Buffer C 复制 Buffer B 作为下一帧历史。Image pass 对 TAA 结果做轻微 sharpen。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:buffer Buffer A<br>0:buffer Buffer C | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback/camera metadata | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer Buffer A<br>1:buffer Buffer C | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer Buffer B | 0:4sXGR8 |

数据流分两半。几何半边在 Buffer A：相机 jitter 后 raymarch 地形和独立草叶，写出颜色、深度和相机元数据。稳定半边在 Buffer B/C：Buffer B 用当前深度把命中点投回上一帧相机，从 Buffer C 取历史颜色并做 neighborhood clipping；Buffer C 复制 Buffer B 成为下一帧历史；Image 对 TAA 结果做轻微 sharpen。

#### 核心函数与带注释代码

单片草叶先从 2D 轮廓开始。`sdGrassBlade2d()` 用两个圆相减得到弯曲叶片，再用半平面裁掉底部和侧边；`sdGrassBlade()` 把这个 2D 轮廓沿 z 方向扩成有厚度的 thin blade。

```glsl
float sdGrassBlade2d(vec2 p)
{
    float dist = sdCircle(p - vec2(1.7, -1.3), 2.0);
    dist = opSubtraction(dist, sdCircle(p - vec2(1.7, -1.0), 1.8));
    dist = opSubtraction(dist, p.y + 1.0);     // 裁底部
    dist = opSubtraction(dist, -p.x + 1.7);    // 裁侧边
    return dist;
}

float sdGrassBlade(vec3 p, float thickness)
{
    p -= vec3(0, 1.0, 0);
    float dist2d = max(0.0, sdGrassBlade2d(p.xy));
    return sqrt(dist2d * dist2d + p.z * p.z) - thickness;
}
```

`map()` 先用 `approxTerrainHeight()` 给出低成本地形 guard。射线离地面很远时直接返回 guard 距离，不进入草叶 repeat；只有接近地表时才计算 10 octave 精确高度和 3x3 邻域草叶。这是密集 SDF 植被能跑起来的预算关键。

```glsl
float map(vec3 p, inout float terrainHeightAtP)
{
    float distToTerrain = 0.5 * (p.y - terrainHeightAtP);
    float guard = 1.1;
    if (distToTerrain > guard) {
        return distToTerrain - (guard - 1.0); // 远离地面：跳过草叶计算
    }

    terrainHeightAtP = calcTerrainHeight(p.xz);
    distToTerrain = 0.5 * (p.y - terrainHeightAtP);
    p.xz = opRepeat(p.xz, vec2(0.25), grassId);
}
```

repeat cell 必须查 3x3 邻域，否则最近草叶可能在格子边界外。每个邻域 cell 用 `hash42(neighborId)` 随机旋转、平移和缩放，避免草场呈现整齐网格。

```glsl
for (int dy = -1; dy <= 1; ++dy)
for (int dx = -1; dx <= 1; ++dx)
{
    vec3 neighborP = p - vec3(dx, 0, dy) * repeatPeriod;
    vec2 neighborId = grassId + vec2(dx, dy);
    neighborP.y -= terrainHeightAtP;

    vec4 rand = hash42(neighborId);
    neighborP.xz *= rotate2d(rand.z * 6.28);
    neighborP.xz += (rand.xy - 0.5) * repeatPeriod;
    dist = min(dist, sdGrassBlade(neighborP / sqrt(rand.w), 0.002));
}
dist = min(dist, distToTerrain);
```

Buffer A 的主循环最多 512 步，并随距离放宽命中阈值。这里 `dist < 0.25 * projectedPixelSize.x` 是和 TAA 配合的 LOD 选择：远处草叶不追求亚像素精确命中，而交给历史稳定和 sharpen 收尾。

```glsl
for (int i = 0; i < 512 && t < 500.0; ++i) {
    if (rd.y > 0.0) break;
    vec3 p = ro + t * rd;
    float terrainHeight = approxTerrainHeight(p.xz);
    float dist = map(p, terrainHeight);
    vec2 projectedPixelSize = pixelSize / filmDist * t;
    if (dist < 0.25 * projectedPixelSize.x) {
        hit = true;
        break;
    }
    t += dist;
}
fragColor = vec4(col, t);                 // alpha 保存深度供 TAA 重投影
```

Buffer B 不是简单混合历史颜色。它先用当前深度重建世界命中点，再投到上一帧相机；历史颜色用 Catmull-Rom 采样，随后转到 YCoCg 空间，用当前 3x3 邻域 min/max 把历史夹回合理范围，最后按 0.9 混合。

```glsl
vec3 currPos = currCamOrigin + currDepth * rd;
vec3 prevRd = normalize(currPos - prevCamOrigin);
vec2 prevUv = rd2uv(prevRd, prevCamOrigin, prevCamAt, filmDist, aspect);

vec3 hist = sampleHistCatmullRom(prevUv.xy, iResolution.xy).rgb;
hist = rgb2yCoCg(hist);
hist = clipToBox(hist, neighborMin, neighborMax);
hist = yCoCg2rgb(hist);

fragColor = vec4(mix(curr, hist, vec3(0.9)), 1.0);
```

Image pass 的 sharpen 是为了抵消 TAA 模糊。关闭 TAA 时它直接显示 Buffer A；开启时显示 Buffer B/C 稳定后的图，并用 3x3 反锐化核补回草叶边缘。

#### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。

学习要点：
- 这不是草贴图，而是在地形上 raymarch 大量独立 SDF 草叶；远景稳定性同样依赖 TAA。
- `sdGrassBlade2d/sdGrassBlade` 把一片 2D 弯曲草叶轮廓扩成有厚度的 3D thin blade，是植被几何的最小单元。
- `approxTerrainHeight` 先做地形 guard，只有接近地表时才计算精确 terrain 和邻近 cell 草叶，节省大量距离查询。
- repeat cell 需要检查 3x3 邻域，并用 `hash42` 随机旋转、偏移、缩放草叶，避免边界漏检和整齐重复。
- Buffer B/C 的历史重投影、Catmull-Rom 采样、YCoCg neighborhood clipping 和 0.9 history weight 是密集草叶抗闪烁的核心。

练习方向：
- 第一阶段单独调草叶 SDF。可视化 `sdGrassBlade2d`，调草叶宽度、弯曲、厚度和尖端，再扩成 3D thin blade，确认单片草距离场稳定。
- 第二阶段建立 repeat cell 草场。在平面上重复草叶，先只检查当前 cell，再加入 3x3 邻域，对比边界漏检、最近草叶跳变和重复格子感。
- 第三阶段加入随机参数。给每个 cell 随机旋转、偏移、缩放、高度和弯曲，输出 cell id 与随机参数，观察草场从网格变成自然分布。
- 第四阶段加入 FBM 地形与地形 guard。用 `approxTerrainHeight` 先排除远离地表的 ray，可视化哪些 ray 跳过草叶距离计算，理解密集植被预算控制。
- 第五阶段做距离和步数热图：近景草叶、远景草叶、地形、天空分别用不同颜色标出 raymarch 成本。草地是否可用不只看画面，还要看哪些区域在吃步数。
- 第六阶段拆 TAA 管线。导出关闭 TAA、开启 TAA、Image sharpen 后三张图，观察远处草叶闪烁、history ghosting 和锐化伪影。
- 第七阶段检查历史数据一致性。确认 Buffer A/B/C 的深度、上一帧相机矩阵、motion/reprojection 和 YCoCg neighborhood clip 一致；TAA 不是简单颜色混合。
- 第八阶段写边界说明：这是高成本独立 SDF 草叶 + TAA 稳定化案例，不是草贴图；缺真实风场、碰撞和植物生长系统，重点学习草叶几何和历史抗闪烁。

前端展示建议：提供 blade SDF single-view、cell-neighborhood overlay、terrain guard heatmap、step-count cost map、TAA on/off/sharpen comparison、history reprojection debug、license-unknown badge 和“独立 SDF 草叶 + TAA 稳定化非草贴图”提示。grass-blade SDF atlas 应显示 `sdGrassBlade2d`、圆形相减轮廓、底部裁切、3D 厚度扩展、单片草叶法线和尖端形状；repeat-cell debugger 应展示当前 cell、3x3 邻域、`hash42` 随机旋转/偏移/缩放、最近草叶距离和边界漏检对照。
