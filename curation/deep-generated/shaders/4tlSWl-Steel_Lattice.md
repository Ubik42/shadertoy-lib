# Steel Lattice

```yaml
id: 4tlSWl
name: Steel Lattice
author: Shane
source_url: https://www.shadertoy.com/view/4tlSWl
local_folder: assets/love-top-1000/000187-4tlSWl-Steel_Lattice
render_sample: artifacts/render-samples/4tlSWl-Steel_Lattice.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗红和银灰色的钢铁管线/晶格通道，许多扭曲金属柱穿过画面，背景像工业机械井。表面有三角/鳞片状纹理、红色热光和粗糙反射，整体偏 sci-fi 工业结构。

自动报告把它归到 fire-energy，但更准确的视觉核心是 raymarched lattice + blackbody 反射调色。

## 代码理解

单 Image pass，输入两张纹理。`map` 用 `sminP(length(p.xy), length(p.yz), length(p.xz))` 一类公式构造三轴互穿的管线晶格，再通过旋转/重复形成通道。`raymarch` 负责求交，`getNormal`、`calculateAO`、`softShadow` 做基础几何光照。

表面细节由 `tex3D` 三向纹理投影、`bumpSurf3D` 和 `doBumpMap` 生成；`curve` 估计局部曲率，`blackbodyPalette` 把反射纹理转换成暖红热光。整体是 Shane 常见的“距离场结构 + triplanar bump + AO/soft shadow + 后期调色”管线。

## 重写简介

一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构。

## 可复用技巧

- `length(p.xy/yz/xz)` 的组合能快速构造三轴管线晶格。
- 三向投影纹理适合无 UV 的 SDF 金属表面。
- 曲率可用于控制磨损、热光或边缘反射强度。
- 黑体色板能把灰度反射值自然映射到钢铁加热的橙红色。

## 局限

- 单 pass 包含 tracing、bump、AO、shadow 和调色，成本中等偏高。
- 外部纹理强烈影响金属表面，资源替换需要重新校正 bump/反射。
- 场景重复结构密集，低分辨率下容易出现细节噪声。

## 二次复查记录

这条应归入“重复 SDF lattice 与金属表面工程”章节。`map` 的结构很有教学价值：第一层把空间 `mod(p,2)-1` 后，用 `length(p.xy)`、`length(p.yz)`、`length(p.xz)` 的 smooth minimum 生成三轴互穿管线；第二层用更小的 `mod(p,0.5)` 得到细密抽象孔洞；最后用 `sqrt(x1*x1+x2*x2)-.05` 把两套重复场组合成 steel lattice。

表面质感来自多条链路叠加。`tex3D` 做三向投影纹理，解决 SDF 没有 UV 的问题；`bumpSurf3D` 用微小重复盒和高频正弦噪声生成函数式 bump；`doBumpMap` 再用差分把 bump 转成法线扰动。主着色还包含 AO、16 步软阴影、曲率估计和 specular，因此几何虽简单，最终呈现有工业金属的粗糙边缘和暗部层次。

黑体反射部分不要误读成真实火焰。代码只是用反射向量采样移动噪声纹理，再结合曲率送入 `blackbodyPalette`，给高曲率位置加微弱橙红 afterglow。教学上可以把它作为“物理概念启发的艺术近似”，而不是 physically based fire reflection。

## 后续复查重点

- 标签建议：SDF lattice、三轴管线、smooth min、triplanar texture、函数 bump、曲率、blackbody afterglow。
- 可在手册中拆出 `map` 的三段组合，展示大结构和细孔洞如何混合。
- 输入纹理应在前端索引里保留，因为材质观感严重依赖 iChannel0/iChannel1。
