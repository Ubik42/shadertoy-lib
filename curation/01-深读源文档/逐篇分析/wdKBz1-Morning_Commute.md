# Morning Commute

```yaml
id: wdKBz1
name: Morning Commute
author: XT95
source_url: https://www.shadertoy.com/view/wdKBz1
local_folder: assets/love-top-1000/000212-wdKBz1-Morning_Commute
render_sample: artifacts/render-samples/wdKBz1-Morning_Commute.png
deep_status: reviewed_visual_and_code
```

## 简介

一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。

## 视觉理解

截图是清晨列车车厢内部：暗色座椅、窗框和扶手形成重复透视，窗外是橙粉色城市剪影，阳光从窗外斜射进来形成明显 godrays。画面情绪是通勤、清晨、车厢内外明暗反差。

## 代码理解与教学拆解

### 整体流程伪代码

```text
fMapScene(p)
  用重复盒体和挖空窗口构造静止车厢、座椅与扶手
  outsideOffset = mix(0, iTime * 15, saturate(iTime * 0.02))
  对窗外接触网和城市仅减去 outsideOffset，使其沿 x 方向运动
  接触网按 x 周期 10 重复，城市按 x/z 周期 30 重复并限制在 z = 100..300
  返回最近距离与材质 [1]

fBufferA()
  用蓝噪声抖动主射线
  fTrace 最多 128 步：abs(dist) < 0.001 或 t > 300 停止
  以当前点和负 x/y/z 三个偏移共 4 次场查询估算法线
  AO 固定 16 次；阴影最多 128 步
  若命中点 z < 6：
    fTraceFast 反射最多 64 步
    再以 4 次场查询估反射命中法线
    用 Fresnel * 0.1 混合反射
    与自反馈按 0.8 历史 + 0.2 当前积累
  否则直接输出当前颜色
  alpha 写主射线深度 [2]

fBufferBGodray()
  将 fragCoord 映射为两倍 UV，只在输出左下四分之一写有效半分辨率结果
  从 Buffer A 读取深度并还原沿视线采样位置
  固定 5 次采样：
    每次调用 fShadow，最多 128 次场查询
    累积 shadow * phase(k = 0.9)
  输出光束颜色与主场景深度 [3]

fBufferCBlur()
  读取 Buffer A 中心颜色深度
  若中心 depth > 8：
    遍历 -3..3 的 7 x 7 邻域，共 49 次读取
    加上初始化时的中心读取，总计 50 次 Buffer A 读取
    RGB 累加全部 tap，分母只累加 depth > 8 的 tap
  否则保留中心
  输出模糊颜色与中心深度 [4]

fImage()
  从 Buffer C 做 3 次偏移 RGB 读取，并另读 1 次 alpha
  在 Buffer B 的半分辨率区域做 7 x 7 共 49 次光束采样
  若光束样本深度在前景后方且当前深度 < 8，则将该样本权重置零
  归一化光束并叠回场景
  加调色、gamma、暗角和前 10 秒淡入
  iChannel2 musicstream 的读取在源码中被注释，当前视觉不响应音频 [5]
```

### 逻辑梳理

1. Common 统一定义车厢、接触网、城市、场函数、阴影和 AO。车厢保持静止，窗外世界才随时间沿 x 移动，因而相机获得列车前进感而无需移动室内几何。
2. Buffer A 是唯一的几何主渲染：128 步主追踪输出颜色和深度，近处 `z < 6` 才追加 64 步反射并使用 0.8 历史反馈；远景不做这层时域混合。
3. Buffer B 并非沿视线做大量体积积分，而是固定 5 个采样点；昂贵处在每点都调用最多 128 步的世界空间阴影，所以单像素最坏可触发约 640 次场查询。
4. Buffer B 用两倍 UV 将结果打包到左下四分之一，Image 采样时相应使用 `uv * 0.5`。这是分辨率协议，不是普通全屏纹理。
5. Buffer C 的 7 x 7 模糊只由中心深度 `> 8` 启用；循环会再次采到中心，因此路径上是 1 次预读加 49 次邻域读取。源码将所有 tap 的 RGB 加入分子，却只用远景 tap 增加分母，深度边缘可能产生亮度污染。
6. Image 的色差读取 Buffer C 4 次，随后再对 Buffer B 做 49 次局部滤波并按深度门控。若 49 个权重全为零，源码直接除以累计 alpha，存在零分母风险。
7. 元数据声明了 SoundCloud musicstream，但 Image 中唯一相关采样行被注释，当前代码没有读取 iChannel2；该作品应归为程序场景与光束合成，而不是音频可视化。
8. 消融时，去掉 Buffer B 的 5 次阴影采样会保留车厢与窗外城市但失去叙事中心的光束；去掉 Buffer A 自反馈会使近处反射更抖；去掉 Buffer C 的 49 次邻域循环会恢复清晰远景；关闭 Image 色差只改变镜头边缘，不影响深度和遮挡。

### 关键算法

**1. 静止车厢与移动世界的相对运动 [1]**

车厢 SDF 使用固定坐标，接触网与城市查询点减去随时间增长的 x 偏移。输入是世界点与时间，输出是统一距离场；视觉上等价于列车前进，却保持室内相机和重复结构稳定。边界是启动阶段用 `saturate(iTime*0.02)` 平滑加速，城市只存在于 z = 100..300，超出该范围不会提供远景遮挡。

**2. 主追踪、近场反射与局部历史 [2]**

主射线最多 128 步，命中阈值是绝对 `0.001`；近场才追加最多 64 步快速反射，并以较弱 Fresnel 权重混合。随后仅 `z < 6` 的像素使用 0.8 历史反馈。输入是噪声抖动射线和上一帧颜色，输出为颜色加深度；边界是反馈没有相机重投影，只适合静止室内与缓慢变化区域，运动轮廓会拖影。

**3. 少量视线样本包裹高成本阴影 [3]**

光束积分固定 5 个沿视线样本，每个样本以 Henyey-Greenstein 类相函数 `k=0.9` 加权太阳方向散射，并调用最多 128 步阴影判断遮挡。输入为主场景深度、射线和太阳方向，输出为半分辨率光束与深度。固定 5 次控制积分层数，但阴影使最坏场查询仍高；半分辨率打包降低总像素数，代价是后续上采样模糊。

**4. 深度门控的 7 x 7 远景模糊 [4]**

中心深度决定是否进入 49 tap 分支，远景 tap 的 alpha 决定归一化权重。输入是 Buffer A 颜色深度，输出是柔化远景及原中心深度。算法没有基于颜色相似度保护边缘，且分子/分母门控不对称，因此近景颜色可能进入远景分子；更稳健的实现应同时门控 RGB 与权重。

**5. 色差与半分辨率光束重采样 [5]**

最终 pass 以正负偏移重组 RGB，再在 `uv*0.5` 附近用 49 tap 平滑光束。光束样本按其深度相对当前前景做门控，输入是 Buffer C、Buffer B 与当前深度，输出为合成颜色。总成本为 4 次场景读取加 49 次光束读取。边界是全部权重被剔除时需保护分母；musicstream 当前不在数据流中，不能作为颜色或光束变化的因果解释。

### 难点效果怎样形成

- **空间叙事层：** 静止车厢的重复窗口和座椅提供透视节奏，移动的城市与接触网提供速度。冻结窗外偏移后几何和晨光仍在，但通勤运动感消失。
- **光束形成层：** 5 个视线样本负责积分位置，每个位置的 128 步阴影负责让窗框真正切断太阳光。用常数替换阴影会得到均匀雾亮而没有条状穿窗结构。
- **分辨率恢复层：** 光束先打包到左下四分之一，再由 Image 49 tap 平滑；远景则由 Buffer C 另做 7 x 7 模糊。关闭两组滤波可看到半分辨率块状光束和清晰城市，从而分离积分问题与重采样问题。
- **镜头情绪层：** 色差、暖色调、暗角和前 10 秒淡入只在最终显示层工作。逐项关闭不会改变遮挡或深度；musicstream 采样已被注释，替换音频资源也不会改变当前画面。
## 其他信息

### 可复用技巧

- 室内场景可以把“窗外强光 + 室内重复结构”作为主要视觉组织方式。
- Godrays 单独放半分辨率 buffer，成本低且便于后期叠加。
- 深度信息不仅用于遮挡，也能驱动远景 blur 和最终调色。

### 局限

- 依赖反馈 buffer、噪声纹理和 musicstream；声音输入没有在本地截图中验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括资源缺口、媒体运行时审计、多 pass 反馈和预览能力缺口；需要区分列车场景视觉主体与 SoundCloud 音乐流缺口。
- Pass / 状态结构：Common 定义 `train()`、`catenary()`、`city()`、`map()`、`shadow()`、AO 和蓝噪声。Buffer A 读取自身历史和噪声 texture，主 raymarch 车厢、窗外城市、电车线，并输出颜色/深度。Buffer B 读取 Buffer A，使用 `phaseFunction()` 和 shadow loop 生成半分辨率 godray。Buffer C 读取 Buffer A 做 depth-aware blur。Image 读取 Buffer C、Buffer B 和 musicstream，叠色差、光束、调色和 vignette。
- 核心算法：视觉中心是“窗外低角度太阳 + 室内重复结构”。Buffer B 按视线方向累积 `godray += shadow(p,SUNDIR)*phase`，再在 Image 中模糊叠回主画面。Buffer A 的 alpha/depth 同时服务于光束遮挡、远景 blur 和最终合成。
- 资源判断：缺口是 SoundCloud `https://soundcloud.com/parmesanpiment/thylacine-train`；没有模型、视频、Sound pass 或 volume 资源。视觉主体是程序 SDF/体积光，可继续分析。
- 预览边界：静态截图能展示车厢和 godrays，但不能验证音乐输入，也不能覆盖反馈稳定后的完整光束历史。
- 知识库用途：适合作为“列车车厢 SDF 室内场景”“半分辨率 godrays”“深度驱动 blur/合成”“musicstream 缺失但视觉可分析”的案例。

### 质量审计记录

审计结论：这篇应归入 procedural interior scene / half-resolution godray pipeline / musicstream-bound atmosphere piece。它不是模型列车或单纯后期光束，而是用 SDF 室内结构、窗外城市剪影和独立体积光 buffer 组织叙事。

教学手册中建议按“空间结构 + 光束管线”讲：Common 里的 `train()` 用重复窗框、座椅和车厢盒体搭室内，`catenary()` 和 `city()` 生成窗外杆线/城市；Buffer A raymarch 主场景并把颜色与深度写出，Buffer B 半分辨率读取深度，沿视线采样 `shadow(p, SUNDIR)` 并乘 `phaseFunction` 累积 godrays，Buffer C 对远景做 depth-aware blur，Image 再叠色差、模糊光束、调色和 vignette。视觉中心是低角度太阳穿过重复车窗，而不是复杂几何数量。

质量边界：源码未见明确许可证，metadata 含 SoundCloud musicstream。当前本地视觉链路足以学习 SDF 室内场景和 godray 合成，但声音输入需要独立 fallback；学习书中应把它放在“室内外明暗叙事/体积光后期”而不是车辆模型或音乐可视化章节。
