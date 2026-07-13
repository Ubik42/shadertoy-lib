# Kepler 256o

```yaml
id: XsjGRd
name: Kepler 256o
author: otaviogood
source_url: https://www.shadertoy.com/view/XsjGRd
local_folder: assets/love-top-1000/000129-XsjGRd-Kepler_256o
thumbnail: assets/love-top-1000/000129-XsjGRd-Kepler_256o/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kepler_planet_cc0
```

## 简介

一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。

## 视觉理解

画面是一颗类地外星行星，表面有云层、陆地、水体反射、蓝色大气边缘，背景有星空和银河纹理。主题是位于双星系统宜居带的行星展示。

原始标签包括：earth, alienplanet。原始描述说明它是 binary star system 中宜居带的一颗 planet。源码内写明 CC0，可作为公共领域代码使用。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，使用 4 个纹理输入：`iChannel0` 用作云/地表纹理，`iChannel1` 用作陆地/岩石遮罩，`iChannel2` 用作噪声/星点随机，`iChannel3` 用作银河或细节纹理。对应本地素材均已镜像在 `_media/media/a/...` 下。

几何不是 raymarch，而是解析射线球体求交。`IntersectSphereAndRay()` 返回射线与半径 1.0 的行星球、半径 1.05 的大气球的交点，并写入全局 `distFromSphere`。命中行星后，代码用法线生成 `polar` 坐标，再采样多张纹理合成云层、陆地、冰区和细节。

`GetSunColor()` 负责背景星空、太阳高光和银河：它用 `iChannel2` 的随机纹理生成 star cell，用 `iChannel3` 采样银河纹理。主流程中两颗恒星方向 `sunDir`、`sunDir2` 随时间绕行，并加入二元星系统的相对摆动。水面反射通过扰动 normal 后 `reflect()` 到背景方向，再采样太阳颜色。大气边缘使用外层球体路径长度、outer glow 和朝向太阳的散射项叠加。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg`<br>1:texture `_media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg`<br>2:texture `_media/media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png`<br>3:texture `_media/media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg` | - |

### 教学拆解建议

- 前端主题补充 `planet`, `binary-star`, `atmosphere-glow`, `cc0`。
- 与其它 planet / atmosphere 条目建立交叉引用。
- 可抽出解析球体求交和外层大气球两个模板片段。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。

学习要点：
- 行星类 shader 可先用解析球体求交，避免 SDF march 成本。
- 外层大气球与内层地表球分开求交，便于做 edge glow 和散射路径长度。
- 双恒星只需要两组随时间变化的 sun direction，就能带来明显叙事差异。
- 背景星空、银河和水面反射可以共用 GetSunColor() 环境函数。
- 地表、云、水体和银河都依赖外部纹理，学习时要把“解析几何框架”和“纹理素材贡献”分开判断。
- 它的大气是经验 glow/scattering，不是完整物理散射；适合作为快速行星展示模板。

练习方向：
- 第一阶段写内外两个 sphere intersection。内球输出地表 normal 和命中位置，外球输出大气路径长度和边缘强度，并用颜色分流地表/大气/背景路径。先把三条路径分清，后面接纹理才不会混乱。
- 第二阶段做无纹理受光行星。不接任何纹理，只用 normal、太阳方向和一个 terminator 画受光球体，确认几何分流正确。夜侧、日侧和边缘轮廓要先成立，这是所有行星材质的骨架。
- 第三阶段加入大气 edge glow。用外层大气球路径长度和视角 Fresnel 做边缘辉光，建立大气球和地表球分离的最小模板。调试时输出大气路径长度，区分“边缘厚”与“简单 Fresnel 描边”。
- 第四阶段接入纹理素材。加入云、地表纹理和陆地 mask，分别控制云层、陆地、水面和冰区颜色，每张纹理都要有单独开关。需要记录哪部分来自程序框架，哪部分完全依赖素材内容。
- 第五阶段做水面与云层分离。固定地表，只开水面反射；再固定水面，只开云层覆盖，观察它们如何改变同一个球体的尺度感。水面反射让行星更湿润，云层让它更像有大气系统。
- 第六阶段做双恒星光照。用两组随时间旋转的 `sunDir`，单独观察第二颗星对水面反射、边缘高光和夜侧补光的贡献。练习时把两颗星的颜色和方向分开输出，避免读成单一补光。
- 第七阶段复用环境函数。把 `GetSunColor()` 同时用于背景星空和水面反射，对比共用环境函数和单独写反射颜色的维护成本。这个做法适合小 shader，能保证背景和反射属于同一光照世界。
- 第八阶段做 UV/纹理边界测试并写模板边界。检查极区拉伸、画面边缘、大气壳近裁剪和纹理替换后的观感变化；该案例适合快速行星展示，但不是严格物理大气、真实经纬投影或天体模拟。

## 其他信息

### 可复用技巧

- 行星类 shader 可先用解析球体求交，避免 SDF march 成本。
- 外层大气球与内层地表球分开求交，便于做 edge glow 和散射路径长度。
- 双恒星只需要两组随时间变化的 sun direction，就能带来明显叙事差异。
- 背景星空、银河和水面反射可以共用 `GetSunColor()` 环境函数。

### 局限

- `polar.xy = iA.xy` 覆盖了标准球面经纬坐标，更偏视觉映射而非真实 UV。
- 大气和散射是经验模型，不是物理大气渲染。
- 多张纹理强依赖素材，换素材后行星地貌和云层会明显变化。

### 二次复查记录

### 学习定位

这个 shader 应该放在“解析行星球体 / 大气边缘 / 多纹理合成”这一类。它不是 raymarch 行星，而是用两个球体求交组织画面：半径 1.0 的地表球负责陆地、云、水面反射，半径 1.05 的外层球负责大气路径、边缘 glow 和太阳方向散射。

### 源码确认

源码开头声明 CC0。核心求交函数是 `IntersectSphereAndRay`，主流程先求大气球 `hit2`，再求行星球 `hit`。命中地表后，`normal = normalize(iA - planetPos)` 提供球面法线，但代码随后把 `polar.xy = iA.xy`，所以它并不是严格标准经纬 UV，而是更偏视觉映射的行星纹理投影。

地表层由多张纹理混合：`iChannel0` 提供云和基础纹理，`iChannel1` 提供陆地遮罩，`iChannel2` 提供噪声与星点随机，`iChannel3` 提供银河/细节。双恒星通过 `sunDir` 和 `sunDir2` 两套随时间摆动的方向实现；水面反射使用扰动后的 `noiseNormal` 计算 `reflect`，再调用 `GetSunColorReflection`。背景星空、银河和太阳光都集中在 `GetSunColor` 里。

### 和相邻案例的区别

它适合和体积大气、程序星云、SDF 星球分开看。这里的大气不是完整物理散射，而是外层球路径长度、视线与太阳方向夹角、边缘距离共同构成的经验效果。它的强项是“用解析几何和纹理层快速搭出完整行星叙事”，不是生成真实地貌或严格大气模型。

### 学习建议

读它时先忽略银河和 lens flare 相关函数，只看两个 sphere intersection 如何把画面分成地表命中、外层大气命中、背景三种情况。然后再读 `finalLand`、`sunRef/sunRef2` 和 `outerGlow/scattering`，把陆地、水面反射和大气边缘逐层打开。这个案例的代码可复用性较好，但纹理依赖很强，换资源后视觉会大幅变化。

### 质量审计记录

审计结论：这是 CC0 的解析行星球体、多纹理地表和大气边缘案例，应放在 natural.space-planet-nebula / analytic planet rendering 节点。它不是 raymarch 行星，而是用内外两个 sphere intersection 组织地表、大气和背景三种路径。

教学拆解应先只看几何分流：半径 1.0 的地表球负责陆地、云、水体和反射，半径 1.05 的外层球负责大气路径长度、edge glow 和太阳方向散射；没有命中时走 `GetSunColor()` 背景星空和银河。再看双恒星：`sunDir/sunDir2` 两个随时间绕行的方向分别影响直射和水面反射；地表层由多张纹理叠出陆地、云、冰区、噪声和银河细节。

质量边界：UV 映射更偏视觉投影，不是严格经纬；大气是经验模型，纹理依赖很强。手册中应把它作为“解析几何快速搭行星叙事”的样本，并保留 CC0 可复用标记。
