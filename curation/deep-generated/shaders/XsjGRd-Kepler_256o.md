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
draft_source: curation/generated/shaders/XsjGRd-Kepler_256o.md
```

## 视觉判断

画面是一颗类地外星行星，表面有云层、陆地、水体反射、蓝色大气边缘，背景有星空和银河纹理。主题是位于双星系统宜居带的行星展示。

原始标签包括：earth, alienplanet。原始描述说明它是 binary star system 中宜居带的一颗 planet。源码内写明 CC0，可作为公共领域代码使用。

## 代码理解

这是单 Image pass，使用 4 个纹理输入：`iChannel0` 用作云/地表纹理，`iChannel1` 用作陆地/岩石遮罩，`iChannel2` 用作噪声/星点随机，`iChannel3` 用作银河或细节纹理。对应本地素材均已镜像在 `_media/media/a/...` 下。

几何不是 raymarch，而是解析射线球体求交。`IntersectSphereAndRay()` 返回射线与半径 1.0 的行星球、半径 1.05 的大气球的交点，并写入全局 `distFromSphere`。命中行星后，代码用法线生成 `polar` 坐标，再采样多张纹理合成云层、陆地、冰区和细节。

`GetSunColor()` 负责背景星空、太阳高光和银河：它用 `iChannel2` 的随机纹理生成 star cell，用 `iChannel3` 采样银河纹理。主流程中两颗恒星方向 `sunDir`、`sunDir2` 随时间绕行，并加入二元星系统的相对摆动。水面反射通过扰动 normal 后 `reflect()` 到背景方向，再采样太阳颜色。大气边缘使用外层球体路径长度、outer glow 和朝向太阳的散射项叠加。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg`<br>1:texture `_media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg`<br>2:texture `_media/media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png`<br>3:texture `_media/media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg` | - |

## 重写简介

一个解析球体行星渲染样本。它适合学习行星纹理合成、双恒星光照、背景星空、简单大气边缘和水面反射的组合方式。

## 可复用技巧

- 行星类 shader 可先用解析球体求交，避免 SDF march 成本。
- 外层大气球与内层地表球分开求交，便于做 edge glow 和散射路径长度。
- 双恒星只需要两组随时间变化的 sun direction，就能带来明显叙事差异。
- 背景星空、银河和水面反射可以共用 `GetSunColor()` 环境函数。

## 局限

- `polar.xy = iA.xy` 覆盖了标准球面经纬坐标，更偏视觉映射而非真实 UV。
- 大气和散射是经验模型，不是物理大气渲染。
- 多张纹理强依赖素材，换素材后行星地貌和云层会明显变化。

## 后续复查重点

- 前端主题补充 `planet`, `binary-star`, `atmosphere-glow`, `cc0`。
- 与其它 planet / atmosphere 条目建立交叉引用。
- 可抽出解析球体求交和外层大气球两个模板片段。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XsjGRd-Kepler_256o.md`
- Local folder: `assets/love-top-1000/000129-XsjGRd-Kepler_256o`
- Thumbnail: `assets/love-top-1000/000129-XsjGRd-Kepler_256o/thumbnail.jpg`
