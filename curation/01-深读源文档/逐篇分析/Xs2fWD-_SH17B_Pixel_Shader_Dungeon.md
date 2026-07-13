# [SH17B] Pixel Shader Dungeon

```yaml
id: Xs2fWD
name: [SH17B] Pixel Shader Dungeon
author: knarkowicz
source_url: https://www.shadertoy.com/view/Xs2fWD
local_folder: assets/love-top-1000/000236-Xs2fWD-_SH17B_Pixel_Shader_Dungeon
thumbnail: assets/love-top-1000/000236-Xs2fWD-_SH17B_Pixel_Shader_Dungeon/thumbnail.jpg
render_sample: artifacts/render-samples/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.png
deep_status: reviewed_visual_and_code_shader_dungeon_game_preview_gap
```

## 简介

这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite，最后在 Image pass 合成 fog-of-war、血条、经验、钥匙和日志。它的亮点不是某一个渲染公式，而是把“状态机、地图、AI、sprite、UI”压进 Shadertoy 多 pass 体系。

## 视觉理解

缩略图是一个俯视角像素地牢：暗色石砖、墙、门、水洼、尸体或骷髅细节、宝箱/道具，以及围绕玩家的小范围亮区。画面外圈被黑暗吞掉，有明显 fog-of-war / 手电筒式可见范围。顶部有红色生命条和状态 UI，整体气质接近极简 Pixel Dungeon：信息密度不高，但每个 tile 都有玩法含义。

本地自动截图只显示黑色主体、顶部红条和小数字，说明当前预览没有完整进入交互地牢状态。源码证明它不是静态像素画，而是一个完整回合制小游戏：方向键移动，撞敌攻击，踩陷阱受伤，拿钥匙和食物，敌人按回合追踪，日志显示伤害、治疗和经验反馈。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 的设计非常像一台用 fragment shader 搭出来的小型游戏机。四个 buffer 分别承担游戏状态、地图、背景 sprite、前景 sprite，Image pass 做最终合成和 UI。

Buffer A 是主游戏循环和存档层。`GameState` 结构包含 tick、HP、level、XP、钥匙数量、玩家位置、动画帧、朝向、当前状态、敌人数组、日志数组等。`LoadState` 和 `SaveState` 把这些字段读写到固定 texel，例如玩家核心状态放在 `(0,0)` 附近，敌人和日志占用后续小块区域。由于 Shadertoy buffer 能反馈上一帧，像素就变成了存档槽。

回合制逻辑也在 Buffer A。方向键触发移动，走向敌人时不是移动而是攻击；撞墙会跳过一回合；踩陷阱会扣血；拾取食物、药水、钥匙会更新状态；进入楼梯会切换下一层。敌人更新由 `UpdateEnemies` 处理：死敌给经验，活敌会朝玩家靠近，接近时攻击。`SpawnEnemies` 根据玩家附近的 spawner 位置刷出敌人，`UpdateLog` 管理飘字和事件日志寿命。

Buffer B 是地图层。它用 packed integer 和位运算生成 tile / item 信息，再根据玩家行为更新地图：拿走道具、打开锁门、触发陷阱、敌人死亡留下尸体等。地图不是每帧纯静态重算，而会根据游戏状态逐步改变。

Buffer C 绘制背景世界，包括地板、土、水、木头、墙、门、楼梯、钥匙、食物、药水、陷阱、苔藓、尸体等 tile sprite。Buffer D 绘制前景角色，包括玩家头部/身体/走路/攻击帧，老鼠、骷髅等敌人的站立、移动和攻击帧。把背景和前景拆开，可以让角色动画覆盖在地图之上，也让 Image pass 更容易做 fog-of-war、血条和 UI。

Image pass 负责最终可读性。它读取 Buffer A 的状态、Buffer B 的地图、Buffer C/D 的 sprite 层，再画圆形可见范围、暗角、敌人血条、玩家 HP/XP 条、钥匙数量、文字和战斗日志。字体/小图块来自外部 PNG；Buffer D 还声明了 musicstream 输入，但音乐不是游戏几何或视觉主体。

### 教学拆解

### 1. 为什么回合制适合 shader 游戏

Shader 没有常规游戏循环、对象列表和堆内存，实时动作游戏会很难管理碰撞和大量实体。回合制地牢每次输入只改变少量状态：玩家移动一格、敌人各走一步、日志更新、地图某个 tile 改变。这种离散状态转移非常适合写进 fixed texel。Buffer A 每帧只需要判断是否有按键、tick 是否到点，然后更新有限数量的字段。

### 2. GameState texel schema 的价值

`GameState` 是这类作品最值得学习的部分。作者把结构体字段压进纹理坐标和 RGBA 通道，用 `PackXY` / `UnpackXY` 存二维位置，用固定数组保存敌人和日志。这样做的代价是调试困难，但收益是纯 fragment shader 也能拥有“持久对象”。学习者可以从这里理解 shader 游戏常用技巧：不是没有内存，而是把内存显式映射到像素。

### 3. 地图和玩法为什么要分开

Buffer B 的地图既有 tile，也有 item。Buffer A 决定玩家做了什么，Buffer B 根据这些动作改变地图内容。比如玩家拿到钥匙后 item 清空，打开锁门后 tile 改变，陷阱触发后状态改变，敌人死亡后留下 body。这样地图不是背景贴图，而是玩法数据。Buffer C/D 再把这些数据转成像素画。

### 4. sprite 层拆分如何降低复杂度

背景 tile 和角色前景分开是传统 2D 游戏做法，在 shader 里同样有效。Buffer C 专心画稳定世界，Buffer D 专心画会动的角色和攻击帧，Image 再合成。这样敌人、玩家和 UI 不会和地板/墙的绘制逻辑纠缠在一起。对于学习者来说，这是一个很好的例子：即使在 fragment shader 里，也应遵守游戏渲染分层。

### 5. fog-of-war 如何服务玩法

画面不是全地图可见，而是围绕玩家显示一圈亮区，外围变暗。这既是视觉氛围，也是玩法信息控制。Image pass 在合成阶段最适合做这件事，因为它已经知道玩家位置，也拿到了完整地图和角色层。与 3D 体积雾不同，这里的 fog-of-war 更像屏幕空间遮罩和 tile 可见性设计。

### 6. 文字和日志为什么重要

许多 shader 小游戏只展示运动，不解释状态变化；这个作品用文字日志、伤害数字、HP/XP 条让玩家理解规则。伤害、治疗、升级、经验都能通过 UI 反馈出来，说明它已经接近完整游戏原型。对教学手册来说，这可以放在“shader UI 与状态反馈”章节，而不是只当像素艺术样本。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。

学习说明：

这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite，最后在 Image pass 合成 fog-of-war、血条、经验、钥匙和日志。它的亮点不是某一个渲染公式，而是把“状态机、地图、AI、sprite、UI”压进 Shadertoy 多 pass 体系。

学习要点：
- 用 feedback buffer 的固定 texel 保存 GameState，可以在纯 shader 中实现存档式状态机。
- 回合制规则比连续物理更适合 Shadertoy，因为每次输入只修改有限字段。
- 地图数据和 sprite 渲染分离，可以让 tile 既是玩法数据又能被不同绘制层复用。
- 背景 sprite、前景 sprite、UI 合成分 pass 后，复杂小游戏仍然能保持结构清晰。
- fog-of-war、血条、经验、钥匙和日志不是装饰，它们是玩家理解状态机反馈的关键 UI。
- 本地预览需要键盘输入和 feedback warm-up，单帧黑场只说明状态未推进到可玩画面。

练习方向：
- 第一阶段设计 `GameState` texel schema。明确 HP、level、XP、key、player position、enemy slots、inventory、log slots 和 animation timer 的固定像素位置。
- 第二阶段实现单步回合移动。方向键移动一格，撞墙跳过回合，走向敌人变成攻击，并在 debug UI 显示当前回合、输入方向和规则结果。
- 第三阶段把地图变成可改写数据。Buffer B 保存 tile/item，支持拿钥匙、吃食物、触发陷阱、开门和敌人死亡后改写地图状态。
- 第四阶段分离规则与绘制。Buffer C 负责背景 tile，Buffer D 负责前景角色/敌人/sprite，Image pass 合成 fog-of-war、血条、XP、钥匙、日志和 UI。
- 第五阶段补玩家反馈。加入战斗日志、伤害飘字、level up、死亡状态和按键提示，确认每个规则变化都能被玩家读到。
- 第六阶段做调试面板。显示关键状态 texel 的数值、当前地图 tile、敌人数量、fog-of-war 可见格和最近日志条目。shader 小游戏的第一学习对象是状态协议，不是像素画面。
- 第七阶段做运行复现流程。记录从初始化黑场到可玩状态需要的帧数、按键输入、feedback warm-up 和资源纹理，解释为什么单帧预览可能只看到黑场或 UI 一角。
- 第八阶段写运行边界。前端复现需要键盘输入、feedback warm-up 和纹理输入；musicstream 只影响声音体验，核心学习是 shader 游戏状态机和 tile/sprite 分层。改玩法先改 Buffer A 规则，改画风再改 C/D/Image。

## 其他信息

### 可复用技巧

- 用 feedback buffer 的固定 texel 保存 `GameState`，可以在纯 shader 中实现存档式状态机。
- 回合制规则比连续物理更适合 Shadertoy，因为每次输入只修改有限字段。
- 地图数据和 sprite 渲染分离，可以让 tile 既是玩法数据又能被不同绘制层复用。
- 背景 sprite、前景 sprite、UI 合成分 pass 后，复杂小游戏仍然能保持结构清晰。
- 文字、血条、经验条和日志是 shader 游戏可玩性的关键，不应只关注画面主体。
- 交互预览需要注入键盘输入并录制多帧，静态首帧通常无法展示游戏内容。

### 局限

- 本地自动预览还没复现完整可玩画面，需要键盘输入、feedback warm-up 和正确音乐/纹理输入。
- 它借鉴 Pixel Dungeon 的玩法和视觉语言，教学中应强调机制学习，不应把它当作完全原创商业素材。
- 大量状态被手工编码到 texel，扩展实体数量或规则会快速增加维护成本。
- musicstream 只影响音频体验，当前知识库可先把视觉/玩法结构讲清楚，再补声音路径。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：多 pass feedback、keyboard、musicstream 和自动截图失败；源码完整度高，适合做 shader 游戏状态机专题。
- Pass / 状态结构：Buffer A 保存并更新 GameState；Buffer B 生成和更新地图；Buffer C 绘制背景 tile / item；Buffer D 绘制玩家和敌人；Image 合成 fog-of-war、血条、XP、钥匙、文字和日志。
- 资源判断：没有模型资源；外部 PNG 是字体/小图块纹理，musicstream 是声音输入，不是视觉主体。
- 预览边界：需要方向键输入和多帧运行才会呈现完整地牢玩法；自动截图只看首屏容易误判。
- 教学定位：放入“shader 小游戏 / 状态纹理 / 回合制规则 / 像素 sprite 分层 / UI 反馈”章节。

### 质量审计记录

本条不应按“像素风图片”学习，而应作为 shader 游戏工程样本处理。截图只露出红色 HP 条和黑场，是本地预览没有完成键盘输入、feedback warm-up 和地牢状态推进导致的运行差异；源码已经能确认它包含地图、角色、敌人、道具、日志和 fog-of-war 的完整玩法闭环。

从学习路径看，它的核心价值是 GameState 的 texel schema：固定像素保存玩家 HP/等级/经验/钥匙、玩家位置和动画、敌人数组、日志数组，再由 Buffer A 做规则更新。这个结构比视觉图块更重要，因为它说明了 Shadertoy 里如何把“没有对象系统”的限制转换为显式状态纹理协议。

分类应锁定在“shader 小游戏 / 多 pass 状态机 / 反馈 buffer / tile 与 sprite 分层 / UI 反馈”。二级技术可以保留 keyboard、musicstream、external texture、visual-only preview gap 等运行能力标签，但不要把 musicstream 当成视觉核心。教学书中可把它放在 Tetris、Lemmings、Sudoku 类 shader 旁边，用于讲“离散游戏规则如何压进 fragment shader”。

二次开发提示：如果要改玩法，先画清状态像素布局，再改 Buffer A 规则；如果只改画风，优先动 Buffer C/D sprite 和 Image pass 合成。直接在 Image 里改颜色或 UI 只能改变表层，不能改变地牢规则。
