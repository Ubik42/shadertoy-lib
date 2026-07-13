# Puffy

```yaml
id: ltdyDl
name: Puffy
author: Kali
source_url: https://www.shadertoy.com/view/ltdyDl
local_folder: assets/love-top-1000/000161-ltdyDl-Puffy
render_sample: artifacts/render-samples/ltdyDl-Puffy.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。

## 视觉理解

截图是蓝色水体里的小河豚角色，主体在画面中心偏暗处，周围有水下散射、光点和雾化背景。角色体积较小，但能看出鱼眼和鳍尾轮廓。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，是一套完整 SDF 角色建模和水下背景。代码使用大量全局变量保存眼睛、嘴、鳍、尾巴、膨胀程度、光照方向和动画状态。

建模由多个函数组成。`body` 是变形椭球主体，会随 `puff` 膨胀；`thorns` 在身体上生成刺状 displacement；`skin` 用分形迭代给表皮细小起伏。`finn`、`finns`、`tail` 分别用扇形/薄片距离函数和时间旋转做鱼鳍和尾巴摆动。

眼睛和嘴是局部 SDF。`mouth(p)` 用 `dir_mouth` 对齐到嘴方向，再用椭圆距离和 `max(-p.x, mo)` 切出嘴部凹陷。`eye` 是小球，`color_eyes` 再在眼睛局部坐标中画瞳孔和高光。

`de(p)` 是总距离函数。它先做身体摆动旋转，再计算各部件距离，用 `smin/smax` 平滑合并身体、眼睛、鳍、尾和嘴。函数还设置 `heye/hmouth/hfinns/htail` 等命中标志，供颜色函数按部位切换材质。

背景 `fractal(p)` 是水下分形雾。`march` 最多 80 步，命中后求 normal、阴影、反射方向和部位颜色；未命中或反射部分混合水色 glow、分形背景和沿路近表面积累 `v`。相机默认围绕鱼缓慢运动，鼠标可控制观察方向。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：水体与海面、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制。难度 5，定位：核心样本。

学习说明：

一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。

学习要点：
- 河豚角色被拆成 `body/thorns/skin/finns/tail/mouth/eye` 等模块，每个模块负责一种生物部件或局部形变。
- `de()` 不只返回距离，还设置 `heye/hmouth/hfinns/htail` 等部件命中标志，让 `color()` 可以按局部区域着色。
- `smin/smax` 适合把身体、眼睛、嘴、鳍和尾巴柔和接入主体，避免卡通生物出现硬拼接。
- `puff`、尾鳍摆动和嘴部动画把角色状态直接写进距离场参数，使 SDF 角色具备表情和动作。
- 水下分形雾、near-surface glow 和反射背景共同补足环境氛围，角色建模与场景气氛需要一起读。

练习方向：
- 第一阶段先写一个只有椭球身体的小型水下生物。建立相机、角色朝向、身体局部坐标和 `de()` 基本距离返回，输出 body normal 与 step count；确认角色主体稳定后再添加细节。
- 第二阶段按部件增量建模。依次加入 `thorns`、`skin`、`finns`、`tail`、`mouth`、`eye`，每次只接入一个模块，并用 `smin/smax` 调整与身体的融合硬度；记录哪些部件需要软融合，哪些应该保留清晰轮廓。
- 第三阶段使用命中标志驱动配色。在距离函数里设置 `heye/hmouth/hfinns/htail` 等局部标志，再由 `color()` 按部位着色；和在着色阶段重新计算几何判断对比，理解全局命中标志为什么在角色 SDF 里常见。
- 第四阶段制作表情和动作。分别调 `puff`、尾鳍摆动、嘴部开合和身体微动，先让每个动作单独可见，再组合成游动状态；重点确认动画来自距离场参数变化，而不是后期扭曲贴图。
- 第五阶段做近景角色材质。给皮肤、刺、眼睛、嘴、鳍分别设置颜色、rim、specular 或简单 subsurface 感，做一版近景截图；观察卡通生物的可爱感来自柔和 CSG、局部颜色和眼嘴比例共同作用。
- 第六阶段加入水下环境。依次打开 fractal fog、near-surface glow、反射背景和远处颗粒，做近景/远景两组截图；判断什么时候环境增强角色，什么时候雾化会吞掉主体细节。
- 第七阶段测试 musicstream 边界。缺失音频时保持默认动画，存在音频时只让膨胀、嘴部或背景强度轻微响应；不要把角色建模误判为依赖音频资源。
- 最后整理一个原创角色练习：保留“部件 SDF + 命中标志 + 表情参数 + 水下雾”的结构，替换物种、比例和配色，形成可复用的 SDF 卡通生物方法。

### 学习拆解与前端展示补充

- 这篇应作为 SDF 卡通生物建模案例来展示。前端要把 body、thorns、skin、finns、tail、mouth、eye 分成部件树，每次只打开一个模块，帮助用户理解复杂角色如何逐层长出来。
- `de()` 的双重职责要重点可视化：它既返回距离，又设置 `heye/hmouth/hfinns/htail` 等命中标志。前端应提供部位 id/mask 图，说明材质函数为什么不需要在着色阶段重新判断全部几何。
- 表情动画和距离场参数应联动展示：`puff`、尾鳍摆动、嘴部开合、身体微动分别影响哪些 SDF 部件。用户要能看到动画不是后期贴图扭曲，而是几何距离场本身在变化。
- 水下环境需要与角色分离：fractal fog、near-surface glow、反射背景、颗粒和 musicstream 缺失状态各自开关。默认截图主体偏小，前端应提供近景/远景两个预览槽。
- 前端展示建议：做成“SDF 卡通河豚实验台”，包含部件树、距离/部位 mask、smin/smax 融合控制、puff/嘴/尾动画、近景材质、水下雾分层、musicstream fallback 和原创生物改造路线。

## 其他信息

### 可复用技巧

- 角色 SDF 可以在距离函数里同时记录“哪个部件命中”，让材质函数不用重新判断所有形状。
- `smin/smax` 组合适合把生物部件柔和接入主体，避免硬拼接。
- 水下氛围可通过命中前的近表面积累和背景分形共同营造。

### 局限

- 角色细节大量依赖经验形变和全局变量，拆改成本较高。
- 本地截图中主体偏小，细节需要较大窗口或不同时间点更容易观察。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、媒体运行时审计、资源缺口和预览能力缺口；需要把 SDF 角色建模和 SoundCloud 音频缺口区分。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/digitalluc/underwater`。没有 buffer、模型、贴图、视频、Sound pass 或 volume。
- 核心算法：`body()`、`thorns()`、`skin()`、`finn()`、`tail()`、`mouth()`、`eye()` 组成河豚角色 SDF；`de()` 用 `smin/smax` 合并身体、眼睛、嘴、鳍和尾，并设置 `heye/hmouth/hfinns/htail` 等全局命中标记，供 `color()` 分部位着色。`puff`、`ani_tail`、`ani_mouth` 驱动膨胀、摆尾和嘴部动画；`fractal()`/`march()` 混合水下雾、反射 glow 和背景。
- 资源判断：缺口是 musicstream；角色和水下背景都是程序 SDF/分形。没有外部模型或贴图。
- 预览边界：默认截图中主体偏小，音乐响应也未被验证；适合增加多时间点/近景截图来展示嘴、眼、刺和尾鳍细节。
- 知识库用途：适合作为“SDF cartoon creature modeling”“距离函数内记录材质部件命中”“pufferfish puff animation”“underwater fractal fog”的角色案例。

### 质量审计记录

审计结论：这是一个程序化 SDF 卡通生物案例，带 SoundCloud musicstream 输入，但核心角色、水下雾和动画都是代码生成。源码没有明确统一许可证。它适合放在 SDF character/creature modeling 章节。

教学拆解应突出 `de()` 的双重职责：一方面用 `smin/smax` 合并 body、thorns、skin、finns、tail、mouth、eye；另一方面设置 `heye/hmouth/hfinns/htail` 等命中标志，让 `color()` 可以按部位着色。`puff`、`ani_tail`、`ani_mouth` 分别驱动膨胀、摆尾和嘴部动画，水下背景由 `fractal()` 与 near-surface glow 补足。

质量边界：musicstream 缺失只影响音频响应验证，不代表角色模型依赖外部资源；默认样张主体偏小，学习时需要近景或多时间点截图。变量和全局状态较多，适合读结构，不适合直接抽模块。
