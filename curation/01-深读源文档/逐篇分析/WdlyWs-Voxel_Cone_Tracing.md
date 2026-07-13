# Voxel Cone Tracing

```yaml
id: WdlyWs
name: Voxel Cone Tracing
author: Mathis
source_url: https://www.shadertoy.com/view/WdlyWs
local_folder: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing
thumbnail: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_cone_tracing
```

## 简介

一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。

## 视觉理解

画面是一个小型体素化室内场景：棋盘式发光墙、墙体和地面球体在房间角落里产生柔和的间接照明、阴影和镜面反射。缩略图能看到典型 voxel cone tracing 的效果：亮色墙面把绿色光泄到附近表面，球体和地面保留高光。

原始标签包括：global, illumination, light, voxel, cone, tracing。它适合作为“在 Shadertoy 里用 cubemap 伪装 3D voxel volume”的工程参考。

## 代码理解与教学拆解

### Pass 与数据流

这是 Common + Buffer A + Cube A + Image 的多 pass shader。Common 定义 SDF 场景、材质编号和相机辅助函数；场景里有地面、墙、棋盘发光面、旋转发光盒、重复球体和 glossy plane。`TraceRay()` 仍然用 SDF raymarch 找第一交点。

Buffer A 不是画面缓存，而是状态缓存：前几个像素存鼠标、视角向量、玩家位置和太阳方向。它读取 keyboard 纹理，`WASD` 移动，Shift 加速，`,` / `.` 调整太阳角度，鼠标拖动改视角。

Cube A 把 SDF 场景写成 64x40x64 体素和一组 mipmap。`mainCubemap()` 只在 cubemap 的正 z 面中打包数据：低区域是 LOD0，高区域是逐级 mip。Image pass 通过 `SampleMip0..5()` / `VoxelFetch()` 读取这个体素 mipmap，并用 `Cone()`、`Cone60()` 沿若干方向做 cone tracing，近似反射、漫反射间接光和天空补光。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap Cube A/previz cubemap<br>0:buffer Buffer A<br>2:texture noise/blue-noise texture | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard `/presets/tex00.jpg`<br>0:buffer self-feedback | 0:4dXGR8 |
| Cube A | cubemap | `cubemap.glsl` | 3:cubemap self-feedback/previz cubemap<br>0:buffer Buffer A | 0:4dX3Rr |

本例在“预计算体数据”路线里是高阶节点：`Geometric Cellular Surfaces` 和 `Asteroid Debris` 把体数据作为几何场读取，`Voxel Cone Tracing` 则把体素 mip 当作光照缓存。读者要先区分两条路径：屏幕可见性仍来自 Common 的 SDF `TraceRay()`，体素 cubemap 只服务 emissive cache、粗糙反射和漫反射 cone 查询。

### 核心函数与带注释代码

Buffer A 是状态页，不是画面。前六个像素分别保存鼠标、视角角、视角向量、玩家位置、太阳角和太阳方向；Image 与 Cube A 都通过这个 buffer 共享相机和光照状态。

```glsl
if (iFrame == 0) {
  if (fragCoord.x < 1.0) Color = vec4(0.0, 0.0, 0.0, 0.0);          // Mouse
  else if (fragCoord.x < 2.0) Color = vec4(-0.5, -1.5, -0.5, -1.5); // Eye angles
  else if (fragCoord.x < 3.0) Color = vec4(0.0, 0.0, 0.0, 1.0);     // Eye vector
  else if (fragCoord.x < 4.0) Color = vec4(7.9, 4.0, 3.9, 1.0);     // Player pos
  else if (fragCoord.x < 5.0) Color = vec4(0.7, 0.0, 0.0, 1.0);     // Sun angles
  else if (fragCoord.x < 6.0) Color = vec4(0.0, 0.0, 0.0, 1.0);     // Sun vector
}
```

状态更新读取 keyboard 纹理。WASD 改玩家位置，Shift 改速度，逗号/句号调太阳角；这解释了为什么本例的本地预览不只是静态 Image pass。

```glsl
float Speed = iTimeDelta;
if (texelFetch(iChannel1, ivec2(32, 0), 0).x > 0.0) Speed = 8.0 * iTimeDelta;

vec3 Eye = texture(iChannel0, vec2(2.5, 0.5) * IRES).xyz;
if (texelFetch(iChannel1, ivec2(87, 0), 0).x > 0.0) Color.xyz += Eye * Speed; // W
if (texelFetch(iChannel1, ivec2(83, 0), 0).x > 0.0) Color.xyz -= Eye * Speed; // S

vec3 Tan = normalize(cross(vec3(Eye.x, 0.0, Eye.z), vec3(0.0, 1.0, 0.0)));
if (texelFetch(iChannel1, ivec2(65, 0), 0).x > 0.0) Color.xyz -= Tan * Speed; // A
if (texelFetch(iChannel1, ivec2(68, 0), 0).x > 0.0) Color.xyz += Tan * Speed; // D
```

Common 的 `DF` / `HIT` 结构把距离、颜色和材质语义放在一起。`Mat==2` 是 emissive，`Mat<1` 是 glossy/specular，其他材质走 diffuse cone；这个材质值后面会直接决定 Image pass 查询哪类 GI。

```glsl
struct DF { float D; vec3 C; float Mat; }; // Mat 0-1 Mirror-Diffuse, 2=Emissive
struct HIT { float D; vec3 P; vec3 N; vec3 C; float Mat; };

DF SDF(vec3 p, float Time) {
  DF df = DF(p.y - 0.25, vec3(1.0), 1.0);

  vec3 ep = p;
  ep.yz = Rotate(ep.yz, Time * 0.78 * 0.0 + 0.78);
  MIN(df, DF(Box(p, vec3(0.125, 5.0, 8.0)),
             vec3(1.0 + mod(floor(ep.y) + floor(ep.z), 2.0) * 2.0) * vec3(0.4, 1.0, 0.4) * 1.5,
             mod(floor(ep.y) + floor(ep.z), 2.0) + 1.0));

  MIN(df, DF(Box(p - vec3(0.0, 0.0, 7.75), vec3(8.0, 5.0, 0.25)), vec3(1.0), 1.0));
  return df;
}
```

`TraceRay()` 是屏幕首交路径。它先把射线限制在房间盒中，再做最多 128 步 SDF marching，命中后返回真实表面位置、法线、颜色和材质。体素 mip 没有参与这个首交过程。

```glsl
bool TraceRay(vec3 pos, vec3 dir, out HIT R, float Time) {
  DF t;
  float dist = 0.0;
  R.P = pos;

  float FAR = boxfar(pos, 1.0 / dir, vec3(0.0), vec3(8.0));

  for (int i = 0; i < 128; i++) {
    if (dist > FAR) break;
    R.P = pos + dir * dist;
    t = SDF(R.P, Time);

    if (t.D < eps.x) {
      R.D = dist;
      R.N = Gradient(R.P, Time);
      R.C = t.C;
      R.Mat = t.Mat;
      return true;
    }

    dist += t.D;
  }

  return false;
}
```

Cube A 的 LOD0 区域把 SDF 场景体素化到 positive z face。`UV.y < 320` 表示 LOD0：每个 texel 解成一个 64x40x64 空间位置，采样 SDF，若距离小于半体素则写入占用权重；emissive 材质写颜色，非发光材质主要贡献 alpha/遮挡。

```glsl
if (rayDir.z > 0.0 && UV.y < 320.0) {
  vec2 fragFloor = floor(UV);
  vec3 Pos = vec3(mod(fragFloor.x, 64.0),
                  floor(fragFloor.y * I64) + floor(fragFloor.x * I64) * 5.0,
                  mod(fragFloor.y, 64.0)) + 0.5;

  DF Sample = SDF(Pos * (I64 * 8.0), iTime);
  if (Sample.D < I16) {
    float Weight = min(0.9999, (1.0 - Sample.D / I16));
    if (Sample.Mat > 1.5) {
      Output.xyz = Sample.C; // emissive cache
    }
    Output = vec4(Output.xyz * Weight, Weight);
  }
}
```

同一个 Cube A face 的 `UV.y=320..384` 区域存 mip。Mip1 直接平均 LOD0 的相邻切片，后续 mip 用 self-feedback 从上一帧 cubemap 逐级平均；这就是用 cubemap pass 模拟 3D texture + mip chain 的关键。

```glsl
if (UV.y > 320.0 && UV.y < 384.0) {
  vec2 fragFloor = floor(vec2(UV.x, UV.y - 320.0));

  if (fragFloor.y < 32.0) {
    float lody = floor(fragFloor.x * I32) * 2.0;
    vec2 Offset1 = vec2(floor(lody * 0.2) * 64.0, mod(lody, 5.0) * 64.0);
    vec2 Offset2 = vec2(floor((lody + 1.0) * 0.2) * 64.0, mod(lody + 1.0, 5.0) * 64.0);
    vec2 fuv = mod(fragFloor, 32.0);
    Output = (texture(iChannel3, vec3((fuv * 2.0 + 1.0 + Offset1) * I512 - 1.0, 1.0)) +
              texture(iChannel3, vec3((fuv * 2.0 + 1.0 + Offset2) * I512 - 1.0, 1.0))) * 0.5;
  }
}
```

Image pass 的 `SampleMip0..5()` 和 `VoxelFetch()` 把 3D 体素坐标映回 cubemap face。`VoxelFetch()` 在相邻 mip 间线性混合，让 cone 半径产生连续 LOD，而不是突然跳层。

```glsl
vec4 VoxelFetch(vec3 p, float Lod) {
  if (Lod < 1.0) return mix(VoxelFetch60(p, 0.0), VoxelFetch60(p, 1.0), Lod);
  else if (Lod < 2.0) return mix(VoxelFetch60(p, 1.0), VoxelFetch60(p, 2.0), Lod - 1.0);
  else if (Lod < 3.0) return mix(VoxelFetch60(p, 2.0), VoxelFetch60(p, 3.0), Lod - 2.0);
  else if (Lod < 4.0) return mix(VoxelFetch60(p, 3.0), VoxelFetch60(p, 4.0), Lod - 3.0);
  else if (Lod < 5.0) return mix(VoxelFetch60(p, 4.0), VoxelFetch60(p, 5.0), Lod - 4.0);
  else return VoxelFetch60(p, 5.0);
}
```

`Cone()` 是粗糙反射查询。`sD=max(1,t*CR)` 是当前采样 footprint，`Lod=log2(sD)` 把 footprint 转成 mip 层级；越远或 cone 半径越大，采样越粗。

```glsl
vec4 Cone(vec3 p, vec3 d, float CR, float Start) {
  vec4 Light = vec4(0.0);
  float t = Start;

  for (int i = 0; i < 58; i++) {
    vec3 sp = p + d * t;
    float sD = max(1.0, t * CR);
    float Lod = log2(sD);
    vec4 sC = VoxelFetch(sp, Lod);
    Light += sC * (1.0 - Light.w);
    t += sD;
  }

  return Light;
}
```

最终材质分支把 SDF 首交结果和体素 GI 接起来：发光材质直接显示颜色，镜面/粗糙材质沿反射方向做 `Cone()`，普通漫反射材质用多个 `Cone60()` 方向近似半球采样。

```glsl
if (TraceRay(Pos, Dir, Pixel, iTime)) {
  if (Pixel.Mat == 2.0) {
    Color = Pixel.C;
  } else if (Pixel.Mat < 1.0) {
    Color = Cone(Pixel.P * 8.0 + Pixel.N, reflect(Dir, Pixel.N), Pixel.Mat,
                 texture(iChannel2, uv).x).xyz * Pixel.C;
  } else {
    vec3 HP = Pixel.P * 8.0 + Pixel.N * 0.5;
    mat3 MM = TBN(Pixel.N);
    Color += (Cone60(HP, Pixel.N).xyz
            + Cone60(HP, vec3(0.707, 0.0, 0.707) * MM).xyz * 0.7
            + Cone60(HP, vec3(-0.707, 0.0, 0.707) * MM).xyz * 0.7) * 0.2;
    Color *= Pixel.C;
  }
}
```

### 教学拆解与改写

- 做一次本地实时预览验证，确认 cubemap self-feedback 和 mip 区域是否按 Shadertoy 语义更新。
- 把 cubemap face 的 voxel/mipmap 布局画成示意图，便于 AI 检索时解释。
- 与 GI、voxelization、cone tracing、SDF scene storage 条目建立交叉引用。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。

学习要点：
- 主可见性仍由 Common 的 SDF 场景和 Image pass 的 `TraceRay()` 求第一交点；体素体主要服务 GI、粗糙反射和漫反射，不是替代首交渲染。
- Buffer A 前几个像素存鼠标、视角、玩家位置和太阳方向，让 Cube A 与 Image pass 共享交互状态。
- Cube A 把 64x40x64 场景切片打包进 cubemap positive z face，并用 self-feedback 生成 LOD/mip 区域。
- `VoxelFetch/SampleMip` 把 3D 体素坐标映射回 cubemap UV，`Cone` 根据 cone 半径和距离选择 LOD。
- `Mat == 2` 走 emissive，`Mat < 1` 走 glossy/specular cone，其它材质走 diffuse cone 组；材质 ID 决定 GI 查询路径。

练习方向：
- 先只渲染 SDF 首交颜色、法线和材质 id，不采样体素 mip，确认可见性路径独立成立，避免把 GI 问题误判为 raymarch 求交问题。
- 显示 Cube A positive z face 的 LOD0 和 mip 区域，画出 64x40x64 体素切片、mip packing 和 temporal self-feedback 的层级布局。
- 在 Image pass 中单独输出 `VoxelFetch` 的 emissive cache、diffuse cache 和空体素 mask，看发光墙、房间边界和物体如何进入体素体。
- 改变 cone 半径 `CR`、采样步长和 `log2(sD)` LOD 选择，观察反射/漫反射如何随距离变粗，以及漏光、模糊和锯齿如何变化。
- 分别关闭 emissive、glossy cone、diffuse cone 和反射方向二次查询，对比三类间接光对最终房间读感、发光墙扩散和粗糙镜面贡献。
- 做体素分辨率假想测试。把采样坐标量化到更粗/更细层级，观察墙角漏光、发光面扩散和细物体丢失。这个练习说明 voxel GI 的主要限制来自离散体素和 mip 查询。
- 做动态状态测试。移动相机、改变太阳方向或发光材质，观察 Cube A self-feedback 需要多少帧稳定。Shadertoy 里的 mip/反馈语义会影响截图时机，不能只看第一帧。
- 迁移到真实引擎时把 cubemap packing 改写成 3D texture + mip chain，保留“精确首交 + 体素 mip 查询间接光”的架构，并单独验证初始化/反馈语义。教学中应配一张 cubemap/mip 布局图。

## 其他信息

### 可复用技巧

- 用 cubemap 的 2D face 打包 3D 体素切片，可以绕开普通 2D buffer 不方便表达体数据的问题。
- 先 SDF raymarch 命中表面，再按材质分支选择 emissive、glossy reflection 或 diffuse cone tracing。
- 把相机/太阳状态写进 Buffer A 前几个像素，能让复杂 pass 共享交互状态。
- 多级 `VoxelFetch()` 让远距离 cone 采样天然变粗，减少锯齿和采样成本。

### 局限

- 本地预览能力标记为 `visual-only`，因为该 shader 依赖 cubemap feedback、键盘交互和部分 previz cubemap 资源；实际质量需要专门抽检。
- 体素分辨率固定为 64x40x64，细节和漏光都受这个离散化限制。
- 代码和 pass 组织偏实验性，扩展场景时要同步维护 SDF、voxel packing、mip layout 和 cone sampling。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“用 SDF 场景生成体素 mip，再用 cone tracing 查询间接光”的核心样本。它不是把主可见性也完全体素化；主射线仍由 `TraceRay()` 对 SDF 场景求第一交点，体素体主要服务于全局光照、反射和粗糙漫反射。

教学拆解建议按两条路径讲：

- 可见性路径：Common 的 `SDF()` 定义房间、发光墙、旋转发光体、球和 glossy plane；Image pass 的 `TraceRay(Pos, Dir, Pixel, iTime)` 仍用 sphere tracing 找到屏幕像素的真实表面、法线、颜色和材质。
- 体素化路径：Cube A 只使用 cubemap 的 positive z face，把 64x40x64 左右的场景切片打包到 1024x1024 面上。`UV.y < 320` 是 LOD0，`UV.y > 320 && UV.y < 384` 是更高 mip 区域。
- mip 生成路径：Mip1 直接从上一帧 cubemap 的 LOD0 采样平均；后续 mip 使用 temporal self-feedback 逐级平均。这个做法用 cubemap pass 模拟 3D texture + mip chain。
- 光照查询路径：Image pass 的 `SampleMip0..5()` 和 `VoxelFetch()` 负责把 3D 体素坐标转回 cubemap UV，并在不同 LOD 之间插值；`Cone()` 根据 cone 半径决定 LOD，粗糙反射会越走越宽；`Cone60()` 则用少量固定级别采样近似漫反射半球。

源码复核补充：

- Buffer A 前六个像素分别存鼠标、视角角度、视角向量、玩家位置、太阳角和太阳方向；WASD 移动，Shift 加速，`,` / `.` 调太阳角度。
- `DF.Mat` 同时承担材质粗糙/镜面语义：`Mat == 2` 是 emissive，`Mat < 1` 进入 specular cone，其他进入 diffuse cone 组。
- `Cone()` 中 `sD=max(1.,t*CR)` 和 `Lod=log2(sD)` 是 cone tracing 的关键：越远采样 footprint 越大，自动转向更粗 mip。
- `VoxelFetch60()` 在边界处乘以 `Box()` 衰减，避免体素体边缘 clamp 后出现硬伪影。

学习定位：

- 适合放在“体素 GI / cone tracing / SDF 到 volume 缓存”章节，和普通 voxel DDA 几何渲染分开。
- 对 AI 检索很有价值的关键词是：voxel cone tracing、SDF voxelization、cubemap volume storage、temporal mipmap、roughness cone radius、diffuse cone sampling、emissive voxel cache。
- 迁移到真实引擎时应把 cubemap packing 改成 3D texture / voxel mip chain；保留“主射线精确求交 + 体素 mip 查询间接光”的架构。

### 质量审计记录

审计结论：这是 SDF 场景体素化后用于 voxel cone tracing GI 的工程案例，应放在 geometry.voxel-grid / voxel GI and cone tracing 节点。它不是把主可见性也体素化；屏幕首交仍由 SDF `TraceRay()` 精确求得，体素 mip 主要服务间接光、粗糙反射和漫反射采样。

教学拆解应分成四条路径：Buffer A 保存鼠标、视角、玩家位置和太阳方向等交互状态；Common 定义 SDF 房间、发光面、球体和材质；Cube A 把场景切成 64x40x64 体素并打包到 cubemap positive z face，同时用 self-feedback 生成 mip 区域；Image pass 首先 SDF raymarch 命中表面，再通过 `VoxelFetch/SampleMip` 和 `Cone/Cone60` 按 cone 半径选择 LOD，估计 emissive voxel cache 带来的反射和漫反射间接光。

质量边界：本地运行依赖 cubemap feedback、键盘交互和 mip 布局兼容；体素分辨率固定会带来漏光和细节限制。手册中应配 cubemap face/mip 布局图，并说明真实引擎里应迁移为 3D texture 或 voxel mip chain。
