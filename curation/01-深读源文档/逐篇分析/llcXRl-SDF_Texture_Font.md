# SDF Texture Font

```yaml
id: llcXRl
name: SDF Texture Font
author: otaviogood
source_url: https://www.shadertoy.com/view/llcXRl
local_folder: assets/love-top-1000/000114-llcXRl-SDF_Texture_Font
thumbnail: assets/love-top-1000/000114-llcXRl-SDF_Texture_Font/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_texture_font_cc0
```

## 简介

一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学习样例。

## 视觉理解

画面是一个 SDF 字体纹理演示：一整页字符图集先在屏幕上短暂显示，随后转成三维场景中的厚字体/符号墙，中间用黄色字拼出 `TexFont`。整体像把 UI 字体 atlas 当成可 raymarch 的实体材料来展示，而不是普通 2D 文本贴图。

原始标签包括：font, texfont, fontpage。原始描述说明它演示新的 font texture 用法。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f采样字体距离图集(局部字符坐标):
    字符格 = f取整(局部字符坐标 + 0.5)
    如果 字符格位于中央行负3到正3:
        字符格 = f改写为拼出TexFont的七个图集地址()
    图集坐标 = f把字符格与格内小数映射到16乘16图集()
    [1] 返回 f以强负LOD偏置采样RGBA字体纹理(图集坐标)

函数 f场景距离(世界点):
    字体距离 = f采样字体距离图集(世界点.xy).alpha - 0.5 + 1/256
    厚度裁剪距离 = f盒SDF(世界点, 半径=(5.5,3.5,0.25))
    [2] 返回 f取两距离较大者并携带来源材质(字体距离, 厚度裁剪距离)

函数 f渲染字体像素(像素, 字体图集, 环境立方体, 时间):
    相机 = f在半径6.25上按sin(0.5*时间)摆动并看向原点()
    射线 = f由屏幕坐标与四面三维相机基建立()
    行进距离 = 0.05
    [3] 最多循环160次:
        采样点 = 相机位置 + 行进距离 * 射线方向
        距离材质 = f场景距离(采样点)
        行进距离 += 距离材质.距离
        如果 行进距离大于16 或 距离绝对值小于1/16384: 结束循环
    如果 行进距离不大于16:
        [4] 法线 = f用场景距离六次中心差分(采样点)
        如果 材质来自字体边缘:
            法线 = f用字体图集GB梯度替换xy并加微小z()
        颜色 = f按普通字符或中央TexFont选择蓝灰或黄色()
        颜色 = f乘天光并叠加一次立方体反射(颜色, 法线, 射线)
    否则:
        颜色 = f采样一次立方体背景(射线)
    [5] 图集预览 = f采样字体纹理R通道(像素/分辨率)
    颜色 = f按钳制(0.9-0.3*时间)混合图集预览(颜色, 图集预览)
    返回 (f平方根伽马(颜色), 1)
```

### 逻辑梳理

1. 唯一的 Image pass 使用 `iChannel0` 的 16×16 字体 atlas 和 `iChannel1` cubemap。字体资源的 R 是抗锯齿 coverage，G/B 是距离场 x/y 梯度，A 是低精度 distance field。
2. `SampleFontTex()` 先把世界 xy 解释为字符格和格内坐标；中央 y=0、x=-3..3 的七格被重映射到 T/e/x/F/o/n/t，其他格直接对应 Latin-1 图集位置。
3. `DistanceToObject()` 把 alpha 减 0.5 得到二维字形距离，再与半尺寸 `(5.5,3.5,0.25)` 的 box 取最大值，相当于字形柱与厚盒求交，既裁出字墙范围也给它 z 厚度。
4. 相机在 xz 平面小幅摆动，每像素最多 160 次 sphere tracing；行进超过 16 或当前距离绝对值小于 `1/16384` 时停止，命中后再恢复表面法线和材质。
5. 普通中心差分法线用于正背面和盒边；当较大距离来自字体场时，代码改用 atlas 的 G/B 梯度，让低精度 alpha 距离场的字形侧边高光更平滑。
6. 命中材质用蓝灰或中央黄色，天光按法线 y 调制，再叠 cubemap 反射；开头约 3 秒把 R coverage 的整张 atlas 渐隐叠在三维结果上，最后以平方根做近似 gamma。

### 关键算法

**1. 一张 RGBA atlas 同时提供显示、距离和导数。** `SampleFontTex()` 对目标纹理使用 `texture(...,-100.0)`，意图强制高分辨率层，随后加 `1e-9` 到 alpha 规避部分 GPU 的零值问题。R 只用于结尾二维预览，A 进入每次场查询，G/B 只在字体边缘命中后读取。中央七格的 UV 改写只改变字符选择，不改变格内局部坐标。

**2. max 交集把二维字形变成有限厚度几何。** 字体场是 `A-0.5+1/256`，盒场是标准 `sdBox(p,(5.5,3.5,0.25))`；`max(letter,box)` 同时要求点位于字形和盒内部。返回的 y 分量记录哪个距离占主导：0 表示字体轮廓，1 表示盒面。该 alpha 场精度有限，且字符 tile 之间不连续，所以它不是跨整面字墙严格连续的高精度 SDF。

**3. 主追踪的预算和命中复核存在边界。** 循环最多调用 `DistanceToObject()` 160 次，从 t=0.05 开始，先记录 `pos` 再执行 `t+=distance`；`abs(distance)<1/16384` 或 `t>16` 退出。循环后只检查 `t<=16` 就进入着色，若恰好耗尽 160 步但未达到阈值，源码没有最终命中复核，会把最后采样当作表面。由于 atlas tile 边界不连续，斜射线也可能跨过字形边缘并产生作者注释所述伪影。

**4. 空间差分与纹理梯度按表面来源切换。** 默认法线对 x/y/z 各做正负偏移，共 6 次 `DistanceToObject()`。当 `distAndMat.y==0` 时再采样一次字体纹理，以 `-vec3(-G,B,0.0001)` 替换梯度；微小 z 和 `1e-9` 防止归一化零向量。这样侧边轮廓直接使用预计算导数，正背面和裁剪盒仍保留三维差分法线。

**5. 启动预览是独立教学层。** 最终还采样一次字体 R 通道，并以 `saturate(0.9-0.3*iTime)` 混合：0 秒权重 0.9，3 秒后归零。它不参与几何、材质或法线。每个命中像素另有一次 cubemap 反射采样，未命中像素则只用 cubemap 背景；删除启动预览不会改变三维字墙。

### 难点效果怎样形成

三维字体并非网格挤出：alpha distance field 给 xy 轮廓，z 向薄盒给厚度，`max` 把两者交成有限字柱；材质来源又决定使用六次空间差分还是预存 G/B 梯度。相机斜摆与暖色 cubemap 反射把法线质量暴露出来，中央 UV 重映射和黄色前后面让 “TexFont” 从整面字符墙中可读。

可验证地把 `cropBox` 的 z 半径从 0.25 改大，字形平面轮廓与图集梯度不变，只会加厚侧壁并延长斜射线行程；把边缘法线分支删除，几何和材质仍在，但字形侧边高光更容易显出 alpha 精度和过滤噪声；删掉末尾 R 通道混合，首帧立即显示完整三维场景，160 步追踪、反射和黄色 “TexFont” 均不受影响。

## 其他信息

### 可复用技巧

- 字体 atlas 可以同时存储 coverage、distance 和梯度，分别服务 2D 显示、3D raymarch 和 normal 修正。
- 用 SDF 与 box 求交可以快速得到有厚度的挤出文字。
- 对字体边缘用纹理梯度替代空间差分 normal，可以减少低精度距离场带来的毛边。
- 第一秒展示 atlas，随后展示三维效果，是很适合教学/调试的呈现节奏。

### 局限

- 字符格之间的距离场不连续，斜角观察时会出现边缘伪影。
- 示例固定为 16x16 atlas 和 Latin-1/常用符号集合，换字体资源时要同步调整索引。
- 授权为 CC0，适合复用代码思想和本地实验，但仍应保留来源记录。

### 二次复查记录

### 学习定位

这个 shader 应该放在“SDF 字体纹理 / 字体 atlas 进入 3D raymarch”这一类。它不是普通 2D 字体显示，而是把字体纹理的 alpha distance field 当成三维距离函数，并用 G/B 梯度修正字体边缘法线。

### 源码确认

源码注释明确说明：R 通道是普通抗锯齿字体，G/B 是 distance field 的 x/y 梯度，A 是 distance field。`SampleFontTex(uv)` 负责 16x16 atlas 采样，并把中间一行字符替换成 `TexFont`。`DistanceToObject(p)` 读取 alpha 距离场，再和厚度 box 做交集，形成可 march 的挤出字体。

`RayTrace` 最多 march 160 步。命中后先用 `DistanceToObject` 的空间差分求法线；如果材质标记处在字体边缘，则读取 `SampleFontTex(pos.xy)` 的 G/B 梯度替换法线，让低精度距离场侧面更平滑。材质上普通字符偏蓝灰，中间 `TexFont` 为黄色，cubemap 提供反射。

### 和相邻案例的区别

它和 `Easy Text in Shaders`、`Sprite Sheet Text Rendering` 都属于字体主题，但这条强调字体纹理作为几何距离场；前两者强调文本书写与 SDF 字形 mask。它适合放在“字体从 2D UI 到 3D 几何”的桥接位置。

### 学习建议

读它时先看第一秒 atlas 展示，再看三维字墙。复用时要注意字符格之间 distance field 不连续，斜视角可能露出伪影；如果要做高质量字墙，需要在字符边界或 atlas tile 边界处理 marching 连续性。

### 质量审计记录

- 分类确认：保持在 `systems.shader-app-game-ui` 下合理，教学书里应细分为“SDF 字体纹理 / 字体 atlas 几何化”。它不是普通 2D 文本渲染。
- 技术可信度：现有分析准确引用了纹理通道含义、`SampleFontTex`、`DistanceToObject`、厚度 box 和 G/B 梯度法线修正。需要继续标明 tile 不连续带来的斜角伪影。
- 学习价值：适合作为字体章节里的中高级桥接案例。它让读者看到同一张 font atlas 可以服务 coverage、distance field、normal 修正和 3D 挤出文字。
- 对照关系：可和 `Easy Text in Shaders`、`Sprite Sheet Text Rendering`、`Numbers` 对照。它负责讲“字体纹理作为三维距离场”，其它条目负责讲宏文本、sprite atlas 文本或纯程序数字。

### 原教学材料（迁移保留）

#### 教学拆解建议

- 用本地 viewer 做一组截图：atlas 初始展示、三维字墙、斜角边缘伪影。
- 把它和普通 bitmap 字体、MSDF 字体条目做对比，整理“字体在 shader 中的三种用法”。
- 检查前端索引是否能按 `font`、`SDF`、`distance field text` 检索到该条。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学习样例。

学习要点：
- 字体 atlas 可以同时存储 coverage、distance 和梯度，分别服务 2D 显示、3D raymarch 和 normal 修正。
- 用 SDF 与 box 求交可以快速得到有厚度的挤出文字。
- 对字体边缘用纹理梯度替代空间差分 normal，可以减少低精度距离场带来的毛边。
- 第一秒展示 atlas，随后展示三维效果，是很适合教学/调试的呈现节奏。

练习方向：
- 第一阶段先显示 font atlas。分别查看 R 覆盖、A distance field、G/B 梯度三个通道，并用 false color 标出字形边界、padding 和格子边；确认同一资源同时服务显示、距离和法线修正。
- 第二阶段做 2D 字符预览。只用 coverage/distance 在平面上画一个字符、描边、阴影和 scale 测试；先验证 atlas 采样、字符坐标和 padding。
- 第三阶段把字符转成 3D 距离。用 alpha distance field 与厚度 box 相交，做单字符挤出体，输出局部距离、厚度、正面/侧面 id 和命中点；确认 2D 字体进入 raymarch 几何。
- 第四阶段对比法线策略。分别用空间差分 normal 和 G/B 纹理梯度 normal，观察字体边缘毛边、斜角高光、低精度距离场伪影和梯度通道的改善。
- 第五阶段测试斜角和 atlas 边界。把相机转到斜角，专门观察字符格 distance field 不连续、tile 边界、padding 不足和相邻字符泄漏。
- 第六阶段做文本系统对照表。与 Easy Text、Sprite Sheet Text、程序数字建立表格：文本书写方式、资源通道、是否可 3D 化、长文本适配性、编辑成本和授权状态。
- 第七阶段准备前端教学截图。提供 atlas 初始展示、单字符挤出、三维字墙、斜角伪影四张图；让用户看到它不是普通 2D 文本渲染。
- 最后把它归为 SDF 字体纹理几何化：重点是 atlas 通道、distance field、梯度法线和厚度 box，而不是 UI 字符串排版。

#### 学习拆解与前端展示补充

- 学习入口应是“字体 atlas 从 2D 资源变成 3D 距离场”。这篇最适合连接 UI 字体、SDF 字体和 raymarch 几何：同一张纹理的 R/G/B/A 通道分别承担 coverage、梯度和 distance。
- 前端应首先显示 atlas 通道检查器：R 覆盖、A distance field、G/B 梯度、字符格边界和 padding。用户需要先理解资源通道，后面的挤出文字和法线修正才有意义。
- 3D 拆解图建议包括平面字符 mask、alpha distance、厚度 box、SDF 与 box 交集、空间差分 normal、纹理梯度 normal、cubemap 反射和最终字墙。每一步都应能独立开关。
- 可交互参数建议包括字符索引、atlas 行列、厚度、scale、edge threshold、法线模式、反射强度和斜视角测试。斜角测试要专门暴露 tile 不连续和 padding 不足导致的伪影。
- 前端展示建议：详情页做“三阶段字体实验台”：第一阶段看 atlas，第二阶段看单字符 2D/SDF，第三阶段看 3D 挤出字墙；旁边放空间差分 normal 与 G/B 梯度 normal 的高光对照。
