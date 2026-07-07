# Tree in the wind

```yaml
id: tdjyzz
name: Tree in the wind
author: Maurogik
source_url: https://www.shadertoy.com/view/tdjyzz
local_folder: assets/love-top-1000/000378-tdjyzz-Tree_in_the_wind
thumbnail: assets/love-top-1000/000378-tdjyzz-Tree_in_the_wind/thumbnail.jpg
render_sample: artifacts/render-samples/tdjyzz-Tree_in_the_wind.png
deep_status: reviewed_visual_and_code_procedural_tree_daynight
draft_source: curation/generated/shaders/tdjyzz-Tree_in_the_wind.md
```

## 视觉判断

缩略图是一棵红橙色枫树站在开阔草地上的风景镜头：树冠被阳光打亮，前景草地和落叶形成低角度透视，远处有山体、云层和蓝天。它不是单独展示一棵树的“模型预览”，而是把树、草、落叶、天空、山地、日照和雾感放进同一个程序场景里。画面最重要的特征是风：树冠边缘有松散的叶片层，地面有被吹散的落叶，整体构图强调一棵树在天气和时间中的状态。

本地渲染样本能看到树形和叶片轮廓，但色彩有明显红黄过饱和，日志里也有 `textureLod` / volume / musicstream 兼容问题。因此本条目的视觉判断以缩略图、元数据和源码结构为主，本地截图只作为“场景大体能跑起来”的辅助证据。

## 代码理解

这是 Common + Buffer A + Buffer B + Image 的多 pass 程序自然场景。它没有使用外部模型资源，树干、枝条、枫叶、落叶、地面和远景都由 GLSL 程序几何生成；外部资源主要是噪声纹理、volume 噪声和自然声 `musicstream`。

- Common 是场景定义层。它定义材质 id、风场、太阳方向、相机参数、SDF primitive、枫叶形状、树冠重复、落叶集合、地面、山体、天空和基础光照工具。
- Buffer A 是 shadow map pass。它从太阳方向对场景做 march，把阴影强度和阴影距离写到 buffer，供主场景 pass 查询。
- Buffer B 是主渲染 pass。它 raymarch 场景，采样 shadow map、体积噪声和上一帧 buffer，计算叶片、树皮、草地、山体、天空、雾、眩光和 TAA。
- Image pass 做最终 tonemap、暗角和抖动，把 Buffer B 的高层次结果压成屏幕色彩。

程序树的核心在 `fTreeSDF`。它不是先生成 mesh 再渲染，而是在距离场查询时动态组合树干、主枝、小枝、树冠和飘落叶片。代码先用包围空间提前剔除，再按高度、距离树干的位置和风向计算枝条形变。树干和枝条使用连续 SDF 形成骨架，树冠则通过 `fCanopy` 在枝条附近重复放置枫叶形状。

枫叶本身不是贴图。`fMapleLeaf` 用局部二维形状和若干尖角/凹口构造叶片轮廓，再把叶柄、叶面厚度和随机旋转混进去。`fCanopy` 用 `pMod3` 一类空间重复，把叶片分布到树冠区域；每个重复 cell 再用 hash 改变尺寸、朝向和偏移，避免规则网格感。`fFallenLeaves` 与 `fFallenLeavesSet` 把类似叶片形状铺到地面，并让它们随风场和时间产生位移。飘落叶片则在树冠周围用极坐标重复、下降时间和风速组合出来。

光照层比“一个 SDF normal + 一个 diffuse”复杂得多。`computeFinalLighting` 会按材质分支处理：枫叶有透光和背光，树皮有沿枝条进度变化的纹理感，草地按高度和随机数改变颜色，远山有雪线、岩石和松树林暗部。阴影不是每个像素都重新从太阳方向长距离 march，而是读取 Buffer A 的 shadow map；主 pass 还叠加大气散射、地平线雾、低处体积雾、镜头 flare 和夜间曝光调整。

Buffer B 的 TAA 也值得学习。相机会加入 jitter，上一帧会按旧相机投影重采样。叶片和落叶因为运动快，响应速度会更高；夜间则加强积累，让星光/暗部更稳定。这说明作者不是只追求一帧图像，而是在 Shadertoy 的时间维度里处理动画稳定性。

## 重写简介

一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间”如何一起建立风景感。

## 教学拆解

建议按六层阅读：

1. 先读 pass 分工。Common 是世界定义，Buffer A 是太阳阴影，Buffer B 是主 raymarch 和时域积累，Image 是后处理。理解这四层后，再看具体函数才不会迷路。
2. 再读树的骨架。`fTreeSDF` 把树干和枝条组织成一个可查询的距离场，枝条形变受高度、半径、风向和时间影响。这里的学习重点是“植物不是一个 primitive，而是一套层级空间规则”。
3. 再读叶片。`fMapleLeaf` 负责单片叶子的局部轮廓，`fCanopy` 负责把叶片重复到树冠。单片叶子追求辨识度，树冠追求密度和随机性，两者职责不同。
4. 再读地面落叶和飘落叶片。它们使用和树冠相似的叶片语言，但位置由地面重复、风偏移和下落时间控制。这样同一种视觉元素能在树上、空中、地面形成连续叙事。
5. 再读材质光照。枫叶的背光、树皮的枝条纹理、草地的高度变化、山体的雪线不是后期滤镜，而是在材质分支中分别处理。自然场景的真实感来自很多小材质规律叠加。
6. 最后读 TAA 和昼夜。相机 jitter、上一帧重投影、夜间曝光和星光积累，让静态 SDF 场景变成随时间变化的自然镜头。

练习时可以先关闭远山和雾，只保留树干 + 树冠；然后单独显示 material id，确认叶、树皮、草地和山体的分区；再打开 shadow map，比较有无太阳阴影；最后恢复 TAA 和风，观察落叶运动如何影响稳定性。

## 可复用技巧

- 程序植物可以拆成“骨架 SDF + 单叶形状 + 空间重复 + 风场偏移”，比硬写一整棵树更可控。
- 单片叶子的局部轮廓和整棵树的密度分布应分开设计，前者解决识别，后者解决体量。
- 自然场景中可以把快运动元素标记为更高 TAA 响应，减少拖影。
- 独立 shadow map pass 能把昂贵的太阳方向遮挡查询复用到主渲染中。
- 同一种程序形状可复用到树冠、飘落叶片和地面落叶，形成视觉统一。
- 昼夜循环不只是改天空颜色，还要联动曝光、阴影、雾、星光和材质反应。

## 局限

- 本地 renderer 对 `textureLod`、volume 和 `musicstream` 的兼容仍会影响截图，现阶段不能用本地样本判断最终色彩。
- 树的拓扑是程序近似，不是植物学意义上的真实分枝模型；适合风景镜头，不适合近距离可编辑树木资产。
- 多 pass 和 TAA 让它很适合研究，但也增加了移植成本。若要拆成教学 demo，应先做一个静态树冠版本，再逐步加入风、阴影、落叶和昼夜。
- 自然声 `musicstream` 对视觉主体不是必要条件，但完整体验会缺少环境声氛围。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：P1；这是 top 1000 中少见的高完成度程序植物场景，适合补入“程序自然 / 植物 / 风场动画 / 时域稳定”章节。
- 视觉复查：红橙枫树、草地落叶、远山、云天和太阳眩光组成低角度自然镜头，主题是风中树木和完整昼夜循环。
- Pass / 状态结构：Common 定义树、叶片、地形、天空和光照；Buffer A 生成太阳 shadow map；Buffer B 做主 raymarch、体积噪声、TAA 和昼夜变化；Image 做 tonemap、暗角和 dither。
- 源码关键点：`fMapleLeaf` 构造单片枫叶，`fCanopy` 重复叶片形成树冠，`fFallenLeaves` 生成地面落叶，`fTreeSDF` 组合树干/枝条/飘落叶片，`computeFinalLighting` 按材质分支处理叶片透光、树皮、草地、山体和大气。
- 资源判断：没有模型资源；视觉主体为程序几何。外部输入主要是噪声 texture、volume 噪声和自然声 `musicstream`。
- 后续可扩展笔记：拆成“程序树 SDF 骨架”“枫叶形状与树冠重复”“风场驱动落叶”“自然场景 TAA 与昼夜循环”四个教学条目。
