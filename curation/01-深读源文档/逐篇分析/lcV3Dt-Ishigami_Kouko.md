# Ishigami Kouko

```yaml
id: lcV3Dt
name: Ishigami Kouko
author: SL0ANE
source_url: https://www.shadertoy.com/view/lcV3Dt
local_folder: assets/love-top-1000/000169-lcV3Dt-Ishigami_Kouko
render_sample: artifacts/render-samples/lcV3Dt-Ishigami_Kouko.png
deep_status: reviewed_visual_and_code_programmatic_anime_portrait_preview_issue
```

## 简介

一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发块面，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。

## 视觉理解

本地截图是黑屏，只剩预览遮罩，不能代表原作。源码和描述显示它应是一个程序化漫画角色半身像，角色来自《Spirit Circle》，带黑白漫画质感、脸部线稿、头发和眨眼动画。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::距离场几何与材质载荷同步合并
函数 f更新交互状态(像素):
    只处理 x<=1 且 y<=6 的状态区
    从 Buffer B 自身读取旋转、回正计时、按下状态和起始鼠标
    [1] 若鼠标按下: 由相对位移构造俯仰/偏航四元数并清零计时
    否则: 在 2 秒内把四元数插值回单位旋转，并累加 iTimeDelta
    把四项状态写回指定 texel

函数 f更新角色参数():
    把时间量化到 12 fps
    [2] 用量化帧、hash 阈值 0.12 和余弦开合生成眨眼
    同步修改双眼睑与眉毛参数
    叠加根部缓慢摆动和 Buffer B 中的交互四元数
    级联计算根、颈、头和耳朵逆变换
    更新后发方向

函数 f查询基础角色(世界点, 是否取材质):
    分别查询 f头部、f颈部、f身体
    [3] 用平滑并集选最近距离，并让获胜对象携带 Material
    若取材质: 在脸部/身体局部坐标中生成眼、眉、鼻、嘴、疤痕、红晕和衣领线稿
    返回 距离、轮廓距离和材质

函数 f追踪基础角色(射线):
    距离 = 0，步数 = 0
    当 距离<64 且 步数<=128:
        查询 f查询基础角色(当前位置, false)
        像素阈值 = 距离*视线夹角*单像素尺寸
        [4] 若场距离<像素阈值: 停止
        跟踪轮廓距离进入、最低点和离开区间
        按场距离推进
    在最终点以取材质模式重查
    合成表面线稿与额外轮廓
    返回 基础颜色和深度

函数 f查询头发(世界点, 是否取材质):
    用两个圆锥台平滑合并上发体与下发体
    记录极角和纵向参数
    [5] 若取材质: 在参数平面绘制 28 组发丝、4 组刘海、侧发和高光
    返回 头发距离与透明材质

函数 f追踪头发(射线, 起始深度, 方向):
    步数 = 0
    当 深度在 0..64 且 步数<=128:
        查询 f查询头发(当前位置, false)
        若场距离<像素阈值: 停止
        深度 += 场距离*0.9*方向
    重查头发材质并返回 颜色、alpha 和深度

函数 f输出Image(像素):
    调用 f更新角色参数
    追踪基础角色
    [6] 从深度 32 反向追踪后发，再从深度 0 正向追踪前发
    仅当头发深度在 0 与基础深度之间时按 alpha 覆盖
    映射到 MIN_COLOR..MAX_COLOR 并输出
```

### 逻辑梳理

1. `Common` 定义 SDF、Bezier、四元数、噪声、`ObjectInfo/Material` 和状态内存宏；`Buffer B` 的通道 2 绑定自身、通道 3 绑定键盘，但当前 GLSL 只通过 `load` 采样自身；`Image` 只读取 Buffer B 的通道 2。
2. Buffer B 用 `(0,1)..(0,4)` 保存 `POINTER_ROT/TIME/PRESS/MOUSE`；边界判断允许 `x<=1,y<=6`，其他像素直接保持清零。
3. 鼠标按下首帧锁定起始位置，位移除以横向分辨率后生成 x/y 两轴四元数；松开时用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正。
4. `update` 以 `floor(iTime*12)/12` 量化动画；眨眼时间线乘 2.55，并由每个整数段的 hash 与 `BLINK_THRESHOLD=0.12` 决定是否闭眼。
5. 基础场每次同时计算头、颈和身体，平滑选最小距离；主循环条件是 `len<64 && stepCount<=128`，命中阈值随射线深度对应的像素覆盖扩大。
6. 五官和衣服不是独立三维网格；命中后再次以 `withMat=true` 查询，把命中点投影到局部二维参数，再用 Bezier、椭圆、线段和胶囊距离画线。
7. 头发使用独立场和独立 march：后发从 `HAIR_FAR=32` 乘 `-1` 反向走，前发从 0 乘 `+1` 正向走，两次都使用 `0.9*d` 安全系数。
8. 最终没有传统灯光积分；黑白漫画观感主要来自程序线稿、轮廓跟踪、头发透明层和 `MIN_COLOR/MAX_COLOR` 映射。

### 关键算法

**1. 少量反馈 texel 构成交互状态机。** 四个固定地址跨帧保存四元数、释放时长、按压标记和拖动起点；Buffer B 每帧只重写这些地址。Image 只需读取旋转值，不必重复解释鼠标事件。

**2. 量化时间把连续 Shader 时间变成手绘节拍。** `frameTime` 固定在 12 fps，眨眼和发梢摆动都从该时间派生；hash 决定某一时间段是否眨眼，余弦只负责一次开合。改回连续 `iTime` 会更顺滑，但会失去刻意的逐帧感。

**3. 距离与 Material 在平滑合并中同步获胜。** `ObjectInfo` 把 `dis` 和 `Material` 绑定，`objectSmoothMin` 系列在头、颈、身体或发体竞争时同步选择/混合载荷，符合[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)。命中后重查材质，避免每个 march 步都执行昂贵线稿函数。

**4. 屏幕像素阈值同时控制命中和轮廓。** 阈值随 `len*dot(ray,front)*pixelSize` 增长，远处允许更宽的命中范围；额外状态记录射线进入和离开 outline 区间时的最小归一化距离。它比固定 epsilon 更贴近漫画线宽，但斜视角和极近处仍敏感。

**5. 三维表面承载二维程序线稿。** 头脸先提供稳定局部坐标，眼、鼻、嘴、疤痕等函数再在二维域内组合 Bezier 和 SDF mask。三维体块决定姿态与遮挡，二维函数决定漫画信息密度，两者职责清晰分离。

**6. 前后两次头发追踪显式解决遮挡。** 后发从 32 反向找最靠后的交点，前发从相机方向正向找最近交点；两者仅在不超过基础角色深度时覆盖。将头发直接并入基础最小距离会丢失透明发束和前后层的独立控制。

### 难点效果怎样形成

- **角色体块层**：椭球、圆锥台、胶囊和平面切削形成额头、下巴、脸颊、颈肩和手臂。关闭线稿后仍应看见可读的半身轮廓。
- **漫画信息层**：脸部局部 UV 上的眼睑、瞳孔、鼻线、唇线、疤痕和红晕提供角色识别。坐标不稳定时，旋转模型会让五官在表面滑动。
- **轮廓层**：主 march 除实体命中外还跟踪 outline 距离穿越区间，因此可在未直接命中黑色几何时绘制边线。删除该状态后外轮廓会变薄或断裂。
- **头发层**：两个圆锥台只给粗发体，28 组发丝、4 组刘海和侧发 mask 才产生漫画发束；前后 march 决定这些线条应该遮住脸还是藏在头后。
- **交互动画层**：反馈四元数控制整体朝向，12 fps 面部状态与轻微根部摆动维持活感。Buffer B 未正确回读时，旋转状态会归零或闪烁，这也是本地预览排查的首要通道。

## 其他信息

### 可复用技巧

- 角色脸部可以用简单 3D SDF 建体，再把五官作为局部 2D 程序贴图投射到表面。
- 眨眼/表情参数集中在 `FacialInfo`，比直接改几何更容易做动画。
- 头发用独立 marching 并分前后两次覆盖，是处理透明/遮挡关系的实用技巧。
- 小 buffer 像素可以作为跨帧交互状态内存，适合存相机旋转、按键和鼠标状态。

### 局限

- 当前本地 renderer 没有成功跑出 Image/Buffer B 的有效结果，预览为黑屏。
- 代码体量大且大量参数手调，换角色或表情需要理解局部坐标和 Bezier 线稿。
- 黑白漫画风主要靠程序线条和二值混合，抗锯齿依赖 `pixelSize`，分辨率变化需复查。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括交互审计、多 pass feedback、黑屏预览和复杂程序漫画角色技术价值；需要保留状态 buffer 与角色线稿结构。
- Pass / 状态结构：Common 定义 `POINTER_ROT/TIME/PRESS/MOUSE` 等 texel 内存和 quaternion/Bezier 工具；Buffer B 用 `iMouse` 与自身反馈把拖动转换成 pointer quaternion，释放后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正，绑定的 keyboard 通道未被当前代码采样；Image 用 `animeHead`、neck/body、`animeHair` 建 3D 头身和头发，再用 `getEyeTexture/getNoseTexture/getLipTexture/getHairTexture` 等 2D SDF/Bezier 函数在局部 UV 上画漫画线稿，并用两次 `marchHair` 处理前后头发遮挡。
- 资源判断：没有模型、贴图或音频资源；角色、五官、头发和漫画线条全部由程序 SDF/Bezier 生成。keyboard/mouse/buffer 只用于交互旋转状态。
- 预览边界：本地黑屏可能来自 Buffer B 状态初始化、Image pass 高复杂度或分辨率/AA 条件；需要导出 Buffer B 指针状态和 Image 分阶段结果。
- 调试建议：拆“quaternion pointer state buffer”“3D SDF 头身 + 2D 局部线稿”“双向 hair marching”三个条目；预览器应支持默认 pointer state 注入和较长编译/settle。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“程序漫画角色 / 3D SDF 头身 / 2D SDF-Bezier 五官线稿 / quaternion 鼠标旋转状态”。不归入自然水体、外部纹理采样或体积渲染；`getEyeTexture/getHairTexture` 是程序线稿函数，不是贴图资源。
- 源码证据：Common 的 `POINTER_ROT/TIME/PRESS/MOUSE` 把 Buffer B 当小型状态内存；Buffer B 在拖动时写 quaternion，释放后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正；Image 中 `animeHead`、`animeHair`、`getEyeTexture`、`getHairTexture`、`marchHair` 构成角色几何和线稿层。
- 预览状态：本地样张仍为黑屏，和缩略图中的黑白漫画半身像不一致。因此当前样张应标记为预览受限；补图时优先导出 Buffer B 状态 texel 和 Image 的基础头身/头发/线稿分层。
- 教学拆法：先学习“少量 buffer texel 作为交互状态”，再看 3D 头身 SDF，最后看局部 2D 坐标里的眼睛、嘴、疤痕、头发线条。它适合角色 shader 建模课程，不适合作为运行稳定样本。
