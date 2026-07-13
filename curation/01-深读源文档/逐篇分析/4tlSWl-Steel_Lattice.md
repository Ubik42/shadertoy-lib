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

## 简介

一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构。

## 视觉理解

截图是暗红和银灰色的钢铁管线/晶格通道，许多扭曲金属柱穿过画面，背景像工业机械井。表面有三角/鳞片状纹理、红色热光和粗糙反射，整体偏 sci-fi 工业结构。

自动报告把它归到 fire-energy，但更准确的视觉核心是 raymarched lattice + blackbody 反射调色。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入两张纹理。`map` 用 `sminP(length(p.xy), length(p.yz), length(p.xz))` 一类公式构造三轴互穿的管线晶格，再通过旋转/重复形成通道。`raymarch` 负责求交，`getNormal`、`calculateAO`、`softShadow` 做基础几何光照。

表面细节由 `tex3D` 三向纹理投影、`bumpSurf3D` 和 `doBumpMap` 生成；`curve` 估计局部曲率，`blackbodyPalette` 把反射纹理转换成暖红热光。整体是 Shane 常见的“距离场结构 + triplanar bump + AO/soft shadow + 后期调色”管线。

### 教学拆解建议

- 标签建议：SDF lattice、三轴管线、smooth min、triplanar texture、函数 bump、曲率、blackbody afterglow。
- 可在手册中拆出 `map` 的三段组合，展示大结构和细孔洞如何混合。
- 输入纹理应在前端索引里保留，因为材质观感严重依赖 iChannel0/iChannel1。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。

学习说明：

一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构。

学习要点：
- `length(p.xy)`、`length(p.yz)`、`length(p.xz)` 的 smooth min 能快速构造三轴互穿管线，是 steel lattice 的大形。
- 大尺度 `mod(p,2.)` 管线和小尺度 `mod(p,.5)` 孔洞场叠加，再用 `sqrt(x1*x1+x2*x2)-r` 合成出密集工业结构。
- 三向投影纹理适合没有 UV 的 SDF 金属表面，能避免单一平面投影在曲面上拉伸。
- 函数式 bump、AO、soft shadow、曲率和 specular 共同塑造粗糙金属层次；几何本身并不复杂。
- `blackbodyPalette` 是受黑体色启发的 afterglow 调色，主要用于曲率/反射热光，不代表真实火焰或高温辐射。

练习方向：
- 第一阶段只做大尺度重复单元。用 `mod(p, 2.0) - 1.0` 把空间折回一个 cell，分别显示 `length(p.xy)`、`length(p.yz)`、`length(p.xz)` 三套圆管距离；确认钢铁晶格的大形来自三轴互穿管线，而不是复杂 mesh。
- 第二阶段练习 smooth min 组合。把三套管线用 smooth min 合并，单独调管半径、平滑半径和 cell 旋转；观察平滑过大会让结构像融化的有机体，平滑过小则更像硬切机械管道。
- 第三阶段加入小尺度孔洞场。再叠一个 `mod(p, 0.5)` 的细重复空间，用 `sqrt(x1*x1+x2*x2)-r` 或类似组合把大管线和细孔洞合成 lattice；对比只保留大管线、只保留细孔、两者叠加三种画面，理解尺度层级如何建立工业复杂度。
- 第四阶段建立材质前的 debug。先输出 distance、normal、curvature、step count 和 AO，不开纹理；这样可以判断结构是否真的成立，避免被红色调色和 bump 掩盖几何问题。
- 第五阶段给无 UV 表面加三向投影。实现 `tex3D`，用法线权重在 XY/YZ/XZ 三个平面混合纹理，再故意切换为单平面投影比较拉伸；这一步是学习 SDF 表面贴图的重要案例。
- 第六阶段加入函数式 bump。先只看扰动法线和高光变化，再恢复 AO、soft shadow、specular 和曲率；区分“几何管线厚度”和“材质表面粗糙度”分别在哪里起作用。
- 第七阶段拆 blackbody-inspired afterglow。把反射噪声、曲率、边缘高光分别送入调色函数，观察红色热光更多是艺术化后期/材质层，不代表真实燃烧、熔融或物理黑体辐射。
- 最后做工程化改写练习：把 `map` 拆成大晶格、小孔洞、材质投影、后处理调色四个开关模块，方便以后复用其中的三轴 lattice 结构而不用继承整套暗红风格。

### 学习拆解与前端展示补充

- 增加 lattice-SDF construction viewer。分层显示大尺度 `mod(p,2)-1`、三轴 `length(p.xy/yz/xz)` 管线、smooth min、细尺度 `mod(p,.5)` 孔洞和最终合成距离场。
- 做 triplanar-material inspector。展示 `tex3D` 的 XY/YZ/XZ 三向采样、法线权重混合、单平面投影拉伸对照和外部纹理对金属表面观感的影响。
- 建 bump-curvature-shading panel。分别输出函数式 bump、扰动法线、AO、soft shadow、curvature、specular 和边缘反射，让几何复杂度与材质复杂度分开看。
- 做 blackbody-afterglow 对照。把反射噪声、曲率、高光和 `blackbodyPalette` 单独显示，说明红色热光是艺术化材质层而非真实火焰模拟。
- 前端展示建议：提供 large/small lattice toggles、SDF distance debug、triplanar texture split、bump/curvature/AO tabs、blackbody palette controls、texture dependency badges、license-unknown badge 和“SDF 钢铁晶格非火焰效果”提示。

## 其他信息

### 可复用技巧

- `length(p.xy/yz/xz)` 的组合能快速构造三轴管线晶格。
- 三向投影纹理适合无 UV 的 SDF 金属表面。
- 曲率可用于控制磨损、热光或边缘反射强度。
- 黑体色板能把灰度反射值自然映射到钢铁加热的橙红色。

### 局限

- 单 pass 包含 tracing、bump、AO、shadow 和调色，成本中等偏高。
- 外部纹理强烈影响金属表面，资源替换需要重新校正 bump/反射。
- 场景重复结构密集，低分辨率下容易出现细节噪声。

### 二次复查记录

这条应归入“重复 SDF lattice 与金属表面工程”章节。`map` 的结构很有教学价值：第一层把空间 `mod(p,2)-1` 后，用 `length(p.xy)`、`length(p.yz)`、`length(p.xz)` 的 smooth minimum 生成三轴互穿管线；第二层用更小的 `mod(p,0.5)` 得到细密抽象孔洞；最后用 `sqrt(x1*x1+x2*x2)-.05` 把两套重复场组合成 steel lattice。

表面质感来自多条链路叠加。`tex3D` 做三向投影纹理，解决 SDF 没有 UV 的问题；`bumpSurf3D` 用微小重复盒和高频正弦噪声生成函数式 bump；`doBumpMap` 再用差分把 bump 转成法线扰动。主着色还包含 AO、16 步软阴影、曲率估计和 specular，因此几何虽简单，最终呈现有工业金属的粗糙边缘和暗部层次。

黑体反射部分不要误读成真实火焰。代码只是用反射向量采样移动噪声纹理，再结合曲率送入 `blackbodyPalette`，给高曲率位置加微弱橙红 afterglow。教学上可以把它作为“物理概念启发的艺术近似”，而不是 physically based fire reflection。

### 质量审计记录

审计结论：这篇应归入 texture-dependent SDF steel lattice / triplanar-bump metal material / blackbody-inspired afterglow。它不是火焰 shader，红色主要是曲率和反射噪声驱动的艺术化热光。

教学手册中建议把 `map` 拆成三段：先 `mod(p,2.)-1.` 得到大尺度重复单元，用 `length(p.xy)`、`length(p.yz)`、`length(p.xz)` 的 smooth min 形成三轴管线；再 `mod(p,0.5)` 生成细密孔洞/边线；最后用 `sqrt(x1*x1+x2*x2)-.05` 把两套场组合。材质阶段 `tex3D` 用法线权重做三向投影，`bumpSurf3D`/`doBumpMap` 叠函数式高频 bump，AO、soft shadow、curvature 和 specular 共同给出工业金属层次。

质量边界：源码未见明确许可证，且强依赖 `iChannel0/iChannel1` 两张纹理。`blackbodyPalette` 是受黑体色启发的调色近似，不代表真实燃烧或高温辐射；知识库应把它作为“物理概念转艺术控制”的例子。
