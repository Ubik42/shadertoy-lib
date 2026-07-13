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

### 当前代码阅读

这是 Common + 三个 buffer + Image 的多 pass 场景。Common 定义 train、catenary、city、map、ambient occlusion 和蓝噪声/交错 hash 等基础。Buffer A 做主 raymarch：同时渲染车厢内部结构、窗外城市、电缆/杆线，并把颜色、深度和反馈结果写出。Buffer B 基于 Buffer A 的深度/遮挡做半分辨率体积光采样，用相函数和 shadow accumulation 生成窗外太阳穿过车厢的光束。Buffer C 对远景/天空部分做 depth-aware blur。Image pass 叠加色差、godray buffer、模糊结果、调色和 vignette。

音乐输入来自 Thylacine - Train，但当前视觉主要依靠几何和光照成立。它的核心不是复杂模型，而是用程序化 SDF/重复结构塑造车厢，再让体积光承担叙事中心。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。

学习要点：
- 室内通勤氛围来自空间叙事：重复窗框、座椅和扶手形成车厢透视，窗外城市和低角度太阳提供明暗冲突。
- Common 中把 `train()`、`catenary()`、`city()`、`map()`、AO 和 shadow 拆开，适合学习大型 SDF 场景如何模块化组织。
- Buffer A 写出的颜色和深度不只是最终画面，它们还为 godray 遮挡、远景 blur 和后期合成提供中间数据。
- Buffer B 用半分辨率沿视线累积 `shadow(p,SUNDIR)*phaseFunction`，把窗外太阳穿过车厢结构的遮挡转成体积光束。
- Buffer C 和 Image pass 负责 depth-aware blur、色差、调色和暗角，说明完整场景的情绪通常由几何、光束和后期共同完成。

练习方向：
- 第一阶段只搭重复窗框的 SDF 车厢盒体。把窗框、座椅、扶手、窗外城市剪影和电车线分配不同材质 ID，用调试色检查模块边界、透视节奏和重复结构是否已经有通勤场景语义。
- 第二阶段在主 pass 输出颜色与线性深度，先不做 godray 和后期。确认窗外低角度太阳、室内暗部、车厢遮挡和城市轮廓已经能讲清“清晨通勤”画面。
- 第三阶段单独写半分辨率 godray pass。沿视线采样主 pass 深度/遮挡，累积 `shadow(p,SUNDIR)*phaseFunction`；比较无窗框、有窗框、不同太阳方向和不同 phase 参数下光束形状的变化。
- 第四阶段给远景城市和天空加 depth-aware blur。做“全屏模糊”和“按深度保护车厢前景”两个版本，观察深度中间数据如何服务远景柔化、前景保边和最终合成。
- 第五阶段逐项叠加色差、vignette、暖色调色、噪声和最终 gamma。每层都保留开关，复盘场景情绪到底主要来自几何结构、体积光束、深度模糊还是后期色彩。
- 做叙事对照。固定几何结构，只改变太阳高度、窗外城市密度、车厢曝光和 godray 强度，观察清晨通勤、傍晚归家和夜车三种氛围如何变化。场景情绪来自光线与空间关系。
- 做分辨率管线测试。半分辨率 godray 和 blur 在低分辨率、高 DPI、宽屏下检查上采样边缘和闪烁。多 pass 后期要验证尺度，不只看默认截图。
- 最后记录资源边界：musicstream 缺失不影响视觉主体学习；本例应归入室内外明暗叙事、半分辨率 godray 和多 pass 合成，不是列车模型或音乐可视化案例。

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
