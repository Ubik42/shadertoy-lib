# Ohanami Stipple

```yaml
id: 4tVcWR
name: Ohanami Stipple
author: fizzer
source_url: https://www.shadertoy.com/view/4tVcWR
local_folder: assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple
thumbnail: assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_stippled_ohanami_tree_buffer_paint_deep
```

## 视觉判断

画面是一棵樱花树的点描/水彩风格图像：树冠由大量半透明粉白圆点构成，树干和草地保留柔和暗部，背景像纸面或雾化天空。它不是照片滤镜，也不是单纯圆点噪声，而是先渲染一个简化 3D 樱花树场景，再在 image pass 中根据底图颜色重新“撒点”和描边。

它适合作为“把三维程序场景转成绘画风格”的案例，尤其适合理解 buffer pass 在风格化中的作用：Buffer A 负责造型和基础光照，Image pass 负责点描、纸面噪声和铅笔边缘。

原始标签包括：tree, paint, pointilism, blossom。

原始描述线索：This is a port of the code from the "Ohanami" 4kb demo；Use mouse Y to change camera tilt。

## 代码理解

这是 buffer + image + common 结构。Common 提供 hash/value noise；Buffer A raymarch 出低分辨率樱花树场景；Image pass 读取 Buffer A，把它转成点描绘画。

- GLSL 行数：220
- GLSL 字节数：6082
- 主要函数名：`hash`, `noise`, `valnoise`, `f`, `samp`, `rand`, `mainImage`
- 关键技术：SDF/raymarch 树形、空间折叠树枝、材质标志、软阴影、buffer-to-stipple 后处理、边缘暗化

### Buffer A：先生成一棵可读的树

`f(p)` 是距离场函数。它把场景拆成几类：

- 地面：用 `p.y` 加上 x 方向余弦起伏形成轻微丘陵。
- 树干/枝条：用折叠后的圆柱结构表现树枝。
- 樱花：用 `length(p) - 0.25` 这类球状团块作为花簇命中。

树枝的做法很压缩：每轮循环把坐标变换到一个分支局部空间，做 abs 折叠、向上平移、缩放，再继续生成下一级分支。这样不用显式建树，也能得到左右分叉和树冠扩张。

`col`、`col2`、`col3` 是材质/区域标志。Buffer A 在命中后根据这些标志把像素染成樱花粉、树干棕或草地绿。再用方向光、上方向补光和 shadow loop 得到基础明暗。

### Image pass：用采样点重新画一遍

Image pass 并不直接显示 Buffer A，而是在屏幕上分两层网格撒圆点：

- 大圆点负责水彩花团和大块颜色。
- 小圆点负责细节、纸面颗粒和花瓣密度。

每个格子里根据随机种子生成多个圆心，去 `samp(o)` 读取 Buffer A 对应位置的颜色，再根据亮度和随机半径画半透明圆。圆内部还有沿随机角度的高频条纹，像笔触或纸纤维。

最后，它对原图做简单边缘检测：比较当前采样和邻近采样的亮度差，把边缘乘暗，得到类似铅笔线或墨线的轮廓。输出前再加一点噪声和对比度调整，让画面更像手绘。

### 为什么它比普通 pointillism 更完整

普通点描滤镜只是把图像采样成圆点；这里的底图本身就是程序树。也就是说，它有两个可学习层次：

- 造型层：如何用距离场快速搭一棵树和地面。
- 风格层：如何把造型层重采样成点描、描边和纸面质感。

## 重写简介

Ohanami Stipple 是一个“程序樱花树 + 点描绘画后处理”的多 pass shader。Buffer A 用 SDF/raymarch 生成树、地面和基础光照；Image pass 读取这张底图，再用随机圆点、亮度驱动半透明混合、边缘暗化和纸面噪声把它重绘成樱花点描画。它的独特亮点是把 3D 场景生成和 2D 绘画风格化分成两层处理。

## 教学拆解

1. 先用一个 buffer pass 生成清晰的对象和基础光照，不急着做绘画质感。
2. 在距离函数里用折叠和缩放生成树枝层级。
3. 用材质标志区分花、树干、地面，保证底图语义清楚。
4. 在 image pass 中按网格随机撒点，从底图采样颜色。
5. 用多尺度圆点表现大色块和小颗粒。
6. 用邻域亮度差做边缘暗化，把点描变成可读的绘画。

## 可复用技巧

- 风格化 shader 可以先渲染“干净语义图”，再做绘画重采样。
- 点描圆点最好从源图采样颜色和亮度，而不是全屏随机撒。
- 多尺度 stipple 比单一半径更自然，能同时表现大花团和细颗粒。
- 边缘检测乘暗是低成本的手绘轮廓方法。
- 分支树形可以用坐标折叠近似，不一定要建真实树骨架。

## 局限

- 源码来自 4kb demo 移植，变量较压缩，可维护性不如教学代码。
- Buffer A 的树形是艺术近似，无法精确控制每根枝条。
- 点描后处理依赖源图结构；如果底图明暗不清，圆点也会失去可读性。
- 这是静态绘画风格，不适合直接做需要稳定几何边缘的交互编辑器。

## 二次复查记录

这条适合放在“先渲染语义图，再做绘画重采样”的章节。Buffer A 先用 SDF/raymarch 得到可读的樱花树、地面、材质标志和基础光照；Image pass 并不直接显示它，而是重新从 Buffer A 采样颜色，用随机圆点、笔触线和边缘暗化再画一遍。这种两层结构比直接在主 pass 里混绘画噪声更清晰。

Buffer A 的树不是骨骼模型，而是分支局部空间的折叠/缩放。`f(p)` 用全局 `col/col2/col3` 记录花、树干、地面等区域，命中后根据这些标志赋粉色、棕色、草绿色，再加方向光和 shadow loop。底图语义越稳定，后面的点描越容易保持对象可读。

Image pass 的点描是多尺度采样：两层网格、邻近 cell、多次随机圆心，从 `samp(o)` 读取源图颜色，按亮度、半径和随机笔触条纹混合。最后用邻域亮度差压暗边缘，得到铅笔轮廓。教学时可以让学习者先看 Buffer A 原图，再看点描结果，理解风格化后处理需要一个清楚的源图，而不是全屏随机效果。

## 学习地图定位

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：核心样本。

学习说明：

Ohanami Stipple 是一个“程序樱花树 + 点描绘画后处理”的多 pass shader。Buffer A 用 SDF/raymarch 生成树、地面和基础光照；Image pass 读取这张底图，再用随机圆点、亮度驱动半透明混合、边缘暗化和纸面噪声把它重绘成樱花点描画。它的独特亮点是把 3D 场景生成和 2D 绘画风格化分成两层处理。

学习要点：
- 风格化 shader 可以先在 Buffer A 渲染干净语义图，再在 Image pass 做绘画重采样，结构比把绘画噪声揉进主渲染更清晰。
- Buffer A 用折叠/缩放生成树枝层级，并用材质标志区分樱花、树干和地面，底图语义稳定后点描才会可读。
- 点描圆点从源图采样颜色和亮度，而不是全屏随机撒；这样圆点天然跟随对象明暗。
- 多尺度 stipple 能同时表达大花团、小颗粒和纸面纹理，比单一半径更接近绘画。
- 邻域亮度差乘暗是低成本手绘轮廓，适合把点描结果重新收束成可读物体。

练习方向：
- 先做一个简化 Buffer A：树干、花团、地面和背景用不同材质色输出，暂时不加点描，确认场景语义在原图里已经成立；如果底图里对象分区不清楚，后面的点描只会把问题放大。
- 逐步补树枝折叠、花簇体块和基础光照，让 Buffer A 既有对象分区也有明暗层次；建议单独输出材质 id、漫反射明度和阴影，明确点描阶段只负责重绘风格，不负责拯救构图。
- 在 Image pass 中先按随机网格撒一层大圆点，从 Buffer A 采样颜色和亮度控制半径、透明度和笔触方向；观察大点如何承担主色块，尤其是樱花团、树干和地面的边界是否仍然可读。
- 再叠一层小圆点、纸面噪声和轻微笔触条纹，比较单尺度点描、多尺度点描和纸面扰动对自然度的影响；多尺度的目标是同时保留大色块和颗粒质感，而不是简单增加噪声。
- 用邻域亮度差做边缘暗化，并把它单独输出成轮廓层；这类低成本手绘轮廓能把被点描打散的对象重新收束，尤其适合树干和花团交界。
- 做三联对照：Buffer A 原图、点描中间层、最终带边缘和纸面噪声的图；每次调整点密度或颜色时都对照三联图，防止风格化破坏场景语义。
- 扩展时尝试替换底图题材：同样的 Image pass 接山、建筑或人物底图，观察点描规则是否仍可用。这样能验证你学到的是“buffer driven stipple painting”，不是只会复刻樱花树画面。
- 最后把它总结为两层管线：Buffer A 负责 3D/程序场景的干净语义图，Image pass 负责绘画重采样、点描、纸面和轮廓。这个分层是它区别于普通点描滤镜的核心。

## 学习拆解与前端展示补充

- 增加 buffer-to-paint pipeline viewer。并排显示 Buffer A 原始语义图、材质 ID、基础光照、Image pass 大圆点、小圆点、边缘暗化和最终纸面噪声。
- 做 folded-tree-SDF inspector。展示树干/枝条折叠坐标、缩放递归、花簇球体、地面起伏、`col/col2/col3` 区域标志和 soft shadow。
- 建 stipple sampling debugger。显示两层随机网格、邻近 cell、多次圆心采样、从 `samp(o)` 读取的源图颜色、亮度控制半径和随机笔触条纹。
- 做 source-dependency comparison。把清晰底图、低对比底图、无边缘暗化、单尺度点描、多尺度点描五种状态并排，说明绘画风格化依赖底图语义。
- 前端展示建议：提供 Buffer A/final split、material-id layer、stipple dot-grid overlay、dot-size/density controls、edge-darkening toggle、paper-noise toggle、source-buffer comparison 和“程序场景重采样点描非普通照片滤镜”提示。

## 质量审计记录

审计结论：这是“先渲染语义图，再重采样为绘画”的多 pass 风格化案例，应放在 composition.style-illustration / buffer driven stipple painting 节点。它不是普通点描滤镜，而是 Buffer A 先生成可读樱花树场景，Image pass 再根据底图颜色、亮度和边缘重新绘制。

教学拆解应分两层：Buffer A 用 SDF/raymarch、折叠树枝、花簇、地面、材质标志和基础光照生成干净底图；Image pass 用两层随机网格撒大/小圆点，从 Buffer A 采样颜色和亮度，圆内叠随机笔触条纹，最后用邻域亮度差暗化边缘并加纸面噪声。这个结构说明绘画风格化要先保证对象语义清楚，再做点描和轮廓。

质量边界：树形来自 4kb demo 压缩写法，枝条不可精确控制；风格化强依赖底图明暗。手册中应给出 Buffer A 原图和最终点描对照。
