# Paper-cut Light Box

```yaml
id: tsfGW4
name: Paper-cut Light Box
author: morimea
source_url: https://www.shadertoy.com/view/tsfGW4
local_folder: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box
thumbnail: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_papercut_lightbox
```

## 简介

多层纸雕灯箱森林的 shader 工程案例。它先在 Buffer A 缓存程序树，再在 Buffer B/C/D 生成并打包 12 层剪纸 mask，最后在 Image pass 中把这些 mask 作为一组相隔固定深度的平面放进盒体，通过 ray-parallelogram intersection、alpha 混合和暖色光照得到有视差的纸雕森林。

## 视觉理解

缩略图是一个纸雕灯箱式森林场景：前景有深色盒体边框和树干剪影，中景由多层草丛、树枝、灌木和镂空边框叠出纵深，远景是暖橙色夕光、星点和弯月。它的空间感来自一张张纸片在深度方向上的分层，而不是传统地形或真实 3D 森林。

画面最值得学习的是“二维剪纸 mask 如何被放进三维盒子里”。每一层纸片本身是 2D alpha 图案，但 Image pass 会把它们作为一组相隔固定距离的 parallelogram plane 去做 ray intersection，因此移动视角时有真实的 parallax。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::解析平面承载的二维程序遮罩分层合成

函数 f生成树缓存(像素, 上一帧BufferA):
    如果 像素是右上角哨兵: 输出 -1 并返回
    如果 上一帧哨兵非负:
        依据像素横坐标选择五组平移与种子之一
        [1] 用显式 Segment 栈展开树干和分支，合并渐细线段覆盖率
    否则: 复制上一帧BufferA

函数 f生成剪纸层缓存(像素, 树缓存, 上一帧本Buffer, 蓝噪声):
    如果 像素是右上角哨兵: 输出缓存状态并返回
    如果 上一帧哨兵非负:
        [2] 在分辨率归一化二维坐标中组合边框、地面、18 次草叶核、树纹理、月牙与星点，得到本Pass的四层遮罩
        [3] 把每三个 0..98 的量化遮罩编码为一个 base-100 整数，按既定空槽写入 RGBA
    否则: 复制上一帧本Buffer

函数 f求灯箱颜色(像素, BufferB, BufferC, BufferD, 木纹):
    由鼠标或自动轨迹建立相机射线
    [4] 依次测试地面、五个盒面和从远到近的 12 个纸片平行四边形
    对每个更近的纸片交点:
        全局层号 = 3 * 分量号 + 数位号
        [5] 选择 B/C/D，解码对应 base-100 数位为 alpha，并把暖色层远到近混合
    [6] 用最终最近交点的法线与点光方向调制已累积颜色
    输出钳制到 0..1 的 RGB
```

### 逻辑梳理

1. shader.json 定义 Buffer A、B、C、D、Image 五个 Pass。A 自反馈并输出树图；B/C/D 都读取 A，也各自读取上一帧；D 额外读取 blue-noise；Image 读取 B/C/D 和一张 repeat+mipmap 木纹。
2. Buffer A 把画面横向分成五段，每个普通像素只生成一棵种子不同、坐标平移不同的树。右上角写 -1；下一帧看到负哨兵后整帧复制历史，因而昂贵树图只在初始化或缓冲区重建后计算。
3. B 计算 layer 1..4，C 计算 5..8，D 计算 9..12。每层先画内外边框和起伏地面，再叠草与树；最深层还加入月牙和稀疏 blue-noise 星点。三者用同类哨兵只生成一帧；D 在 blue-noise 首纹素为 0 时把哨兵改成正值，因此会持续尝试重算且不生成星点。
4. 打包布局由全局零基层号决定：B.R 的三个数位是 1..3 层、B.G 首数位是第 4 层；C.G 后两数位是 5..6 层、C.B 前两数位是 7..8 层；D.B 末数位是第 9 层、D.A 三个数位是 10..12 层。空数位仍编码为 0。
5. Image 先测试盒体和后板，再以 i=3..0、j=2..0 测试 12 张沿 x 轴间隔 0.15 的纸片。调用顺序让典型镜头下的命中从远到近进入 hit.color；只有比当前 hit.t 更近的交点才更新。
6. calcColortx 每次纸片命中只采样 B/C/D 中一个 texel、解码一个数位。层号同时控制亮度梯度，最深层使用不同的圆形光衰减；木纹只用于盒面、地面和侧壁。
7. 最终光照并未逐层计算：calcFinalColor 用最后留下的最近命中法线，对已经混合好的整束颜色乘一次 Lambert 项加 0.05 环境项。AA 被定义为 0，实际每像素只投一条射线。

### 关键算法

**1. 显式栈生成静态树图。** Buffer A 的 Tree 先以 AddBranch 压入 5 段树干，再循环 floor(e * 5! - 1)=325 次弹栈、画 LineTaper，并为满足 root.s>0 && root.si>0 的段压入更短分支。输入是局部 UV、根位置、方向、长度、段数与粗细，输出是灰度覆盖率；每个像素只调用一次 Tree。边界是 Segments[16] 的合法下标仅到 15，而 Push 把索引上限钳到 16，源码存在越界风险，不能把该栈实现原样当成稳健模板。

**2. 二维遮罩组合与覆盖率。** 这一层对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)：sdBox、sdCircle、渐细线距离和 smoothstep 先形成覆盖率，再以 max/min 合并边框、树、草、地面、月牙与星点。本例的 gen_grass 固定执行 3 组 x 6 根，即每层 18 次草叶核；B 的 layer1 还直接运行另一套三重循环 Tree，其余树主要采样 Buffer A。这里很多值已经是覆盖率而非严格距离，不能拿去做 sphere-tracing 步长。

**3. 三遮罩装进一个标量。** encodeval(uvec3(a,b,c)) = a*10000+10000+b*100+100+c+1，decodeval 再逐位减去偏置。每层先乘 98 并转无符号整数，所以精度约为 1/98；一个 RGBA texel 最多可容纳 12 个量化层。本例实际跨 B/C/D 稀疏放置 12 层，空槽保留是为了让 k=3*i+j 的统一索引成立。输入遮罩必须限制在 0..98，否则数位会串扰。

**4. 解析平面交点代替 raymarch。** 这里对应[解析平面承载的二维程序遮罩分层合成](../公共逻辑/解析平面承载的二维程序遮罩分层合成.md)的有限平面求交阶段。ParallelogramIntersect 用叉积求平面参数 t,u,v，要求 u,v 在 0..1 且 1<t<1000。每像素固定测试 17 个平行四边形候选（5 个盒面/后板加 12 张纸片）和 1 个无限地面，没有步进收敛过程。纸片循环固定 4 x 3 次，不提前退出；视角转到预设相机另一侧时，源码既定的远近调用顺序可能不再代表正确 alpha 顺序。

**5. base-100 解包与远到近 alpha 合成。** 全局层号 k=3*i+j 小于 4 读 B，小于 8 读 C，否则读 D；随后取 RGBA 第 i 分量并解出第 j 个数位。d=decoded/98 既是剪纸覆盖率也是 alpha，更新式为 new.rgb*d + old.rgb*(1-d)。每个被接受的纸片交点恰好一次 buffer texel 读取；透明区域仍会更新最近距离和法线，但后续更近纸片仍可继续覆盖。

**6. 整束结果只接受一次表面光照。** minDist 返回的 hit.color 已含多层暖色混合，calcFinalColor 再乘 max(dot(n,l),0)+0.05。这不是纸张透射、层间阴影或多次散射；最近纸片/盒面的法线代理了全部层的受光方向。成本低，但大角度侧视时既会暴露平面结构，也会让整束颜色随同一法线一起变暗。

### 难点效果怎样形成

- **剪纸图案层。** 盒框、地面波线、草叶、程序树、月牙和星点都先被压成二维覆盖率。若删掉树缓存，layer 2..11 的主要竖向轮廓消失，只剩草地、边框和远层天体；若只删 gen_grass，树仍在，但每张纸底部的细碎遮挡和层间密度明显降低。
- **数据承载层。** base-100 打包让 Image 在三个 buffer 输入中恢复 12 张 mask。把量化从 98 改成 1 会把灰度边缘退化成近二值，平面位置仍正确，但树枝、草尖和边框的平滑覆盖会出现明显台阶。
- **2.5D 空间层。** 12 张纸以 0.15 间距放入盒中，鼠标改变相机后，各层投影速度不同而产生视差。把所有纸片的 x 偏移改为同一值，图案和暖色仍在，但前后视差、夹层厚度和灯箱纵深会立即消失，退化为一张合成海报。
- **灯箱包装层。** 木纹盒面、圆形暖光衰减、层号亮度和最终 Lambert 项把灰度 mask 包装成发光纸雕。删掉 calcColorg/calcColorg1 的木纹与盒面后，纸片深度仍可读，却不再像封闭灯箱；把最终光照替换为常数则保留视差，但盒体朝向和转动反馈变平。

## 其他信息

### 可复用技巧

- 昂贵但静态的程序图案可以单独放进缓存 buffer，并用哨兵像素控制是否重绘。
- 多个二值/灰度 layer 可以量化后打包进 RGBA，减少 pass 输入数量。
- 纸雕、皮影、舞台布景这类效果可以用多张 alpha plane 做真实视差，比单张后处理图更有空间感。
- 将 layer index 映射到不同 buffer/通道时，最好保留清晰的数据布局注释，否则后期很难维护。
- 风格化场景不一定需要真实物理光照，暖色渐变、层级 alpha 和少量点光就能表达灯箱质感。

### 局限

- 授权注释包含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0；作为学习资料可索引，商业复用需谨慎。
- 几何本质是平面层，不是可绕行的真实树林；侧面视角过大时会暴露 2.5D 结构。
- B/C/D 中有大量近似复制的 layer 函数，适合演示但不适合作为长期维护的工程写法。
- 本地渲染需要正确支持多 buffer 历史、nearest/linear sampler、打包解包和默认鼠标轨迹，否则可能看到缓存未初始化或层缺失。
- 颜色和阴影是风格化近似，没有真实全局光照、半透明纸张散射或体积尘雾。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 95；这是风格化/纸雕/2.5D 分层空间的高价值样本，能补足“非真实感场景构成”章节。
- 视觉复查：缩略图为木质/黑色盒体中的森林剪影、草层、月亮和暖橙背景光；主轴是多层纸片视差，不是普通地形。
- Pass / 状态结构：Buffer A 缓存五棵程序树；Buffer B 打包 layer 1-4；Buffer C 打包 layer 5-8；Buffer D 打包 layer 9-12 与月亮/blue-noise；Image 解包 layer alpha 并把它们作为 12 个 parallelogram plane 渲染。
- 源码关键点：`Tree`、`AddBranch`、`layer1..layer12`、`encodeval/decodeval`、`calcColortx`、`ParallelogramIntersectMin`、`minDist` 是阅读主轴。
- 资源判断：没有模型资源；几何是盒体和纸片平面。外部纹理用于木纹/噪声辅助，树和草主要程序生成。
- 后续可扩展笔记：拆成“paper-cut layer packing”“2.5D alpha plane parallax”“GLSL stack tree generation”“buffer sentinel caching”四个技术卡。

### 质量审计记录

- 分类确认：应归入风格化/2.5D 分层空间/纸雕灯箱章节。它不是 3D 森林或地形，而是多张 alpha plane 在盒体中形成视差。
- 技术可信度：已有分析准确覆盖 Buffer A 树缓存、B/C/D layer 打包、encode/decode、Image parallelogram intersection、12 层纸片和 CC BY-NC-SA 授权。需要保留本地多 buffer 初始化验证需求。
- 学习价值：适合讲“视觉 3D 不一定等于真实 3D mesh”。读者能学到缓存昂贵图案、打包 layer、alpha plane 视差和风格化灯箱光照。
- 对照关系：可与 Haunted Forest、Windows 95、2D parallax、体积森林和舞台布景案例对照；本例代表 2.5D 纸片空间工程。
