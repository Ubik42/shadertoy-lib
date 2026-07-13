# Elevated

```yaml
id: MdX3Rr
name: Elevated
author: iq
source_url: https://www.shadertoy.com/view/MdX3Rr
local_folder: assets/love-top-1000/000787-MdX3Rr-Elevated
render_sample: artifacts/render-samples/MdX3Rr-Elevated.png
deep_status: reviewed_visual_and_code_restricted_terrain_flythrough_motionblur_quality
```

## 简介

一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。

## 视觉理解

截图是高速飞越雪山/岩山。前景山坡因为运动和景深略糊，远处山脊清晰，天空有淡云。画面有强烈 demo flythrough 感，地形尺度比 Seascape/Rainforest 更宏大。

## 代码理解与教学拆解

### Pass 与数据流

Buffer A + Image。Buffer A 做主要地形渲染，Image pass 读取 buffer 并做模糊/重投影类后处理。地形是高度场：

- `terrainH` / `terrainM` / `terrainL` 是不同精度高度函数。
- `noised` 提供带解析导数的噪声。
- `raycast` / `render` 负责地形求交、软阴影、雾和户外光照。
- `camPath` / `moveCamera` 控制飞行路径。

| Pass | 源码 | 输入 | 输出 | 教学作用 |
|---|---|---|---|---|
| Buffer A | `buffer_a.glsl` | 噪声纹理 `iChannel0` | 主颜色 + 压缩速度/天空标记 | 渲染地形、天空、雾、材质，并把世界命中点回投成 motion vector。 |
| Image | `image.glsl` | Buffer A | 最终颜色 | 解码 `data.w` 里的速度，沿速度方向 32 次采样做线性 motion blur，再做暗角和调色。 |

阅读顺序应是 `moveCamera -> terrainL/M/H -> raycast/render -> velocity encode -> Image motion blur`。它不是单纯“噪声山体”，而是把高度函数预算、相机路径和后处理合成一条高速飞行管线。

### 核心函数与带注释代码

`terrainH/M/L` 是同一个高度生成器的三档预算。每一层噪声都返回值和解析导数，导数累积到 `d` 后用 `1.0+dot(d,d)` 压制过陡坡度：

```glsl
vec3 n = noised(p);     // x 是高度噪声，yz 是解析导数
d += n.yz;
a += b * n.x / (1.0 + dot(d,d));
b *= 0.5;
p = m2 * p * 2.0;
```

`terrainL` 只循环 3 次，给相机贴地用；`terrainM` 循环 9 次，给 raycast 和 soft shadow 用；`terrainH` 循环 16 次，给近处法线和细节用。把三档统一成 16 层会浪费大量求交预算；全部降到 3 层则飞行安全但山体近景会变钝。

`raycast()` 沿射线寻找 `pos.y - terrainM(pos.xz)` 的零点。这里的 `h` 是相对高度差，不是严格 SDF，所以步进系数只有 `0.4`，并用随距离放大的阈值 `0.0015*t` 作为命中条件：

```glsl
for(int i=0; i<300; i++)
{
    vec3 pos = ro + t*rd;
    float h = pos.y - terrainM(pos.xz);
    if(abs(h) < (0.0015*t) || t > tmax) break;
    t += 0.4 * h;
}
```

阈值随 `t` 增大能让远景更早停止，避免为几乎不可见的山脊细节付出同样成本。`calcNormal()` 则反过来使用 `terrainH`，并让差分半径跟距离成比例：

```glsl
vec2 eps = vec2(0.001*t, 0.0);
return normalize(vec3(
    terrainH(pos.xz-eps.xy) - terrainH(pos.xz+eps.xy),
    2.0*eps.x,
    terrainH(pos.xz-eps.yx) - terrainH(pos.xz+eps.yx)
));
```

这段说明地形细节不是“越近越多采样”这么简单，而是求交用中等精度稳定找到表面，着色再用高精度高度差分补局部法线。

相机路径也依赖高度预算。`moveCamera()` 先沿 `camPath(time)` 取一条平面路径，再用 `terrainL(ro.xz)+22*SC` 把相机抬到地表上方；目标点取未来 3 秒路径并略向下看：

```glsl
vec3 ro = camPath(time);
vec3 ta = camPath(time + 3.0);
ro.y = terrainL(ro.xz) + 22.0*SC;
ta.y = ro.y - 20.0*SC;
```

因此飞行镜头不是随便移动相机，而是用低预算地形做导航。改写时可以先冻结 `camPath`，只观察相机离地高度；若相机经常穿山，问题通常在路径高度或 `terrainL` 与 `terrainM` 的差异。

Buffer A 最后把当前世界命中点投影到上一帧相机，压缩成一个浮点写入 alpha；Image pass 解码后做 32 次线性采样：

```glsl
// Buffer A: 把上一帧屏幕位移压进 data.w
vel = floor(spos.x*1023.0) + floor(spos.y*1023.0)*1024.0;

// Image: 解码速度并沿方向模糊
vec2 dir = (-1.0 + 2.0*vec2(ss, st)) * 0.25;
for(int i=0; i<32; i++) col += texture(iChannel0, uv + dir*h).xyz;
```

`data.w < 0` 代表天空，不走模糊路径。这个设计把“高速穿越”的镜头感从相机运动延伸到后处理数据流，适合在教学中单独输出速度图和 blur 前后对比。

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。

学习要点：
- 高度场地形要按用途拆预算：低精度服务相机贴地和远景，中精度服务 raycast/阴影，高精度只在近处法线和材质细节上花成本。
- 带导数的噪声不仅提供高度，还能抑制过陡坡度，让山体从“普通 fBM 噪声”变成更像被侵蚀的自然地形。
- 地形命中、法线、软阴影、坡度/海拔材质、雾和天空必须一起调；单独做好高度函数并不能得到完整山谷飞行画面。
- 相机路径是构图系统的一部分，高速 fly-through 需要路径高度、朝向、视野和 motion blur 共同服务速度感。
- Buffer 输出速度并在 Image pass 做运动模糊，是把“场景渲染”和“镜头语言”连接起来的典型后处理管线。

练习方向：
- 第一阶段拆高度预算。写二维高度场 `h(xz)`，分别实现低/中/高三档 octave 数，标注每档服务相机贴地、raycast、阴影、法线或材质细节中的哪一环。
- 第二阶段比较 raycast 与法线。用中精度高度差做 raycast，再用高精度差分算法线，对比单一高度函数、三档高度函数在性能、穿透和近景细节上的差别。
- 第三阶段加入导数噪声控制。实现带导数噪声或斜率抑制，观察普通 fBM 山体、过陡噪声山体和更自然山脊之间的区别。
- 第四阶段做坡度/海拔材质。陡坡偏岩石，高处偏雪，低处偏暗土，并输出 slope、height、material id、noise mask 四张调试图。
- 第五阶段加入户外光照层。逐项开启太阳直射、软阴影、天空色、距离雾、云影和曝光，记录地形高度函数之外哪些层决定“山谷飞行”观感。
- 第六阶段设计飞行镜头。让相机路径高度离地面保持安全距离，调路径高度、朝向、FOV、速度、距离雾、云和 screen-space motion blur。
- 第七阶段单独输出 motion vector 和 Image pass blur 结果，对比无 blur、弱 blur、强 blur 的速度感和地形细节损失。高速飞行不是只靠相机移动，还靠后期组织。
- 第八阶段写受限参考边界。若做可复用版本，用原创高度函数和相机路径重建同类流程；此条只保留预算拆分、导数噪声和镜头组织思路。
- 增加 terrain L/M/H 预算面板。并排显示 `terrainL`、`terrainM`、`terrainH` 的高度、octave 数、用途、调用频率和视觉差异，把地形预算拆分变成可观察工程决策。
- 做导数噪声坡度实验。输出普通 fBM、高度导数、坡度抑制前后、山脊锐度和材质分区，解释自然山体不是简单叠噪声。
- 建飞行路径 storyboard。固定一组 `camPath` 时间点，显示相机位置、离地高度、朝向、FOV、速度向量和山谷构图，说明路径是画面设计的一部分。
- 做 motion blur 数据流。显示 Buffer A 输出色彩/速度编码、Image pass 解码速度、采样方向和 32 次模糊结果，讲清楚镜头语言如何进入后处理。
- 前端展示建议：提供高度预算、raycast/normal compare、slope material、camera path、motion vector、blur compare 和 restricted-reference 提示。

## 其他信息

### 可复用技巧

- 地形 shader 应区分低/中/高精度高度函数，兼顾速度和细节。
- 相机路径是效果的一部分，不是附属功能。
- 雾和远景云能隐藏高度场远处细节不足。

### 局限

- 用途限制严格；本地理解可以，后续训练/公开使用要过滤。
- 固定飞行路径调校充分，自由相机下不一定稳定。

### 二次复查记录

`Elevated` 是高度场飞行场景的经典结构样本。它的核心不是“噪声山脉”四个字，而是同一个地形函数按用途拆成三种精度：`terrainL` 只用 3 层噪声给相机贴地飞行找高度，`terrainM` 用 9 层噪声给 raycast 和 soft shadow 做快速求交，`terrainH` 用 16 层噪声给近处法线和细节。这个分层是实时地形 shader 的关键工程取舍。

高度构造里还有一个细节：每层噪声的导数会累加到 `d`，高度贡献除以 `1+dot(d,d)`。这会压制过陡的局部坡度，让山体更像被侵蚀过的自然地形，而不是普通 fbm 叠出来的毛刺。`raycast` 用 `pos.y-terrainM(pos.xz)` 的高度差推进，`calcNormal` 再用高精度高度函数做距离相关的差分法线，求交和着色预算被分开管理。

画面可信度来自户外光照和相机系统。山体材质按法线坡度、海拔、噪声混合岩石和雪；光照包含太阳直射、soft shadow、天空环境、背光、半角高光、Fresnel 反射和距离雾。`moveCamera` 用 `camPath` 生成高速飞行路径，并把相机高度贴到低精度地形上方；这条路径本身就是构图的一部分。

Buffer A 还输出压缩后的速度向量，Image pass 解码 `data.w` 后沿屏幕速度方向采样 32 次做线性 motion blur，再加暗角和对比度。迁移时应学它的整体预算分配：低精度控制相机与远处，高精度只服务近处法线，雾隐藏远处误差，速度模糊强化飞行感。自由探索型地形则需要重新设计相机碰撞、LOD 和边界处理。

### 质量审计记录

这篇应作为“自然地形/高度场 marching”的核心样本，而不是普通噪声山体截图。它的学习价值在于实时地形工程预算：同一高度场按用途拆成 `terrainL`、`terrainM`、`terrainH` 三档精度，分别服务相机贴地、求交/阴影和近处法线细节。

教学时要把它和单纯 fbm 地形区分开。`noised` 返回高度和解析导数，地形累加时用 `1.0 + dot(d,d)` 抑制过陡坡度；`raycast` 用中精度高度差推进，`calcNormal` 用高精度差分，材质再按坡度、海拔和噪声混合岩石/雪。Buffer A 还把重投影速度压进 `data.w`，Image pass 根据速度做 motion blur，这让“高速飞越山谷”的镜头感成为管线的一部分。

授权是 iq 严格用途声明，包含禁止训练 AI 模型和复用分发。知识库可以保留教学拆解、链接和截图，但不应把源码作为模板传播。学习书中它应排在基础 noise/fbm 和简单高度场之后，作为“地形、相机路径、户外光照、雾和后处理协同”的综合案例。
