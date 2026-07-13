# Smoothstep Integral

```yaml
id: sdBSWc
name: Smoothstep Integral
author: iq
source_url: https://www.shadertoy.com/view/sdBSWc
local_folder: assets/love-top-1000/000116-sdBSWc-Smoothstep_Integral
thumbnail: assets/love-top-1000/000116-sdBSWc-Smoothstep_Integral/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_smoothstep_integral_motion_deep
```

## 简介

一个用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。左侧把 `smoothstep` 直接乘以时间作为位置，右侧先把 smoothstep 视为速度曲线并积分成位置曲线。对比说明：想从静止平滑进入匀速运动，必须积分速度，而不是把 easing 函数直接套到位置上。

在学习地图里，它是“shader 动画要分清位置、速度和加速度”的案例。蝴蝶只是载体，真正可复用的是 `position_good` 这种时间函数。

## 视觉理解

缩略图是左右两只橙黑色蝴蝶。静态截图里两者看起来差不多，但动画意义完全不同：左侧展示一种常见但错误的运动过渡写法，右侧展示 smoothstep 速度曲线积分后的正确位置曲线。

这个 shader 的主题不是蝴蝶造型，而是运动数学。很多人想让物体“从静止平滑加速到匀速运动”，会直接写 `smoothstep(...) * t`。这会把 ease 曲线当作位置系数使用，结果位置和速度都不符合预期。正确做法是把 smoothstep 当作速度，再对速度积分得到位置。

它适合放在“时间函数、速度和位移”章节。Shader 动画里，时间函数经常被直接塞进 sin、mix、rotate，但只要涉及“先停住，然后平滑进入持续运动”，就必须区分 velocity curve 和 position curve。

源码为 MIT License，没有外部资源输入。

## 代码理解与教学拆解

### 当前代码阅读

核心对比只有两个函数。错误写法：

```glsl
float position_bad(float t, float T)
{
    return smoothstep(0.0,T,t)*t;
}
```

这看起来合理：`smoothstep` 从 0 到 1，乘上 `t` 后好像从静止过渡到 `position=t`。问题是 `smoothstep` 在这里相当于速度系数，但代码却把它直接乘到位置上。过渡结束时位置已经走到 `T`，而正确的“速度从 0 积分到 1”的位移只应该是 `0.5*T` 左右。它会导致运动相位不连续或提前。

正确写法是 smoothstep 的积分：

```glsl
float position_good(float t, float T)
{
    if(t>=T) return t - 0.5*T;
    float f = t/T;
    return f*f*f*(T-t*0.5);
}
```

如果速度是 `smoothstep(0,T,t) = 3f^2 - 2f^3`，对时间积分得到 `T*(f^3 - 0.5*f^4)`，也就是源码里的 `f*f*f*(T - 0.5*t)`。当 `t>=T` 后，速度已经恒定为 1，位置应继续线性增加，但要减去过渡期少走的 `0.5*T`。

`butterfly` 函数负责画蝴蝶。它用左右对称、极坐标角度、半径阈值、若干点距离场和 fwidth 抗锯齿生成翅膀、黑边、白点和橙色纹路。它本身也值得学习 2D 形状绘制，但在本条目里是承载运动对比的视觉对象。

主函数把屏幕分成左右两边：

```glsl
float wing = (p.x<0.0) ? position_bad(time, 2.0)
                       : position_good(time, 2.0);
```

然后用 `wing` 计算翅膀角度：

```glsl
float an = 1.55*(0.5-0.5*cos(2.0*6.283185*wing));
vec2 pl = vec2(sign(p.x)*sin(an), -cos(an));
```

这意味着左右蝴蝶使用同样的绘制代码，只是驱动翅膀运动的 position function 不同。shader 还做了 AA 次子采样，并给时间加入一点随机抖动，减少快速翅膀运动的锯齿和 strobing。

### 教学拆解

建议按五步读：

1. 先读 `position_bad`。指出它把速度门控误当成位置门控。
2. 再手推 `position_good`。把 `3f^2-2f^3` 对时间积分到 `f^3*(T-0.5t)`。
3. 再读 `t>=T` 分支。过渡结束后位置应继续匀速，但带有 `-0.5*T` 偏移。
4. 再读主函数左右分支。两只蝴蝶唯一关键差异就是 position function。
5. 最后读 AA 和时间抖动。快速运动的演示需要抗锯齿，否则差异不容易看清。

练习时可以把蝴蝶替换成一个点或竖线，只显示位置曲线；再画出 `position_bad` 和 `position_good` 的速度导数，对比过渡结束时是否连续。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：读 ShaderToy 工程、拆函数与调试、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。

学习说明：

一个用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。左侧把 `smoothstep` 直接乘以时间作为位置，右侧先把 smoothstep 视为速度曲线并积分成位置曲线。对比说明：想从静止平滑进入匀速运动，必须积分速度，而不是把 easing 函数直接套到位置上。

在学习地图里，它是“shader 动画要分清位置、速度和加速度”的案例。蝴蝶只是载体，真正可复用的是 `position_good` 这种时间函数。

学习要点：
- 这篇的主体是动画数学，不是蝴蝶造型；先读 `position_bad` 和 `position_good`，再看绘制代码。
- `position_bad = smoothstep(0,T,t)*t` 把速度门控误当成位置门控，会导致过渡距离和后续相位错误。
- `position_good` 是对 smoothstep 速度曲线积分得到的位置曲线，过渡结束后继续匀速前进。
- `t>=T` 分支里的 `-0.5*T` 是位移补偿，保证从加速段切到线性段时位置连续。
- 左右两只蝴蝶共用同一绘制逻辑，只替换 position function，因此它是很清楚的错误/正确动画对照实验。

练习方向：
- 把蝴蝶替换成一个水平移动点，分别画出 `position_bad` 和 `position_good` 的位置曲线。先去掉造型干扰，只看时间函数本身：一个点的轨迹、曲线图和数值标注比完整蝴蝶更能说明问题。
- 数值求导两条位置曲线，观察过渡结束时速度是否连续。`position_bad` 把 smoothstep 当成位置门控，过渡结束后会产生距离和相位问题；`position_good` 把 smoothstep 当速度曲线再积分，能从静止平滑进入匀速。
- 手推 `smoothstep = 3f^2-2f^3` 的积分，并在 shader 中实现 position 版本，标出 `-0.5*T` 位移补偿。这个补偿保证加速段结束后切到线性匀速段时位置连续，不会突然跳变或落后半个过渡区。
- 把 smoothstep 换成 smootherstep 或自定义 easing，重新做数值积分/解析积分。不同 easing 如果代表速度，就必须积分成位移；如果直接套到位置上，可能只适合有限段动画，不适合“启动后继续匀速”的运动。
- 将这个 position 函数用于相机启动、UI 滑入、周期振翅三种动画，记录直接套 easing 的常见错误。相机启动最容易暴露速度不连续，UI 滑入容易暴露停靠位置错误，周期振翅容易暴露相位漂移。
- 教学页先讲两个 position 函数，再展示蝴蝶图形；这条是动画数学教程，不是生物翅膀模拟。蝴蝶只是可视化载体，真正可复用的是“速度曲线积分为位置曲线”的方法。

### 学习拆解与前端展示补充

- 推荐学习定位：这是时间函数和动画数学教程样本，主题是速度曲线积分成位置曲线，不是蝴蝶造型。
- 前端展示顺序：先显示点运动、位置曲线、速度曲线和 `position_bad/good` 公式，再显示左右蝴蝶振翅对照。
- 关键交互：T、当前时间、smoothstep/smootherstep、自定义 easing、是否积分和是否加 offset 都应可调。
- 教学对照：相机启动、UI 滑入、周期振翅三种 demo 能说明直接把 easing 套到位置上的不同错误。
- 前端展示建议：做成“Smoothstep Integral 动画数学页”，用曲线图和运动点解释为什么启动到匀速必须积分速度。

## 其他信息

### 可复用技巧

- 平滑进入匀速运动时，应对速度 easing 积分得到位置。
- `smoothstep` 常常是速度门控，不一定能直接当位置曲线使用。
- 过渡期结束后的线性段需要带位移 offset，保证位置连续。
- 左右并排比较错误/正确版本，是讲清时间函数的好方式。
- 快速周期动画可以用子采样和时间抖动降低闪烁。

### 局限

- 蝴蝶绘制代码较长，容易掩盖真正教学重点；阅读时应先抓两个 position 函数。
- 该积分只对应 smoothstep 速度，换成其他 easing 需要重新积分。
- 它讲运动曲线，不是生物学翅膀模拟或物理动力学。
- 虽然源码为 MIT License，复用蝴蝶图形和教学代码仍应保留版权说明。

### 二次复查记录

### 学习定位

这个条目是时间函数章节里的基础必读项。它用很具体的动画错误说明：在 shader 动画里，`smoothstep` 经常描述速度门控，而不是位置本身；把速度门控直接乘到时间上会得到相位和速度都不正确的运动。

### 源码确认

源码为 MIT License。真正核心只有 `position_bad` 和 `position_good`：前者返回 `smoothstep(0,T,t)*t`，后者在 `t<T` 时返回 smoothstep 速度曲线的积分，在 `t>=T` 后返回带 `-0.5*T` 偏移的线性位置。`mainImage` 左右分支只替换 position function，蝴蝶绘制和振翅公式共用同一套代码。

### 和相邻案例的区别

它和 `Smoothsteps` 都讲 smoothstep，但本条目聚焦“速度积分成位移”的动画语义；`Smoothsteps` 聚焦不同过渡函数及其导数图谱。两个条目应在教学手册中前后关联：先认识函数族，再理解某个函数在运动里的积分用法。

### 学习建议

练习时把蝴蝶替换成水平移动的点，分别画出位置和速度曲线，更容易看到错误写法的问题。随后可把 smoothstep 换成 quintic smootherstep，手推或数值积分它的 position 版本。

### 质量审计记录

- 分类确认：应放在基础 shaping/时间函数/动画数学教程章节。它不是蝴蝶造型条目，主体是 smoothstep 速度积分。
- 技术可信度：现有分析准确覆盖 `position_bad`、`position_good`、过渡结束后的 `-0.5*T` 位移偏移、左右对比和 MIT 许可。需要在手册里避免被长蝴蝶绘制代码喧宾夺主。
- 学习价值：适合作为动画曲线基础课。读者能建立“速度曲线和位置曲线不同”的概念，减少 shader 动画里的相位错误。
- 对照关系：可与 Smoothsteps、motion blur、periodic animation、UI easing 案例对照；本例负责速度积分成位移的最小证明。
