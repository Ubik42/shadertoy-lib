# Foggy Mountains 2

```yaml
id: Msf3zX
name: Foggy Mountains 2
author: ztri
source_url: https://www.shadertoy.com/view/Msf3zX
local_folder: assets/love-top-1000/000120-Msf3zX-Foggy_Mountains_2
thumbnail: assets/love-top-1000/000120-Msf3zX-Foggy_Mountains_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_foggy_mountains_noise_raycast_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一片灰绿色雾山，镜头贴近山脊飞行，山体被厚雾和低云覆盖，远处几乎融入天空。整体像延时摄影里的高海拔云海，颜色克制，细节来自噪声地形和雾层，而不是清晰的石头纹理。

这个 shader 的亮点是用很短的代码把地形和云雾合并在同一次 raymarch 流程中。它没有单独的云体积 pass，也没有复杂材质。射线前进时一边寻找地形，一边积累 `clouds(p)`，最后根据命中距离、雾量和天空混色得到最终画面。

它适合放在“噪声地形与雾气 raycast”章节。它说明自然大场景不一定需要高精度几何，只要地形高度、云层密度、相机运动和远处混色一致，就能形成很强的空间气氛。

依赖输入：`iChannel0` 是一张噪声纹理。代码用它构造 3D noise，而不是直接把它作为可见贴图。

## 代码理解

`noise(vec3 x)` 用 2D 纹理模拟 3D noise。它把 z 方向乘 64，取相邻两个 z slice 对应的 2D uv，再按 z 小数部分插值：

```glsl
float z = x.z * 64.0;
vec2 uv1 = x.xy + offz * floor(z);
vec2 uv2 = uv1 + offz;
return mix(textureLod(iChannel0, uv1, 0.0).x,
           textureLod(iChannel0, uv2, 0.0).x,
           fract(z)) - 0.5;
```

这是一种常见折中：没有真正 3D 噪声纹理时，用 2D 纹理切片加偏移构造连续三维噪声。

`noises(vec3 p)` 叠加 5 层 noise，每层频率翻倍、权重约为 `1/i`，并用上一层结果轻微扰动 p 的 y/z，制造更自然的云山纹理。`base(p)` 给出大尺度地形基底，`ground(p)` 则把基底、高频噪声和 `p.y` 合成一个隐式高度函数：

```glsl
return base(p) + noises(p.zxy*0.00005+10.0) * 40.0 * (0.0-p.y*0.01) + p.y;
```

当 `ground(p)` 接近 0，就表示射线接近山体表面。这里不是标准 SDF，但可以作为地形 raycast 的步进依据。

`clouds(p)` 和地形共用噪声。它先取 `base(p)`，再把 p.y 根据地形基底和高度做偏移：

```glsl
p.y += b * 0.5 / abs(p.y) + 100.0;
return noises(...) - max(p.y,0.0) * 0.00009;
```

这会让云雾贴近山体高度，并随 `time+iMouse.y` 快速平移，形成延时云层。

主函数里的时间很特别：

```glsl
time = iTime*5.0 + floor(iTime*0.1)*150.0;
```

它既连续快速推进，又每隔一段时间加一个大跳变，增强 timelapse 感。相机位置沿 z 方向前进，y 值跟随 `base(campos)` 调整，让镜头始终贴近地形上方。

raymarch 循环最多 49 步：

```glsl
test = ground(p1);
fog += max(test * clouds(p1), fog * 0.02);
p1 += ray * min(test, i*i*0.5);
dist += test;
if(abs(test)<10.0 || dist>40000.0) break;
```

`test` 同时作为到地形的粗距离和步长。`min(test,i*i*0.5)` 限制早期步长，避免跨过地形。雾量在同一循环里累积，`clouds(p1)` 决定当前点的云密度。循环结束后，如果距离很远，就更多混天空；如果雾量高，就更多混云色。

光照很简化。`light` 来自 ray 和 sun 的点积变化，`amb` 通过在命中点上方和太阳方向偏移后再次调用 `ground` 估计环境遮挡。地面颜色由固定灰绿色、位置正弦、噪声、amb 和 light 混合。最终：

```glsl
fragColor = vec4(sqrt(smoothstep(0.2,1.0,
    mix(mix(ground,sky,h), cloud, f) - dot(uv,uv)*0.1)), 1.0);
```

这里先按距离混地面和天空，再按雾量混云，最后加暗角并开方做近似 gamma。

## 重写简介

一个短代码雾山 raycast shader。它用 2D 噪声纹理切片构造 3D noise，用多层噪声生成山体高度和云雾密度；相机沿山脊前进并贴合地形高度；raymarch 时同时寻找地形和累积云雾，最终按距离和雾量在地面、天空、云色之间混合。画面重点是延时云海和山体被雾吞没的氛围。

在学习地图里，它是“地形和雾可以共用一次 march”的案例。它适合对比那些把地形、云、体积雾拆成多个昂贵 pass 的方案，展示短代码自然场景如何靠一致的噪声空间完成。

## 教学拆解

建议按六步读：

1. 先读 `noise(vec3)`。理解如何用 2D 纹理模拟 3D 噪声。
2. 再读 `noises`。多层噪声和轻微坐标扰动生成自然粗糙度。
3. 再读 `ground`。它定义山体隐式高度。
4. 再读 `clouds`。云雾密度和地形基底共享噪声空间。
5. 再读 raymarch 循环。地形命中和雾量累积在同一循环里完成。
6. 最后读颜色混合。距离 `h` 和雾量 `f` 决定地面、天空、云的比例。

练习时可以把 `clouds(p1)` 从 fog 累积里去掉，观察只有地形时的画面；再降低 `time` 速度，比较普通飞行和 timelapse 感；最后调整 `dist>40000` 和 fog smoothstep，让山体更近或更远地融入雾中。

## 可复用技巧

- 2D 噪声纹理可以通过 z 切片偏移插值变成 3D noise。
- 地形和云雾共享噪声空间，会让自然场景更统一。
- 相机高度跟随地形基底，可以快速得到贴地飞行视角。
- 在地形 raymarch 中同步累积云雾，能节省结构复杂度。
- 远景混天空、近景混云色，是雾山氛围的主要控制杆。

## 局限

- `ground` 不是严格 SDF，步进靠经验参数，可能跨过细节。
- 云雾是密度近似，没有真实体积散射和阴影。
- 山体材质很简化，缺少明确岩石、植被或雪线层次。
- 时间推进带跳变，适合 timelapse 氛围，不适合所有实时镜头。

## 二次复查记录

这个条目应放在“自然大场景的短代码组织”章节。它的核心不是地形细节，而是把山、云、雾、相机和颜色混合放在同一个噪声空间里，使画面虽然简化，但气氛一致。读者可以从这里学到：自然场景的可信度首先来自空间关系统一，而不是材质数量。

`noise(vec3)` 用 2D 纹理切片模拟 3D 噪声，是一个实用技巧。没有 3D 纹理时，通过 z slice 偏移和插值仍可得到连续体积感；`ground` 和 `clouds` 共用这套噪声，山脊和云层就不会像两个互不相关的系统。

它和真正体积云不同：云量在地形 raycast 循环中顺手累积，颜色阶段再按 fog 值混入 cloud 色。这种做法非常便宜，适合雾山、远景和 timelapse 氛围；如果要真实云影、自遮挡或光散射，就需要进入体积积分章节。教学手册里应把它标成“地形雾的一体化近似”。

## 质量审计记录

- 分类确认：应归入自然地形/雾山氛围案例。它不是完整体积云系统，而是地形 raycast 与雾量累积合在一个短循环里的近似。
- 技术可信度：现有分析准确说明 2D 纹理伪 3D noise、ground/clouds 共用噪声、timelapse 时间、相机贴地、步进和最终地面/天空/云混色。需要强调 `ground` 非严格 SDF。
- 学习价值：适合讲自然场景的空间统一性。学习者能看到山、云、雾共享噪声空间，比堆更多材质更能建立氛围。
- 对照关系：可与 desert、Terrian、体积云和云海案例对照；本例代表地形雾一体化近似，而非高精度体积渲染。
