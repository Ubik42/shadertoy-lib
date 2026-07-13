# Plants growing from nowhere

```yaml
id: cdVXDK
name: Plants growing from nowhere
author: sukupaper
source_url: https://www.shadertoy.com/view/cdVXDK
local_folder: assets/love-top-1000/000183-cdVXDK-Plants_growing_from_nowhere
render_sample: artifacts/render-samples/cdVXDK-Plants_growing_from_nowhere.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 log-spherical 映射生成螺旋植物的单 pass raymarch shader。它把局部花瓣 SDF 放进对数极坐标重复域中，让叶片/花瓣沿空间螺旋自然生长出来。

## 视觉理解

截图是浅粉背景上的红蓝植物螺旋。叶片和花瓣沿几条空间螺旋向中心收束，远近层次由大小、透明感和雾化处理表现出来，整体像抽象花藤或纸片植物装置。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。几何核心在 `df`：它对输入点进行多次坐标换轴，然后转到 `log(r), atan, z/r` 组成的 log-spherical / polar-like 空间。这里的 `e`、`f` 坐标再做周期重复，从而把平面条带卷成螺旋植物路径。

`petalDcp` 和 `petal` 构造单个花瓣截面，`repRot` 把二维坐标按角度重复，`flower` 生成旋转花瓣组。`df` 同时计算细茎 `dd` 和花瓣 `ee`，用 `opSmoothUnion` 与 `min` 合成，并用全局材质标记 `m` 区分红色花瓣和蓝白叶片。`rm` 最多 500 步 sphere tracing，命中后用差分法线和单个方向光着色。

### 教学拆解建议

- 标签建议：log-polar domain、螺旋重复、花瓣 SDF、smooth union、材质标记、空间变换造型。
- 可在手册中画出局部花瓣如何被映射到对数极坐标螺旋。
- 应提示高步数和 repetition discontinuity，避免作为稳健生产植物系统引用。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染。难度 4，定位：核心样本。

学习说明：

一个用 log-spherical 映射生成螺旋植物的单 pass raymarch shader。它把局部花瓣 SDF 放进对数极坐标重复域中，让叶片/花瓣沿空间螺旋自然生长出来。

学习要点：
- 这篇是 log-polar/log-spherical domain repetition 的坐标造型案例，不是 L-system 或真实植物生长。
- `df` 把空间点换轴、旋转后转入 `vec3(log(r), atan(p.x,p.y), p.z/r)`，让普通重复域卷成向中心收束的螺旋路径。
- `log(r)` 控制尺度压缩，`atan` 控制环绕方向，`p.z/r` 把高度和半径耦合成空间螺旋。
- `petalDcp/petal/flower` 是相对简单的局部花瓣 SDF，复杂感主要来自 domain mapping。
- `repRot` 做角向重复，`opSmoothUnion/min` 组合细茎和花瓣，形成红蓝植物装置感。
- 全局材质标记 `m` 区分红色花瓣和蓝白枝叶，低代码有效但扩展时应改成显式材质返回。
- 作者提示 domain repetition discontinuity，高步数和 sky 混合用于掩盖不连续与终止问题。

练习方向：
- 第一阶段先在 2D 中可视化 `log(r)` 与 `atan`。画出对数极坐标网格、半径压缩曲线、角度切线和半径过小时的数值保护；先理解中心尺度为什么会被压缩。
- 第二阶段写局部花瓣 SDF。暂时不做螺旋映射，只在普通空间里验证花瓣截面、厚度、尖端、smooth union 半径和局部坐标；把复杂度先留在局部 primitive 内。
- 第三阶段把花瓣放入 log-spherical 域。将空间点转换到 `vec3(log(r), atan(p.x,p.y), p.z/r)`，输出变换前坐标、变换后坐标、repeat cell id 和局部位置，观察平面花瓣如何卷成空间螺旋。
- 第四阶段加入角向重复和茎。用 `repRot` 做角向重复，再加入细茎、花瓣 smooth union 和蓝白枝叶；分别调试红色花瓣、蓝白枝叶、茎的距离场和材质 id。
- 第五阶段改写材质返回。把全局材质标记 `m` 改成显式返回 `distance + materialId + localUv`，记录这种重构如何让复杂 domain mapping 代码更可维护。
- 第六阶段故意放大 discontinuity。增加 repetition discontinuity、过小半径、过强扭曲和低步数，观察裂缝、跳变和终止问题；再用 sky color/fog 混合隐藏，理解这个技巧的边界和 500 步上限成本。
- 第七阶段做坐标域迁移。把花瓣换成鳞片、羽毛、晶片或管线，保持 log-polar/log-spherical repetition，观察“植物感”其实来自局部 primitive 与坐标域共同作用。
- 最后把它明确写作 log-polar domain repetition 造型，不是 L-system、粒子生长或真实植物模拟；学习重点是坐标域如何制造复杂结构。

### 学习拆解与前端展示补充

- 增加 log-spherical domain viewer。显示原始空间点、换轴/旋转后的坐标、`log(r)`、`atan`、`p.z/r`、repeat cell id 和中心尺度压缩。
- 做 local-petal-to-spiral mapping。对比普通局部花瓣 SDF、`repRot` 角向重复、log-polar 域重复和最终空间螺旋植物路径。
- 建 material-return refactor panel。展示全局材质标记 `m`、红色花瓣、蓝白枝叶、细茎距离和改写为 `distance + materialId + localUv` 的维护优势。
- 做 discontinuity-and-step-cost lab。放大 domain repetition discontinuity、低步数、高步数 500、sky/fog 掩盖和不同视角下的裂缝边界。
- 前端展示建议：提供 coordinate-domain transform overlay、petal/stem distance split、spiral repeat cell debug、material-id toggles、discontinuity warning view、step-count performance meter、license-unknown badge 和“log-polar 坐标造型非真实植物生长/L-system”提示。

## 其他信息

### 可复用技巧

- `log(r)` 加 `atan` 的坐标域适合做“向中心无限卷入”的植物/花纹。
- 花瓣可以先写在简单局部坐标里，再通过 repetition 映射到复杂路径。
- 用全局材质标记记录最近 primitive 类型，能在低代码量 shader 中完成双色着色。
- 远处混回 sky color 可以隐藏 raymarch 终止和重复域断裂。

### 局限

- 作者说明存在 domain repetition discontinuity，局部会有不连续。
- 500 步上限偏高，复杂视角可能成本明显。
- 材质和光照很简化，重点是形状映射而非植物真实结构。

### 二次复查记录

这条应归入“坐标域变换生成有机结构”章节。`df` 的关键是把空间点换轴、旋转后转入 `vec3(log(r), atan(p.x,p.y), p.z/r)` 这种对数极坐标域。`log(r)` 让靠近中心的尺度压缩，`atan` 给出环绕方向，`p.z/r` 把高度与半径耦合，最终普通重复条带会变成向中心卷入的空间螺旋。

局部 primitive 其实很简单。`petalDcp` 构造花瓣截面，`repRot` 做角向重复，`flower` 把局部花瓣组放进重复域；同一个 `df` 同时生成细茎 `dd` 和花瓣 `ee`，并通过全局材质标记 `m` 决定命中后是红色花瓣还是蓝白枝叶。复杂感主要来自 domain mapping，不来自复杂 SDF primitive。

教学时应把它和 L-system 或粒子生长区分开。它不是模拟植物生长，而是用数学坐标变换把一个局部形状复制到螺旋域里，所以“growing”是视觉解释。这个案例适合放在空间扭曲/重复章节，帮助学习者理解坐标域比 primitive 本身更能决定造型。

### 质量审计记录

审计结论：这篇应归入 log-polar domain repetition / spiral plant-like SDF composition / coordinate-transform modeling。它是坐标域造型案例，不是 L-system、粒子生长或真实植物模拟。

教学手册中建议把主线压到 `df`：空间点多次换轴旋转后转入 `vec3(log(r), atan(p.x,p.y), p.z/r)`，普通重复域因此变成向中心卷入的螺旋路径。局部花瓣仍由 `petalDcp/petal/flower` 这类简单 SDF 生成，`repRot` 负责角向重复，`opSmoothUnion` 与 `min` 负责茎和花瓣合成，全局材质标记 `m` 决定红蓝着色。

质量边界：源码未见明确许可证。作者说明存在 domain repetition discontinuity，且 raymarch 上限 500 步，说明它依赖手调数学域和视角隐藏瑕疵。知识库应强调“坐标变换决定复杂度”，避免把它归到植物生态、过程生长或可交互建模系统。
