# Waterfall - Procedural GFX

```yaml
id: ts2cWD
name: Waterfall - Procedural GFX
author: NuSan
source_url: https://www.shadertoy.com/view/ts2cWD
local_folder: assets/love-top-1000/000180-ts2cWD-Waterfall_-_Procedural_GFX
render_sample: artifacts/render-samples/ts2cWD-Waterfall_-_Procedural_GFX.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。

## 视觉理解

截图是黑白/棕褐色的 Escher《Waterfall》风格建筑：高架水渠、房屋、塔楼、水车和阶梯构成不可能几何。画面带有 executable graphics / 手绘版画的噪声笔触，颜色很克制，重点在结构和线稿质感。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f更新渐进缓冲(像素, 上一帧):
    累积值 = 上一帧像素；首帧则为零
    如果 鼠标按下 或 历史分辨率不匹配: 累积值 = 零
    当前水平带 = f向下取整(像素Y * 10 / 高度)
    如果 帧号模10 等于 当前水平带:
        [1] 为该像素建立固定正交相机和亚像素随机射线
        [2] 用水渠、房屋、水车、瀑布、楼梯、前后景模块求组合距离场
        [3] 最多做 4 次“步进命中、法线、阴影、粗糙反射”的 bounce
        [4] 以三向投影笔触把连续照明转成版画颗粒
        累积值 += (本次RGB, 1)
    如果 像素为 (0,0): 存储当前分辨率
    输出累积值

函数 f显示平均图(像素, BufferA):
    样本 = f采样BufferA(像素)
    [5] 输出 样本.rgb / 样本.a
```

### 逻辑梳理

1. 只有 Buffer A 和 Image 两个 Pass。Buffer A 的 iChannel0 是自身上一帧，保存 RGB 累加和 alpha 样本数；Image 只读取该 buffer 并相除。
2. Buffer A 用 frag.y 把画面分成 10 条水平带。第 n 帧只更新 n mod 10 对应的一条带，因此一个普通像素每 10 帧增加一次样本，而不是每帧都重跑昂贵场景。
3. 鼠标状态 iMouse.z>0.5 或历史像素 (0,0).y 与当前高度不同会清空累积。源码注释写“middle mouse”，实现实际只判断按下状态，并未区分中键。像素 (0,0) 最后被 iResolution.xyxy 覆盖，专作元数据而非图像样本。
4. 相机位置固定为 (50,-40,-50)，看向 (0,-4,0)，投影使用正交偏移；每个样本只给方向加入约 0.3/iResolution.y 的圆盘抖动。abs(uv.x)>=0.43 的侧边不渲染场景，但当前带仍累加一个黑样本，形成留白边界。
5. map 把 path、hou1、wheel、water、stair、back、fore 等模块以 min/max 组合。水渠连续三次 xz 旋转和平移，近远房屋沿视线方向复制并裁切，几何只需在这一固定镜头下拼成 Escher 式闭环。
6. 每个 bounce 先 trace，再按方向光和 shadow 求亮度，随后把反射方向与随机单位向量混合成 rough=1 的漫反射式新方向；Fresnel 项不断缩小 alpha。首次命中还做边缘检测和远背景分类。
7. 亮度经过 samp 的三向投影噪声笔触、棕褐到白色调映射后累加。Image 的 value.xyz/value.w 让同一像素随样本数增长逐步收敛；它不做额外 tone mapping，也没有保护 value.w=0 的显式分支。

### 关键算法

**1. 十带渐进采样协议。** 当前带号是 int(frag.y*10/iResolution.y)，只有 iFrame%10 与之相等才新增 vec4(rgb,1)。历史因此同时承担颜色和计数；重置必须让二者一起归零。每条带每 10 帧更新一次，完整画面获得 N 个样本至少需要约 10N 帧。短时间看到的带状收敛是协议本身，不是丢帧。

**2. 固定视角的模块化距离场。** map 每次同时评估建筑主体、水渠、两份 hou1、轮、两份水、前后景与两组楼梯。pathpart 先做盒体，再用 cutplane 和随机 blend 改裁切；path 连续三次 p.xz=-p.zx+vec2(5,-5) 拼出四段递降水渠，并以 -waterpath 挖槽。输入是世界点，输出近似距离；大量 Chebyshev box、缩放和裁切使它更适合本镜头步进，不保证全局严格 SDF。

**3. 有上限的 sphere tracing、阴影与 bounce。** trace 最多 100 步，每步 p+=r*d；d<0.001 视为命中，d>100 或满 100 步停止。无论停止原因，随后都以 6 次 map 采样估法线。shadow 最多 50 步，在 d<0.1 时遮蔽、累计距离 dd>20 时结束。主循环固定最多 4 bounce，若 length(s)>200 则写天空并提前退出。最坏路径约为 4*(100+6+50)+2=626 次 map 调用；gotclose/gotfar 是单像素全局状态，bounce 间不重置。

**4. 三向投影版画笔触。** samp 对 10 个灰度阈值层逐层相乘；每层调用一次 10 octave 的 noise21。主流程对 finalp 的 zy、zx、xy 各调用一次 samp，再按 abs(finaln) 归一化权重混合，因此活跃场景像素额外执行 3*10*10=300 次噪声 octave。它改变的是照明覆盖，不是几何。删除这一步后建筑和不可能构图仍完整，但画面会从颗粒版画变成平滑灰度渲染。

**5. RGB/计数归一化。** Buffer A 的 alpha 不是透明度，而是该像素累计样本数；Image 执行 value.xyz/value.w。只清 RGB、不清 alpha 会让重启后画面偏暗，只清 alpha 则会过曝。尚未获得样本的像素存在除零风险，依赖分带首轮很快填满及运行时浮点表现。

### 难点效果怎样形成

- **视觉悖论层。** 不可能水渠来自固定正交相机、四段旋转水渠、近远房屋复制和裁切共同配准。把相机改成透视或横移后，水渠端点和远房屋不再对齐，版画笔触仍在，但“循环瀑布”立即露馅。
- **空间可读性层。** 最多四次粗糙反射、方向光、50 步硬阴影与首命中边缘检测分开了水面、墙面和深槽。把 bounce 降为 1，主体轮廓仍成立，但水面和暗部的回光层次减少；删 shadow 则桥柱和房屋更难从同色结构中分开。
- **印刷质感层。** samp 把连续亮度拆成方向略有差异的十级噪声笔触，最后的棕褐映射强化旧版画感。以 newcol=1 替换笔触后可验证：几何、阴影和渐进抗噪仍工作，只失去纸面颗粒与交叉排线。
- **时间收敛层。** 亚像素方向抖动和每带历史平均共同消除噪声。禁用自反馈时，每条带每 10 帧被新样本覆盖，画面会持续闪烁且不同带处于不同随机状态；保留反馈但把带数改为 1 会更快全屏更新，却把最重的距离场成本集中到每一帧。

## 其他信息

### 可复用技巧

- 复杂静态插画可以用 buffer 分 tile 渐进渲染，降低单帧压力。
- 不可能几何依赖相机视角，SDF 模块可以在世界中“作弊”复制和裁切。
- 手绘/版画质感可以在照明值后加三向投影噪声 stroke，而不是建真实笔触几何。
- Image pass 只做累积平均，让 Buffer A 保持所有采样和清空逻辑。

### 局限

- 构图与固定相机强绑定，移动相机后不可能几何会露馅。
- SDF 参数大量手调，模块复用成本高。
- 渐进 tile 渲染意味着短时间预览会有噪声和未收敛区域。

### 二次复查记录

这篇应放在“procedural illustration / SDF 插画构图”的章节，而不是自然瀑布章节。它借 Escher《Waterfall》的主题，真正展示的是如何用程序几何、固定视角欺骗和渐进采样做一张 4k intro 式版画插图。画面里的瀑布只是结构元素之一，核心是不可移动相机下的视觉悖论。

几何层被拆成多个 SDF 模块。`pathpart()`、`pathtop()`、`waterpath()`、`path()` 负责高架水渠和顶部结构，其中反复的 `p.xz=-p.zx+...` 旋转/平移让水渠在固定视角下形成不可能循环；`hou1()` 生成房屋，`wheel()` 生成水车，`water()` 生成瀑布/水流，`stair()`、`back()`、`fore()` 填补背景、阶梯和前景。`map()` 把这些模块合并，并通过裁切和复制制造远近错觉。

渲染层不是一次性实时输出。Buffer A 每帧只更新 10 个横向 tile 中的一个，把颜色和 sample count 累积在自反馈 buffer 里；Image pass 只做 `value.xyz/value.w` 平均显示。这样复杂 SDF、反射 bounce、阴影和噪声线稿可以分摊到多帧，类似小型离线绘制。

版画质感来自后段处理。`normal()` 用 6 次采样估算法线，`shadow()` 做遮挡；主循环最多 4 次反射 bounce，并在照明后用 `samp()` 的多方向噪声 stroke 把连续灰度变成黑白/棕褐颗粒笔触。最终图像不是物理材质真实，而是故意靠线稿、噪声和固定构图读成手绘建筑。

手册中可把它和 `Raymarching - Primitives`、`ED-209` 区分：那些是几何/角色建模样本，本篇是“视角绑定的程序插画”。复用时应先确定最终镜头，再反推 SDF 模块和裁切，不能按自由摄像机 3D 场景来设计。

### 质量审计记录

审计结论：这篇应归入 progressive procedural illustration / Escher-style impossible architecture / SDF composition with stroke rendering。它是固定视角程序插画，不是自然瀑布模拟或自由摄像机 3D 场景。

教学手册中建议按生产方式讲：Buffer A 分 10 个横向 tile 渐进采样并自反馈累积，Image 只做 `value.xyz/value.w` 平均显示；几何由 `pathpart/path/waterpath/pathtop` 的水渠、`hou1` 房屋、`wheel` 水车、`water` 瀑布、`stair/back/fore` 背景前景组合。主循环最多 4 次反射 bounce，再用 `samp` 的多方向噪声 stroke 把连续照明变成黑白/棕褐版画笔触。

质量边界：源码未见明确许可证。它的“不可能几何”强绑定固定相机和裁切作弊，移动相机会露馅；渐进 tile 渲染意味着短时间预览会有未收敛区域。知识库应把它放在 procedural illustration，而不是 water/fluid。
