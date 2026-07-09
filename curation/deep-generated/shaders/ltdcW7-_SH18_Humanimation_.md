# [SH18] Humanimation

```yaml
id: ltdcW7
name: [SH18] Humanimation
author: pellicus
source_url: https://www.shadertoy.com/view/ltdcW7
local_folder: assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_
thumbnail: assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_humanimation_mocap_feedback
draft_source: curation/generated/shaders/ltdcW7-_SH18_Humanimation_.md
```

## 视觉判断

这是一个把动作捕捉数据硬编码进 shader 的角色动画实验。缩略图里主体是红色舞台背景前的拟人舞者，身体不是传统蒙皮模型，而是由一组胶囊、球体、躯干体块和脚掌体块拼成。画面会在不同镜头和材质状态之间切换，能看到 disco、plasma 墙面、皮肤纹理、肥胖体型、弹簧感肢体、pompom/trail 等变体。

它适合归入“程序角色动画”“SDF 胶囊骨架”“buffer 存姿态数据”“角色后处理合成”几类。知识库里不要只把它当抽象图案看；核心价值是展示在没有模型资源的前提下，如何用采样点序列驱动一个可读的人形。

原始标签：disco, human, mocap, sh18, mixamo, samba。

## 代码理解

代码结构是 Common + Buffer A + Buffer B + Image。Common 定义 ROOT、hips、knees、ankles、spine、neck、head、shoulders、elbows、hands 等 pin 索引，并在注释里说明动画来自 Samba Dance FBX 采样后导出为代码。运行时没有加载模型文件，动作数据已经变成 `buffer_a.glsl` 里的整数数组。

Buffer A 是动画数据层。`PINS_DATA_NUM 6020` 保存采样帧，`dec()` 把 bit-packed 整数解码为坐标，`mainImage()` 只在低分辨率区域写入 pin 数据。它按 `totsecs=716./30.` 循环播放，用 `fract(time/totsecs)` 找到帧号，再在相邻采样点之间插值，最终把每个 pin 的当前位置写进 Buffer A。

Buffer B 是建模和光照层。`pins(x)` 从 Buffer A 读取关节点，`sdHuman()` 用头、脊柱、手臂、腿和脚掌的胶囊 SDF 组合人形，`sdFat()` 和 `sdTrail()` 提供体型变体和尾迹装饰。`sdScene()` 把房间、地面、墙面和人形合并，`Raymarcher()` 负责 sphere tracing，后续用 `GetNormal()`、`AO()`、`softshadow()` 和 `EvaluateMaterials()` 生成材质。`macho`、`fatty`、`pompom`、`faceted`、`springs` 等全局参数由时间分段驱动，形成多种舞台状态。

Image pass 是合成层。它采样 Buffer B，加入 `LittleBloom()`、`LittleGlow()` 和 `RadialBlur()`，并按场景编号切换不同后处理强度。这个分层方式很清楚：Buffer A 存姿态，Buffer B 造角色和场景，Image 做屏幕空间包装。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `XsXGR8` | 0: `4dfGRr` |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0: `4dXGR8` |
| Buffer B | buffer | `buffer_b.glsl` | 1: texture `85a6d...005c.png`<br>2: texture `ad56...c57.png`<br>0: buffer `4dXGR8` | 0: `XsXGR8` |

## 重写简介

[SH18] Humanimation 是一个用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。它通过 Buffer A 解码 mocap pin 位置，Buffer B 用胶囊和球体拼出可读角色，再由 Image pass 添加 bloom、glow 和径向模糊。适合作为“无模型资源角色动画”“姿态 buffer”“SDF 胶囊骨架”的学习样本。

## 可复用技巧

- 把骨骼或 mocap 关键点压缩成整数表，再在 buffer 中解码成实时姿态。
- 用少量 SDF 胶囊连接关节点，快速得到有动态可信度的人形。
- 把角色姿态、场景建模和后处理拆成不同 pass，方便调试和替换。
- 用时间分段驱动材质参数，让同一套几何产生多种风格变化。
- 用低分辨率 buffer 存结构化状态，避免每个像素重复解码整套动画。

## 局限

- 动作数据已经硬编码，适合学习“采样姿态驱动 SDF 角色”，不适合作为通用动画系统直接复用。
- 人体由胶囊和体块近似，轮廓可读但没有真实骨骼蒙皮、衣料或面部细节。
- Buffer A 的数组很长，代码阅读成本高；二次改动作需要回到采样/导出环节。
- 纹理只负责材质和墙面效果，角色本体不是模型资源。

## 后续复查重点

- 抽检不同时间段，确认体型变体、pompom、faceted 和 radial blur 的切换节奏。
- 如果要做“shader 角色舞蹈”参考，优先阅读 `common.glsl` 的 pin 定义、`buffer_a.glsl` 的数据解码和 `buffer_b.glsl` 的 `sdHuman()`。
- 可以作为“无模型资源人形动画”的重要样本，但不应把硬编码动画表当作高可维护方案。

## 二次复查记录

### 学习定位

这个条目是“程序角色动画”章节里的重案例，应当和普通 SDF 静态角色区分开。它的学习对象不是某个单独胶囊公式，而是完整分层：Common 定义 20 个关节点，Buffer A 把硬编码 mocap 采样解码成姿态纹理，Buffer B 用姿态构造 SDF 人体并渲染舞台，Image pass 再做后期合成。

### 源码确认

源码确认 `PINS_DATA_NUM` 为 6020，`totsecs=716./30.`，运行时采样 200 帧并在相邻帧间插值。`sdHuman` 从 ROOT、SPINE、NECK、HEAD、肩肘手、髋膝踝脚等 pin 读取位置，用 `sdCap2`、球体和 smooth union 拼人形；`sdFat`、`sdTrail`、`springs`、`faceted` 等变体由场景时间段控制。`Raymarcher` 有球形包围裁剪，`EvaluateMaterials` 负责地面、墙面、皮肤和纹理混合，Image pass 根据镜头段切换 bloom、glow、radial blur。

### 和相邻案例的区别

它和“模型资源驱动角色”不同，运行时没有读取 mesh 或骨骼文件，动作已经被压成 GLSL 整数数组。它和常规 SDF 胶囊小人也不同：姿态来自真实舞蹈采样，因此动作可信度远高于纯程序摆动，但可编辑性也更差。

### 学习建议

教学手册里建议用三张图讲：pin 数据纹理、胶囊骨架、最终舞台合成。源码阅读顺序应固定为 `common.glsl -> buffer_a.glsl -> buffer_b.glsl -> image.glsl`。练习时可以只保留上半身 pin 和 `sdHuman` 的手臂部分，先做一个可跳舞的 SDF 骨架，再逐步加入材质和后期。

## 质量审计记录

- 分类确认：应归入大型场景组织/程序角色动画的重案例，同时挂接 SDF 胶囊骨架和 buffer 状态数据。它不应被当成普通舞台视觉或模型资源案例。
- 技术可信度：已有分析准确说明了硬编码 mocap pin、Buffer A 姿态纹理、Buffer B SDF 人体与舞台渲染、Image 后期合成。需要持续强调运行时没有读取 mesh，动作可信度来自预采样数据。
- 学习价值：适合展示“shader 中也能有角色动画管线”：数据解码、姿态缓存、胶囊骨架、材质变体和镜头后期分层明确。
- 对照关系：可与 `Eve Arrives` 的静态/局部动画角色、普通 SDF 小人、模型资源驱动角色对照；本例代表无模型但有真实动作采样的中间路线。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltdcW7-_SH18_Humanimation_.md`
- Local folder: `assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_`
- Thumbnail: `assets/love-top-1000/000122-ltdcW7-_SH18_Humanimation_/thumbnail.jpg`
