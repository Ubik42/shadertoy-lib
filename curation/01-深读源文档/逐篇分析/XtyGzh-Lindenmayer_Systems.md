# Lindenmayer Systems

```yaml
id: XtyGzh
name: Lindenmayer Systems
author: sillsm
source_url: https://www.shadertoy.com/view/XtyGzh
local_folder: assets/love-top-1000/000151-XtyGzh-Lindenmayer_Systems
thumbnail: assets/love-top-1000/000151-XtyGzh-Lindenmayer_Systems/thumbnail.jpg
render_sample: artifacts/render-samples/XtyGzh-Lindenmayer_Systems.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习 L-system、IFS 路径展开、2D SDF 图形和风吹枝条动画。

## 视觉理解

本地截图显示三棵白色分形树排列在黑色背景上。左、中、右三棵树使用不同的分支规则：左侧更像开阔树冠，中间枝叶更密，右侧更偏干枯的斜向枝条。画面没有地面、天空或体积效果，核心是 2D L-system / IFS 树形距离场的可视化。

它适合归入 patterns-geometry、shader-fundamentals、fractal-folding 和 water-terrain-nature 中的植被子类。草稿里把它归到体积渲染和音频响应是不准确的，源码没有音频输入，也没有体积积分。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。源码用 2D 齐次矩阵 `Rot` 和 `Disp` 表示旋转与平移，用 `sdCappedCylinder` 绘制枝条段。`left`、`center`、`right` 分别实现三套 bracketed OL-system 风格的树形规则。

每棵树不是递归函数，而是把路径编号 `c` 解释成 n 叉树路径。内层循环逐级计算当前分支要走哪个 rule，并把采样点反向变换到对应局部坐标，再对一段 capped cylinder 求距离。`iTime` 进入部分旋转矩阵，给分支添加 breeze 摆动。为了节省计算，每一级用线段附近的粗 bounding noodle 做 early bail out。

`mainImage` 把 UV 放大后分别采样三棵树的距离场，取最小距离，再用 `clamp(d, 0, .04)` 把距离转成白色枝条覆盖率。没有真实厚度光照，视觉边缘主要来自距离场抗锯齿。

### 教学拆解建议

- 补“递归 L-system -> 固定循环路径编号”的转换示意。
- 和自然树/体积植被案例分开分类，避免误认为完整植物渲染。
- 后续可做交互版，让前端调整角度、层级和 wind 参数。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：教程样本。

学习说明：

Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习 L-system、IFS 路径展开、2D SDF 图形和风吹枝条动画。

学习要点：
- 这篇是 L-system 形式文法在 GLSL 固定循环中的 2D SDF 表达，不是自然树材质或体积植被。
- GLSL 里不依赖递归，源码把整数路径编号解释成 n 叉树中的一条分支路径。
- 内层循环逐级选择产生式，并用 `Rot/Disp` 的反向变换把采样点送入当前枝条局部空间。
- `sdCappedCylinder` 是每条枝干的基础 2D SDF，三棵树只是三套规则的可视化对比。
- `iTime` 只改变局部分支旋转，能得到轻微风动但不破坏整体文法结构。
- 每级使用粗 noodle bounding 做 early bail out，否则固定循环枚举高层级分支会非常贵。
- 源码 MIT，适合作为可复写的 L-system shader 基础模板。

练习方向：
- 第一阶段先离线写 L-system。用 CPU/伪代码列出公理、产生式、分支栈、转向角、线段序列和每级枝长衰减，画出一棵递归树；这一步给后续 shader 固定循环一个可校验参照。
- 第二阶段把递归改成路径编号。把整数路径解释成 n 叉树中的一条分支选择序列，列出路径编号到左/中/右分支的映射表，理解 GLSL 中如何用循环枚举递归结构。
- 第三阶段实现单条枝干 SDF。写 `Rot/Disp` 的反向变换，把采样点送回当前枝条局部空间，用 capped cylinder 距离画一段枝干，并输出局部坐标、距离和层级颜色。
- 第四阶段逐级展开树。增加路径枚举层级，把每一级分支用不同颜色显示，观察枝条是否断裂、是否重叠、是否出现错误镜像；此时先不加风动和材质。
- 第五阶段比较三套产生式。把 left/center/right 三棵树并排显示，只改变产生式、角度和枝长衰减，记录树冠外轮廓差异如何从形式文法中出现。
- 第六阶段加入 early bail out。用粗 noodle bounding 或包围距离提前跳出，比较关闭剪枝、保守剪枝和激进剪枝三种版本的性能、漏画断枝和边界误差。
- 第七阶段加入风动。让 `iTime` 只影响局部分支旋转或末端摆动，检查风动是否破坏文法层级；好的练习应能保持树干稳定、末端轻微摆动。
- 第八阶段做教学交互版。暴露层级、角度、枝长衰减、枝宽衰减、风幅度和规则选择，最终写清它是 MIT 的 2D 形式文法/SDF 树模板，不是自然树叶、材质或体积植被系统。

## 其他信息

### 可复用技巧

- 用整数路径编号替代递归，可以在 GLSL 固定循环里遍历 L-system 分支。
- 把分支变换写成矩阵组合，规则更接近形式文法。
- capped cylinder 是画树枝、藤蔓、线稿结构的基础 2D SDF。
- 对分支段做 early bail out，能让高层级树形在片元里保持可运行。
- `iTime` 只改局部分支旋转，就能产生轻微风动而不破坏整体结构。

### 局限

- 这是黑底白线的算法展示，不包含树叶材质、树干纹理、光照或场景融合。
- Bounding volume 注释也说明优化并不精确，复杂规则扩展后可能有性能问题。
- 只展示三套固定规则，没有交互式改写公理或产生式。
- 本条目已完成源码和本地截图复核，源码声明 MIT 许可证。

### 复核证据

- 本地截图：`artifacts/render-samples/XtyGzh-Lindenmayer_Systems.png`
- 本地源码：`assets/love-top-1000/000151-XtyGzh-Lindenmayer_Systems/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇应放在“形式文法/L-system 的 shader 化表达”里。它不是体积树、也不是噪声植被，而是把 L-system 分支规则转换成固定循环可执行的 2D 距离场。`left`、`center`、`right` 三个函数代表三套规则，每条枝干都用 `sdCappedCylinder` 画成线段。

最值得教学的是“路径编号替代递归”。GLSL 里递归不可用，源码把整数 `count` 解释成一条 n 叉树路径：内层循环逐级判断当前层选择哪个产生式，并把采样点通过 `Rot`、`Disp` 反向变换到分支局部坐标，再测一段 capped cylinder 的距离。这样形式文法的展开被转成了大量固定路径的枚举。

这篇也适合讲优化边界。每一级会用线段附近的粗 noodle bounding 做 early bail out，否则三棵树、百级路径会非常贵。视觉上它只是黑底白线，但算法上包含 L-system、矩阵变换、2D SDF 和性能剪枝，是很好的基础教学样本。

### 质量审计记录

审计结论：这是 L-system 形式文法在 GLSL 固定循环中的 2D SDF 表达，源码为 MIT。它应放在程序化几何基础课，而不是自然植被或体积渲染章节。

教学拆解应以“递归不可用时如何展开”为核心：整数路径编号表示 n 叉树中的一条分支，循环逐级选择产生式，并用 `Rot/Disp` 的反向变换把采样点送入当前枝条局部空间，最后用 capped cylinder 距离画线段。三棵树只是三套规则的可视化对比。

质量边界：画面是黑底白线算法展示，没有树叶、材质、光照和场景融合；early bail out 也只是粗剪枝。手册中应补递归 L-system 到固定循环枚举的流程图。
