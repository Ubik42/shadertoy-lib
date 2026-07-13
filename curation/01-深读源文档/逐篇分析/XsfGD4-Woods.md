# Woods

```yaml
id: XsfGD4
name: Woods
author: iq
source_url: https://www.shadertoy.com/view/XsfGD4
local_folder: assets/love-top-1000/000175-XsfGD4-Woods
render_sample: artifacts/render-samples/XsfGD4-Woods.png
deep_status: reviewed_visual_and_code
```

## 简介

一个程序化森林 SDF 场景。它用同一套地形和网格函数统一摆放树、草、蘑菇和萤火虫，再通过多纹理材质、雾、软阴影和移动点光做出低机位林地氛围。

## 视觉理解

截图是一条低机位森林小径，两侧是高树、苔藓地面和红白蘑菇，远处有暖色逆光。整体不是写实照片，而是 SDF 场景通过纹理、雾和点状萤火光补出的童话森林。

## 代码理解与教学拆解

### Pass 与数据流

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0/1/2/3: 四张纹理，分别参与噪声遮罩、树皮/草地、地面石子和颜色变化 | 最终森林画面 |

这是单 pass SDF 森林，不靠 buffer 存状态。数据流可以按五层读：`terrain()` 和 `treeBase()` 先定义地形高度与树根网格；`map()` 在同一个距离函数里放地面、树干和蘑菇，并把材质 ID、局部高度、遮罩等参数打进 `suvw`；`raycast()` 最多推进 128 步找到命中点；`shade()` 按 `suvw.x` 分地面、树干、蘑菇三套材质；最后 `moveLights()` 与 `doFirefly()` 在几何外叠加移动点光和解析萤火虫 glow。

它和本簇锚点 `Dry Rocky Gorge` 的共同点是“复杂自然场景仍然从一个 `map()` 入口组织”；差异在于 `Woods` 不以路径通道为主，而是用规则 cell 放树、草和蘑菇，再用材质参数打包降低 shading 阶段的重复判断。学习时应把它看作“地形 + repeat placement + 材质路由”的森林架构样板。

### 核心函数与带注释代码

`treeBase()` 是森林分布的最小骨架。它不是完全随机撒树，而是把平面缩放到低频网格，取 cell 内相对中心的距离；`terrain()` 再在树根位置抬高地表，让树的存在反过来影响地形。

```glsl
float treeBase(vec2 pos) {
  float chsca = 0.2;
  vec2 chos = fract(chsca * pos) - 0.5;
  return length(chos);      // cell 中心附近就是树根候选区
}

float terrain(vec2 pos) {
  float h = 12.0 * fbm(pos * 0.1);
  float r = treeBase(pos);
  r = max(0.0, r - 0.1);
  float ar = 1.0 * exp(-50.0 * r * r);
  return h + ar;            // 树根附近把地形鼓起
}
```

`map()` 的教学重点是“距离 + 材质参数一起返回”。地面默认 `matID=0`，树干命中时把 `suvw.x` 改成 1，蘑菇命中时改成 2；`suvw.yzw` 和 `info` 承载树干高度、噪声、遮罩、蘑菇局部角度等信息，`shade()` 后面就不用重新判断对象类型。

```glsl
float h = terrain(pos.xz);
float mindist = pos.y - h;
float t = treeBase(pos.xz);
float treeOcc = clamp(max(0.0, t - 0.15) * 3.0, 0.0, 1.0);
suvw = vec4(0.0, 0.0, 0.0, treeOcc); // 默认地面材质

vec3 chos = vec3(fract(chsca * pos.x) - 0.5,
                 chsca * (pos.y - h),
                 fract(chsca * pos.z) - 0.5);
float y = chos.y;
float r = length(chos.xz);
float ss = exp(-40.0 * y * y);
float dd = fbm(pos * vec3(1.0, 0.1, 1.0) * 2.0);
float sh = 0.08 + (0.1 + 0.25 * ss) * dd;
float dis = (r - sh) / chsca;

if (dis < mindist) {
  mindist = dis;
  suvw.x = 1.0;             // 树干材质
  suvw.y = y;               // 树干局部高度
  suvw.z = smoothstep(0.0, 1.0, dd);
  suvw.w = smoothstep(0.0, 1.0, dd * 1.4) * clamp(0.3 + y * 1.5, 0.0, 1.0);
  info = atan(chos.x, chos.z);
}
```

`raycast()` 用 SDF 距离推进，但步长会随距离增大而放宽。`map()` 最后返回 `mindist * 0.5`，等于主动保守推进，换取树干、蘑菇和地面交界处更稳定的命中。

```glsl
for (int i = 0; i < 128; i++) {
  if (h < precis || t > maxd) break;
  h = map(ro + rd * t, suvw, info);
  t += h * min(0.25 + 0.15 * t, 1.0);
}

if (t > maxd) {
  t = -1.0;
  suvw = vec4(512.0);       // 未命中时给 shading 一个明确哨兵值
}
```

萤火虫不是每个都 raymarch 成小球。`moveLights()` 让点光贴近地形并避开树，`doFirefly()` 用解析光斑和深度判断叠 glow：只有光点到相机的距离小于当前几何命中距离时，才认为它没有被前景遮挡。

```glsl
float doFirefly(vec3 ro, vec3 rd, float t, vec3 lpo, float ra) {
  vec3 lv = ro - lpo;
  float ll = dot(lv, lv);

  if (ll < (t * t)) {       // 比命中点近，才允许显示 glow
    float b = dot(rd, lv);
    float c = ll - ra;
    float h = max(b * b - c, 0.0) / ra;
    return h * h * h * h;
  }

  return 0.0;
}
```

### 教学拆解与改写

- 标签建议：程序森林、地形 SDF、树木网格、蘑菇、材质参数打包、萤火虫 glow。
- 手册中应拆成 placement、raycast、material、lighting、atmosphere 五层。
- 权利说明保持在知识库内部，教学重点是架构拆解和技术迁移。

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、火焰、极光、闪电、等离子与能量线。难度 5，定位：核心样本。

学习说明：

一个程序化森林 SDF 场景。它用同一套地形和网格函数统一摆放树、草、蘑菇和萤火虫，再通过多纹理材质、雾、软阴影和移动点光做出低机位林地氛围。

学习要点：
- map 返回距离的同时携带材质和局部参数，可以减少后续重复定位。
- 树木这类自然重复物适合用低频网格定位，再用噪声破坏规则感。
- 小发光物可以用 analytic glow 加深度判断，不必真的 raymarch 几何。
- 森林远景靠雾和逆光遮挡重复纹理，比堆更多几何更划算。
- 规则网格加局部约束是森林自然感的基础：树、蘑菇、地表材质不是随机乱撒。
- 这条源码有严格教育用途限制，教学中应学习结构，不直接复用发布。

练习方向：
- 先写 `terrain` 和 `treeBase`，在规则网格上放树根，并用噪声破坏大小和位置。森林自然感不是完全随机撒点，而是规则网格、低频扰动和局部约束共同形成的可控分布。
- 让 `map` 同时返回距离、matID 和局部参数，命中后按地面、树干、蘑菇分支着色。复杂自然场景如果只返回距离，后续 shading 会重复计算位置和类型；打包材质信息能让结构更清晰。
- 给树干加入三向 bark 纹理和 moss 混合，地面在 dirt/grass/flower/stone 之间按权重切换。森林真实感很大程度来自材质层，而不是继续增加几何数量。
- 用 cell 规则放蘑菇，并让蘑菇避开树根区域，体会 placement constraint 的作用。自然物体之间需要约束关系：蘑菇、树根、草和地面不能像无关噪声一样重叠。
- 增加 7 个移动点光和 analytic firefly glow，用深度判断避免前景遮挡错误。小发光物可以用解析 glow 做氛围，不一定需要为每个萤火虫 raymarch 几何。
- 教学中按 placement、raycast、material、lighting、atmosphere 五层拆；源码权利严格，学习结构不直接复用发布。这个条目适合讲程序自然场景架构，而不是复制森林源码。
- 做 placement 密度表：树间距、树根半径、蘑菇数量、草地权重、花和石头的稀有度分别扫描，记录从稀疏可读到拥挤混乱的分界。自然场景学习要把“好看”落实到可控分布。
- 做三套氛围预设：清晨侧光、黄昏暖光、夜间萤火虫。保持几何和材质不变，只改太阳方向、雾色、环境光和点光强度，观察 lighting/atmosphere 对森林叙事的影响。
- 做性能拆分记录：raymarch 步数、terrain 查询、树干距离场、纹理采样、点光循环和体积雾分别估算成本。大型自然 shader 必须让学习者知道视觉复杂度主要花在哪里。

## 其他信息

### 可复用技巧

- `map` 返回距离的同时携带材质和局部参数，可以减少后续重复定位。
- 树木这类自然重复物适合用低频网格定位，再用噪声破坏规则感。
- 小发光物可以用 analytic glow 加深度判断，不必真的 raymarch 几何。
- 森林远景靠雾和逆光遮挡重复纹理，比堆更多几何更划算。

### 局限

- 依赖多张纹理和固定构图，资产缺失时观感会明显下降。
- 地形、树、蘑菇、萤火虫都挤在单 pass，性能和调参耦合较强。
- 原作者版权说明较严格，知识库中适合作学习拆解，不适合直接复用发布。

### 二次复查记录

这条应放进“程序自然场景：森林系统”章节。它不是单个漂亮 SDF 物体，而是一套紧凑的自然场景生成系统：`terrain` 定义地面高度，`treeBase` 在规则网格上决定树根和树干占据，`map` 同时放置地形、树干、蘑菇，并把材质和局部参数写入 `suvw`，后续 shading 不需要重新猜命中对象。

森林的自然感来自“规则网格加噪声破坏”。树和蘑菇都有 cell 定位，但尺寸、遮挡、动画和出现概率用纹理/噪声扰动；蘑菇会避开树根区域，树干材质用三向纹理和 moss 混合，地面则在 dirt、grass、flowers、stones 之间切换。这个案例适合讲 procedural placement 不是随机乱撒，而是要有局部约束。

光照层也很丰富：sun、sky、indirect、soft shadow、specular 负责主体可信度，`moveLights` 生成 7 个沿地形运动的点光，`doFirefly` 用 analytic glow 加深度判断补萤火虫。手册中可把它作为“复杂自然场景的分层组织”样板，重点讲对象生成、材质识别和氛围光，而不是逐行复刻。

### 质量审计记录

审计结论：这篇应归入 procedural forest scene architecture / terrain-tree-material packed SDF。它不是泛化森林系统，而是围绕固定低机位镜头精心组织的一次性程序自然场景。

教学手册中建议按五层讲：`terrain` 和 `treeBase` 先定义地形与树根网格；`map` 在同一个距离函数里处理地面、树干和蘑菇，并把材质 id 与局部参数打包到 `suvw`；`raycast` 做 128 步以内的距离推进；`shade` 按地面、树皮、蘑菇分支读取四张纹理并混合材质；`moveLights` 与 `doFirefly` 再把移动点光和 analytic glow 加入氛围。这个案例适合讲复杂场景 shader 的分层组织，而不是逐行照抄。

质量边界：源码开头是 IQ 的严格教育用途声明，不能托管、分发、改作发布、商用/非商用产品使用、NFT 或 AI 训练；知识库内只能作为学习拆解和链接引用。运行上依赖四张纹理，构图和镜头固定，作者也说明场景规则重复且运行较慢。学习重点应放在结构和取舍，而不是复用源码。
