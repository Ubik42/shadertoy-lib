# Terrian

```yaml
id: Xd3fR7
name: Terrian
author: EvilRyu
source_url: https://www.shadertoy.com/view/Xd3fR7
local_folder: assets/love-top-1000/000120-Xd3fR7-Terrian
thumbnail: assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_terrian_feedback_cc_by_nc_sa
```

## 简介

Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。

## 视觉理解

这是一个雪山峡谷与水面的自然景观 shader。缩略图呈现远山、峡谷、水面反射和偏冷的天空光，整体更接近“程序地形风景”而不是单纯海面或云层。画面看起来稳定，重点在地形高度、材质分层、水面交界和远景雾化。

它适合归入“山地地形”“程序水面”“自然场景合成”“iq/Shane 风格景观”参考组。对人类学习来说，它是一个比较完整的中型自然场景：从高度场、求交、法线、水面、阴影、天空到 vignette 都有覆盖。

原始标签：fbm, cloud, water, terrian。

## 代码理解与教学拆解

### Pass 与数据流

核心渲染在 Buffer A，Image pass 只采样 Buffer A 并做轻量 vignette。源码注释标注为 CC BY-NC-SA 3.0，并提到受 iq 的 Rainforest 和 Shane 的 Dry Rocky Gorge 启发。

地形部分由 `noise()`、`cloud()`、`terrian()` 和 `terrian_normal()` 组成，`march_terrian()` 使用 Nimitz 风格的 log-bisection tracing 来找高度场交点，比简单固定步长更稳定。材质上通过高度、坡度和纹理采样混合植被、岩石和雪，`bump_mapping()`/`texcube()` 提供局部细节。

水面由 `water()`、`water_normal()` 和 `intersect_water()` 处理。命中水面后，代码会计算反射、折射、泡沫或水体颜色，并和地形、天空混合。`terrian_shadow()` 提供地形遮挡，天空和雾化部分继承了 iq Rainforest 一类的远景处理思路。

Buffer A 里还保留了可选 AA/上一帧摄像机缓存逻辑，但当前宏配置下主要表现为单帧渲染。Image pass 不改变空间结构，只负责最终屏幕调色。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | 1: texture `3871...90f0.jpg`<br>0: self buffer `4dXGR8` | 0: `4dXGR8` |

数据流可以按“天空底色 -> 水面交点 -> 地形交点 -> 谁在前面 -> 对应材质渲染 -> 雾和 tone map”来读。`scene()` 先算 `render_sky()`，再分别得到 `t0=intersect_water(ro,rd)` 和 `t1=march_terrian(ro,rd,50.,2000.)`；如果地形更近就渲染地形，否则渲染水面，并把后方地形颜色传给水体折射。Image pass 没有新的几何逻辑，只负责从 Buffer A 取色和加暗角。

### 核心函数与带注释代码

`terrian(p)` 是单值高度场：任意 `xz` 只有一个高度。它用 9 层 value noise fBM 累积，再用 `smoothstep(-0.5,0.7,a)` 压出更明确的山体范围，最后放大到 300 的高度尺度。

```glsl
float terrian(vec2 p)
{
    p *= 0.0045;
    float a = 0.0;
    float b = 0.5;
    for(int i=0; i<9; i++)
    {
        a += b * noise(p);
        b *= 0.5;
        p = 2.0 * m2 * p;
    }
    a = smoothstep(-0.5, 0.7, a);
    return a * 300.;
}
```

这里的 `smoothstep` 是地貌 shaping，不是抗锯齿。它把噪声的低值区域压平，把中高值推成山体。若去掉这一步，场景会更像普通 fBM 起伏；若提高上界，山体会更稀疏，水面和峡谷空隙更明显。

`march_terrian()` 是本例最重要的 height-field 求交。它不是 SDF sphere tracing，而是在找 `p.y - terrian(p.xz) == 0` 的交点：远离地表时按高度差推进，靠近地表时用 `log(abs(d)+1.1)` 缩小步长；一旦符号翻转，说明射线跨过了地表，再做 6 次二分。

```glsl
float d = p.y - terrian(p.xz);
float sgn = sign(d);
...
if(sign(d) != sgn) {
    bisect = true;  // 已跨过高度面，进入二分修正
    break;
}
if(d > 1.) t += d * 0.4;
else       t += log(abs(d) + 1.1);
```

这个结构的教学价值在于“高度差不是安全距离”。在低角度视线下，大步前进可能穿过山脊，所以它需要符号检测和二分。把它和 `Sphere FBM Terrain` 的 `t += h.x*1.5` 对照，读者能看清 height-field tracing 与真正 SDF raymarch 的前提不同。

水面与地形分开求交，避免把湖面硬塞进高度函数：

```glsl
float t0 = intersect_water(ro, rd);              // 固定水位附近的平面交点
float t1 = march_terrian(ro, rd, 50., 2000.);    // 山体高度场交点
if(t1 < t0) col = render_terrian(ro, rd, t1, fragCoord);
else        col = render_water(ro, rd, t0, t1, fragCoord, col);
```

`render_water()` 内部会用 `water_normal()` 扰动法线，计算反射 `reflect(rd,n)`、折射 `refract(rd,n,1./1.33)`、Fresnel、高光，并沿反射方向再次调用 `march_terrian()` 找山体倒影。`t1-t` 越小，说明水面下方地形越近，折射色越强。这个排序是“湖面可信”的关键。

地形材质不是单纯按高度涂色。`terrian_material()` 把三平面纹理、法线朝上程度和高度区间混合成岩石/植被；`bump_mapping()` 再用纹理亮度差分扰动法线；`terrian_shadow()` 沿太阳方向再次采高度差做遮挡。改写时应先输出 height、normal、shadow、material 四张调试图，再组合最终颜色。

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、水体与海面、反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。

学习要点：
- 它是 height-field terrain，不是 3D SDF 地形；射线交点来自高度函数与视线高度的交叉，读法要和 sphere tracing 区分开。
- `march_terrian()` 用 log-bisection 改善高度场交点稳定性，适合学习“先粗步进，再二分修正”的地形追踪套路。
- 地形材质由高度、坡度、法线、纹理、雪线和 bump 共同决定，单靠高度分层会显得像彩色等高线。
- 水面独立求交后再与地形/天空合成，反射、折射、Beer/Fresnel 和高光都能在水体模块里清楚调试。
- Buffer A 负责主渲染，Image pass 只做最终采样和暗角，说明中型自然场景也可以保持很简单的 pass 边界。

练习方向：
- 第一阶段写最小高度场 marcher。用正弦/噪声高度生成山体，沿 ray 粗步进寻找 `pos.y - height(pos.xz)` 的符号跨越，输出命中距离、步数和失败区域。
- 第二阶段加入 log-bisection。跨越后做 5 到 6 次二分修正，对比修正前后的山脊抖动、远景稳定性和 grazing angle 命中；强调这和 SDF sphere tracing 的步长逻辑不同。
- 第三阶段拆地形材质视图。分别输出高度、坡度、雪线、法线、纹理/bump、material id 和最终材质，逐步组合岩石、植被和雪，避免只按高度做彩色等高线。
- 第四阶段处理雪线和坡面。把雪只放在高海拔且低坡度区域，把岩石放在陡坡，把植被放在低海拔缓坡，截图说明自然材质分层需要多条件混合。
- 第五阶段做水面与地形排序。实现水面和地形的命中比较，单独输出水面距离、地形距离和最终选择，确认低角度湖面能遮住后方地形。
- 第六阶段拆水体材质。分别开关天空反射、地形折射、Fresnel、Beer 色吸收、高光和水面法线，观察每层对可信度、透明边缘和反射破碎的贡献。
- 第七阶段加入场景环境。补地形阴影、天空雾化、远景压暗和 Image vignette，比较 Buffer A 主渲染与最终输出的关系，记录哪些效果属于 scene shading，哪些只是后期。
- 第八阶段写取舍总结。与 3D SDF 山体对照 height-field 在远景稳定性、洞穴/悬崖表达、性能和材质分层上的取舍；保留 CC BY-NC-SA 许可和 `Terrian` 原拼写说明。

## 其他信息

### 可复用技巧

- 高度场地形可用 log-bisection tracing 提高交点稳定性。
- 地形材质不要只看高度，也要结合坡度、法线、纹理和雪线。
- 水面单独求交后再与地形/天空合成，结构比把水写进同一个高度场清楚。
- 远景雾、天空光和 vignette 能显著提高程序地形的空间感。
- 自反馈 buffer 可以为 AA 或摄像机历史状态预留位置，即使当前版本未完全启用。

### 局限

- 复用受 CC BY-NC-SA 3.0 约束，商业或闭源场景需要谨慎。
- `Terrian` 标题拼写保留原作，不代表通用术语。
- 场景是固定自然镜头，不是可自由编辑的大型地形系统。
- 代码综合了多个经典景观 shader 思路，作为学习样本很好，直接复制需保留来源和许可判断。

### 二次复查记录

Terrian 应放在“height-field 自然景观 + 水面合成”的学习分支，并可作为 `Sphere FBM Terrain` 的对照。它不是三维 SDF 体积地形，而是经典高度场：`terrian(vec2 p)` 用多 octave noise 生成高度，`march_terrian` 沿射线寻找 `p.y - terrian(p.xz)` 的零点。它能表现山谷、雪线和水面，但不表达真正悬垂洞穴。

`march_terrian` 的 log-bisection tracing 是重点。远离地表时根据高度差加速推进，靠近或跨过地表符号变化时进入 6 次二分，得到稳定交点。相比固定步进，它更适合大尺度山地；相比 SDF sphere tracing，它依赖“高度场只有一个高度”的前提。

水面是单独求交的平面/波面系统：`intersect_water` 先求水面距离，`water` 用噪声生成波形，`water_normal` 给反射/折射法线。主渲染先得到水面 `t0` 和地形 `t1`，如果水在地形前就调用 `render_water`；水中再追一次反射方向地形，并把地形折射色、天空反射、Fresnel 和高光混合。这种结构比把水写进地形高度函数更清晰。

材质层次来自高度、坡度、纹理和雪/植被概率：`terrian_material` 用 triplanar `texcube` 和法线高度混合植被与岩石，`bump_mapping` 增加局部粗糙，`terrian_shadow` 提供太阳遮挡，`render_sky` 与雾化补远景空间。教学上它适合做“中型自然场景的完整流水线”：高度场 -> 交点 -> 法线/材质 -> 水面 -> 天空雾 -> vignette。

### 质量审计记录

- 分类确认：应放在自然地形/中型 height-field 景观章节，同时挂接水面合成。它不是通用地形编辑系统，也不是纯水体 shader。
- 技术可信度：现有分析准确覆盖 log-bisection heightfield tracing、雪线/岩石/植被材质、水面反射折射、地形阴影、天空雾和自反馈 buffer 位置。需保留 CC BY-NC-SA 3.0 许可提示。
- 学习价值：适合作为自然场景中级样本。读者能学习从地形高度到水面、材质层、天空雾化的完整但仍可拆解的 pipeline。
- 对照关系：可与 desert、Foggy Mountains、Seascape、Dry Rocky Gorge 和 Sphere FBM Terrain 对照；本例负责 height-field 景观与水面交界。
