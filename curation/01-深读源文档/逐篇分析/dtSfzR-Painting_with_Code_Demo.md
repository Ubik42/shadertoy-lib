# Painting with Code Demo

```yaml
id: dtSfzR
name: Painting with Code Demo
author: ircss
source_url: https://www.shadertoy.com/view/dtSfzR
local_folder: assets/love-top-1000/000176-dtSfzR-Painting_with_Code_Demo
render_sample: artifacts/render-samples/dtSfzR-Painting_with_Code_Demo.png
deep_status: reviewed_visual_and_code
```

## 简介

一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。

## 视觉理解

截图是一张程序绘制的向日葵风景：前景是密集花田，中景有蓝绿色山峦，远处是蓝天白云和雪山。画面不是 raymarch，而是分层 2D 绘画函数叠加出来的扁平插画。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::显式层序的程序图形合成

函数 f绘制程序风景(像素, 噪声纹理, 时间):
    [1] 把像素转为保持纵向尺度的中心坐标，生成天空渐变并叠一层纸面噪声
    [2] 依次绘制两层横向重复云，每朵云由 6 个正弦频率相加
    [3] 依次绘制四层移动山脉，每层由 5 个三角波频率相加并覆盖前层
    [4] 由地平线遮罩混合三段田地底色和三次移动纹理
    对 九组花田参数 从远到近:
        [5] 按横向 tiling 重复单元，用 cell id 随机平移、缩放并逐层提高移动速度
        [6] 画一朵向日葵：茎、两片弯叶、两层极坐标花瓣和三层花盘
        用同一田地遮罩把本层覆盖到颜色
    [7] 输出不透明 RGB
```

### 逻辑梳理

1. shader.json 只有 Image pass，iChannel0 是 repeat+mipmap 的 byte 纹理。它不提供形状，只在天空、云、山、田地和每朵花中增加低幅度明暗变化。
2. 主构图坐标先从 0..1 移到中心，x 乘宽高比，再整体放大 5 倍；花田另用未中心化、只校正宽高比的 OG_UV。两套坐标分别服务背景景深和横向重复。
3. 两次 DrawCloudLayer 先按 x 切重复单元，再用 cell id 改种子；ConcateClouds 固定叠 6 个倍频、半振幅正弦，并用单元横向窗和上下 smoothstep 限制云形。
4. 四次 DrawMountain 按由远到近的颜色和速度覆盖。ConcateTriangularWaves 固定 5 轮，频率乘 1.25、振幅乘 0.85；源码把 translateY 写在循环加项内部，所以每轮都累加一次，并非最终只平移一次。
5. fieldMask 只由 0.1-uv.y 生成。田地颜色先在 FieldMid、黄绿和 FieldDark 间分段混合，再用三组不同速度的噪声纹理打破平涂。
6. 九次 DrawSunFlowerField 的 tiling 从 90 递减到 3，offset.y 从 -0.48 增到 0.1，移动速度逐层乘 1.1、1.2、1.3。远层花小而密、移动慢，近层花大而疏、移动快。
7. 每个重复单元只求当前像素对应的一朵花。DrawSunFlower 先画茎叶，再把局部 xy 变成 angle/radius；两次 DrawPetals 交错花瓣，三个半径阈值覆盖花盘。所有层按调用顺序直接 mix，没有深度缓冲、反馈或 raymarch。

### 关键算法

**1. 两套二维坐标建立构图尺度。** 背景 uv=(frag/res-0.5)，再令 uv.x*=aspect、uv*=5；花田 OG_UV=frag/res，只令 x*=aspect。前者使云山地平线围绕画面中心布局，后者让 fract(OG_UV.x*tiling) 从屏幕左侧连续重复。改变宽高比时纵向尺度稳定，但固定 smoothing=0.006 属于场景单位常量，不会像导数抗锯齿那样随局部缩放自适应。

**2. 六频正弦云廓。** ConcateClouds 每次调用固定 6 轮，period 每轮乘 2、amplitude 乘 0.5；主流程调用两次，共 12 个正弦分量。DrawCloudLayer 还以 floor(uv.x*tilingCloud) 改 seed，以 fract 取单元局部 x，并在 abs(x)=0.4..0.5 附近收口。输入是云层参数和二维坐标，输出通过 inout 直接覆盖颜色；删除第二层后云仍存在，但厚度和亮暗重叠减少。

**3. 五频三角波山脉。** 每个 DrawMountain 调用 ConcateTriangularWaves 5 次迭代，四层共 20 个三角波分量。三角波比正弦更容易形成尖峰，逐层不同 amplitude、period、funcOffset 和颜色制造远近轮廓。纹理坐标随 movement 平移，因此山体轮廓与表面颗粒同时横移；这不是地形高度场求交，只是 mountainOne-uv.y 的二维覆盖。

**4. 田地遮罩与覆盖率。** 这里对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)中的“距离/标量到覆盖率”部分：线段投影距离、叶片弯曲距离、花盘半径和山云阈值都经 smoothstep 变成 mix 权重。源码没有统一的负内正外 SDF，也未用 fwidth；lineSize=0.01 与 smoothing=0.006 只在当前构图尺度上近似平滑边缘。更换分辨率通常稳定，更改 uv 缩放则会改变相对边宽。

**5. cell id 驱动的伪随机花田。** 每层用 fract(OG_UV.x*tiling) 得局部横坐标、floor 得花朵 id；id 与 seed 的点积进入 randOneD，控制中心偏移、缩放和花朵内部随机。九层 DrawSunFlowerField 都只执行一次当前 cell 求值，没有遍历 90 朵花；成本与 tiling 数值无关。tiling 只控制屏幕上重复密度。

**6. 极坐标向日葵装配。** 每朵花调用 1 次纹理、3 次 DrawHalfVectorWithLength（茎和两层花瓣）及 2 次 DrawStemLeave；九层共 9 次花纹理、27 次半向量核、18 次叶片核和 18 次 DrawPetals。花瓣用 atan 得角度、length*0.55 得半径，再对角度周期 fract，给每瓣加入 seed 相位弯曲；花盘按半径 0.45、0.20、0.075 逐层覆盖。DrawSunFlower 内的 fUV、iUV、disToCenter 和 DrawPetals 内的 drawnLeaves 均未参与输出。

**7. 固定顺序 painter compositing。** 这是[显式层序的程序图形合成](../公共逻辑/显式层序的程序图形合成.md)的手写调用变体。全帧纹理采样总数为 1 次天空、2 次云、4 次山、3 次田地、9 次花，共 19 次；之后直接输出 vec4(col,1)。后调用的近景花覆盖先调用的远景花，同一个 fieldMask 限制所有花田。没有透明累积或深度测试，所以调换九次调用顺序会让小型远花压到大型近花上，破坏景深关系。

### 难点效果怎样形成

- **远景空气层。** 天空渐变、两层云和四层蓝绿山从低对比到高对比逐层覆盖。删除最远两层山后地平线仍在，但颜色递进和空气透视减弱；把四层山改成同色会保留轮廓，却失去远近分离。
- **花田透视层。** 90、50、29、22、15、12、8、4、3 九档重复密度配合纵向 offset，模拟由远到近的尺寸变化。删掉最后三层 tiling 8/4/3 后，远处黄色纹理仍完整，但前景不再有能充满画面的花朵，空间尺度明显变平。
- **花朵识别层。** 茎、左右弯叶、交错花瓣和三层花盘各自承担轮廓。把两次 DrawPetals 都删掉，只剩圆形花盘和茎叶，向日葵会读成圆牌；只删花盘则仍像放射花形，但中心焦点消失。
- **材质与运动层。** 19 次纹理采样给所有色块统一纸面颗粒，各景层又用不同速度横移形成视差。把 iChannel0 替换为常数 1 后构图、花田重复和运动完全保留，但画面会变成更干净的矢量平涂；把所有 movementSpeed 设为 0 则保留静态插画，只失去横向巡游感。

## 其他信息

### 可复用技巧

- 程序绘画适合按画面层级组织函数，而不是按物理对象组织。
- 花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。
- 远近花田用多组 tiling/offset/scale 叠加，比单层重复自然。
- 外部噪声纹理少量混入每一层，可以统一画面质感。

### 局限

- 构图固定，主要服务演示和插画，不适合自由相机。
- 函数名清晰但参数很多，艺术调参仍然是手工过程。
- 依赖纹理输入提供颗粒感；缺失纹理时画面会更平。

### 二次复查记录

这条应放进“2D 程序绘画与分层插画”章节。它完全绕开 raymarch 和 3D 几何，用绘画函数组织画面：天空渐变、云层、四层山、田地底色、九层向日葵 field。手册中适合用它提醒学习者，shader 不一定都要从光线和空间开始，也可以像画布一样从背景到前景逐层覆盖。

向日葵的局部结构很完整。`DrawSunFlower` 先用向量 stroke 画茎和叶，再把花头转成极坐标，`DrawPetals` 在角度方向用 `fract/floor` 重复花瓣，最后用多个半径 smoothstep 混出花盘。每朵花的 seed 影响叶片方向、花瓣偏移和内部噪声，所以重复 field 不会像直接复制贴图。

景深感来自多层 tiling 和 offset。`DrawSunFlowerField` 被调用多次，远处使用更高 tiling、更小 flower repetition，近处逐渐变成低 tiling 大花；山脉用 concatenated triangular waves 和不同移动速度做出视差层；云和纸面颗粒来自同一张噪声纹理，统一画面质感。这是很好的“程序插画不是一个公式，而是一套分层绘制系统”的案例。

### 质量审计记录

审计结论：这篇应归入 procedural 2D illustration / painterly compositing pipeline。它的技术主线是画布式分层绘制，不是 raymarch、SDF 场景或真实植物建模。

教学手册中建议把它拆成“背景到前景”的绘画系统：sky gradient 和噪声纸感打底，`DrawCloudLayer` 用拼接正弦云形覆盖天空，`DrawMountain` 用 concatenated triangular waves 形成多层山脉，field base color 先铺远近色块，随后 9 次 `DrawSunFlowerField` 以不同 tiling/offset/速度叠出花田。局部花朵则由 `DrawSunFlower` 管理茎叶、极坐标花瓣和花盘层次。

质量边界：依赖一张噪声纹理；源码未见明确许可证，但 `shader.json` 提供了作者的 presentation/blog 来源。它适合教学程序插画的组织方式和重复层次，不适合学习可旋转 3D 场景、真实光照或通用植物资产生成。
