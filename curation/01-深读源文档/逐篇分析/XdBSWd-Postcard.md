# Postcard

```yaml
id: XdBSWd
name: Postcard
author: nimitz
source_url: https://www.shadertoy.com/view/XdBSWd
local_folder: assets/love-top-1000/000152-XdBSWd-Postcard
render_sample: artifacts/render-samples/XdBSWd-Postcard.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个动态云层明信片风景。它把 2D 云平面、噪声水面反射和 raymarched 山脉组合起来，用太阳散射与雾化调色生成日落湖景。

## 视觉理解

截图是日落湖景明信片：左侧低太阳照亮云层，远处山脉剪影，水面反射橙粉色天空，边缘有暗角。

## 代码理解与教学拆解

### Pass 与数据流

单 Image pass，依赖一张噪声纹理。代码实现了 IQ dynamic clouds 的 2D 云层思路，并加上 raymarched mountains 与 normal mapped water。`terrain` 用多层噪声和 sin 生成山脉高度，`tmarch` 从远处开始 march 高度场，同时记录最小高度误差用于 cheap AA。

`clouds(ro, rd, wtr)` 是天空主体。它先根据太阳方向做基础天空色和 sun glare，再与云层平面 y=90 相交。云密度来自 `fbm(bpos.xz*cls, dist)`，而 fbm 会根据距离改变采样尺度，让云不显得完全平面。函数还沿光方向采几次云密度，用 `tot` 近似云的遮挡/散射，再根据到太阳的距离给云边上暖色。

主函数先算水平水面交点，如果击中水面，就用 `bump` 通过噪声扰动法线并反射视线，再调用 `clouds` 得到水面反射色。之后用原始视线 march 山脉，若山体在水面前方则用高度场法线着色，并通过 `rz.y/(px*rz.z)` 做抗锯齿混合。最后做水边平滑、gamma、绿色衰减和暗角。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture noise | 云平面、山脉高度场、水面反射、日落后期 |

数据流可以读成四步：先用相机射线得到天空方向；如果射线打到水平水面，就扰动水面法线并反射射线去采 `clouds()`；随后用原始视线 `tmarch()` 追远山；最后用山体雾、云暖边、水边平滑、gamma 和暗角把三层近似统一成一张明信片。

### 核心函数与带注释代码

`terrain()` 是远山高度函数。它只有少量 octave，最后用 `exp2()` 和一条正弦轮廓强化山脉剪影。这里的目标不是真实地貌，而是给日落云和水面反射提供稳定中景。

```glsl
float terrain(in vec2 p)
{
    p *= 0.035;
    float rz = 0.0;
    float m = 1.0;
    float z = 1.0;
    for (int i = 0; i <= 2; i++) {
        rz += (sin(noise(p / m) * 1.7) * 0.5 + 0.5) * z;
        m *= -0.25;
        z *= 0.2;
    }
    rz = exp2(rz - 1.5);
    rz -= sin(p.y * 0.2 + sin(p.x * 0.45));
    return rz * 20.0 - 14.0;
}
```

`tmarch()` 用 15 步追高度场，并记录最小高度误差 `hm` 与对应距离 `dhm`。主函数后面用 `rz.y/(px*rz.z)` 混合山体和天空，这就是 cheap AA：即使没有精确命中，也能用最小误差软化山脉边缘。

```glsl
vec3 tmarch(in vec3 ro, in vec3 rd, in float d)
{
    float h = 0.02;
    float hm = 100.0;
    float dhm = 0.0;
    for (int i = 0; i < 15; i++) {
        d += h = tmap(ro + rd * d) * 1.5;
        if (h < hm) {
            hm = h;       // 最接近地表的误差
            dhm = d;      // 误差出现的位置
        }
        if (abs(h) < 0.01 || d > FAR) break;
    }
    return vec3(d, hm, dhm);
}
```

`clouds()` 是低成本天空系统。它与 y=90 的云平面求交，距离越远，`fbm()` 的采样尺度越稳；再沿太阳方向取 4 次密度，用 `tot` 做遮挡和暖边。`wtr` 为 true 时只改变 glare 和色调，供水面反射复用同一套天空。

```glsl
vec4 clouds(in vec3 ro, in vec3 rd, in bool wtr)
{
    float sun = clamp(dot(lgt, rd), 0.0, 1.0);
    float pt = (90.0 - ro.y) / rd.y;      // 与云平面相交
    vec3 bpos = ro + pt * rd;
    float dist = sqrt(distance(ro, bpos));

    float bz = fbm(bpos.xz * 0.002, dist);
    float tot = smoothstep(0.0, 1.15, bz);
    float ds = 2.0;
    for (float i = 0.0; i <= 3.0; i++) {
        vec3 pp = bpos + ds * lgt;        // 沿太阳方向近似采样云遮挡
        tot += smoothstep(0.0, 1.15, fbm(pp.xz * 0.002, dist));
        ds *= 0.14 * dist;
    }
    return vec4(col, tot);
}
```

主函数的组合顺序体现了本例的学习价值：水面只做平面交点和 bump 法线，云层可被天空和水面共用，山脉只负责剪影和雾化。它是大型自然场景之前的轻量锚点。

```glsl
float pln = plane(ro, rd, vec3(0., -4., 0), vec3(1., 0., 0.), vec3(0., 0., 1.));
if (pln < 500.0 && pln > 0.0) {
    vec3 n = bump(ppos.xz, vec3(0, 1, 0), distance(ro, ppos));
    rd = reflect(rd, n);                  // 水面反射天空
    wtr = true;
}
vec4 clo = clouds(ro, rd, wtr);
vec3 rz = tmarch(ro, brd, 350.0);         // 原始视线仍用于远山
```

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：水体与海面、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个动态云层明信片风景。它把 2D 云平面、噪声水面反射和 raymarched 山脉组合起来，用太阳散射与雾化调色生成日落湖景。

学习要点：
- 对云层平面根据距离调整 fbm 频率，可以减少“贴在平面上”的感觉。
- 水面只需平面交点和 normal bump，再反射天空即可得到有效湖面。
- 高度场 march 记录最小误差，可用于边缘 cheap AA。
- 山体雾化和云层暖边共同服务日落氛围。
- 它的价值在风景层次组织：天空云层、山脉高度场、水面反射和日落调色互相支撑。
- 云和水都不是完整物理模型，但低成本近似组合后能形成完整明信片构图。

练习方向：
- 先写 `clouds(ro,rd,wtr)`：与 y=90 云平面相交，按距离调整 fBM 频率并加入太阳 glare，单独输出天空云层。云是平面近似，不是体积云；距离调频能减轻“云贴在一张纸上”的感觉。
- 沿太阳方向额外采几次云密度，近似云遮挡、暖边和日落散射，对比无光照云、平面暖边云和更高采样版本。少量光向采样能让云边有日落暖色和厚薄变化，但仍是低成本近似。
- 写 `tmarch` 山脉高度场，用少量步数 march，并记录最小高度误差做 cheap AA，分离山体剪影、雾化和边缘抗锯齿。山脉不需要很复杂，但剪影和边缘必须稳定，否则明信片构图会显得廉价。
- 加水平水面交点、bump 法线和天空反射，分别显示天空、山、水三张中间图再合成。这个风景成立靠层级合成：云平面、山体高度场、水面反射各自简单，但组合后形成完整湖景。
- 用雾、gamma、绿色衰减和暗角统一画面，并检查日落暖边、山体冷色和水面反射是否服务同一明信片构图。最终调色的目标是统一画面，不是掩盖某一层的几何问题。
- 做构图参数扫描。改变太阳高度、山体高度、水面反射强度、云平面高度和雾距离，观察什么时候形成日落明信片，什么时候只是几层素材拼贴。这个案例的重点是层级互相支撑。
- 做低成本/高成本对照。把云平面替换为体积云、把水面替换为完整折射水体，只做概念对比，说明原作为什么选择简单近似来服务整体画面。
- 标注云是 2D 平面、水是平面反射，没有体积云、水体遮挡或折射；复用按 CC BY-NC-SA 许可处理。它适合作为组合式风景入门，放在复杂海景/山水案例之前。

## 其他信息

### 可复用技巧

- 对云层平面根据距离调整 fbm 频率，可以减少“贴在平面上”的感觉。
- 水面只需平面交点和 normal bump，再反射天空即可得到有效湖面。
- 高度场 march 记录最小误差，可用于边缘 cheap AA。
- 山体雾化和云层暖边共同服务日落氛围。

### 局限

- 云是 2D 平面密度，不是真实体积云。
- 水面反射没有遮挡/折射，只反射扰动后的天空。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需遵守授权限制。

### 二次复查记录

这篇适合放在“风景合成：云、山、水、太阳”的综合入门案例。它不是体积云大工程，而是把 2D 云平面、raymarched 高度场山脉和平面水面反射拼成一个可读的日落湖景。学习价值在于层次组织：远处天空和云先定义氛围，中景山脉提供轮廓，前景水面用扰动法线反射天空完成构图闭环。

`clouds(ro, rd, wtr)` 是最重要的模块。它先根据太阳方向给天空和 glare 打底，再和 y=90 云平面相交，用距离相关的 fbm 计算密度，并沿光方向额外采几次近似云的遮挡和暖边。虽然不是体积云，但它足够说明云层的三个关键量：密度、光照方向、太阳附近的暖色散射。

山和水分别是低成本补强。`tmarch` 对高度场只走 15 步，并记录最小误差做 cheap AA；水面只是平面交点加 `bump` 法线扰动，然后反射 `clouds`。这篇适合教学“风景可信度来自多层近似的配合”，而不是每一层都做完整物理。

### 质量审计记录

审计结论：这是 2D 云平面、raymarched 山脉和平面水反射组成的风景合成案例，源码标注 CC BY-NC-SA 3.0。它适合作为自然场景章节的过渡样本，讲多层低成本近似如何共同形成完整日落湖景。

教学拆解应分三层：`clouds` 用云平面密度、太阳 glare 和沿光方向采样近似暖边；`tmarch` 用少量步数渲染山脉高度场并记录误差做 cheap AA；水面只做平面交点、bump 法线和天空反射。三层合成后再用雾、gamma 和暗角统一画面。

质量边界：云不是体积云，水没有真实遮挡/折射，外观依赖噪声纹理。手册中应把它放在 Seascape/Malmousque 前面，作为组合式风景入门。
