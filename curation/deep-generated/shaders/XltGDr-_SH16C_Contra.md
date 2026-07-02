# [SH16C] Contra

```yaml
id: XltGDr
name: "[SH16C] Contra"
author: knarkowicz
source_url: https://www.shadertoy.com/view/XltGDr
local_folder: assets/love-top-1000/000189-XltGDr-_SH16C_Contra
render_sample: artifacts/render-samples/XltGDr-_SH16C_Contra.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图几乎全黑，只能确认预览管线输出了画布和 pass 标签。它依赖四个 buffer、keyboard、musicstream 和跨帧游戏状态；自动截图没有触发可见标题/关卡画面，因此不能用该 PNG 判断最终视觉。

结合代码与原描述，这不是普通视觉 shader，而是 Shadertoy 里的可玩 Contra 风格横版游戏。

## 代码理解

项目规模很大，约 3600 行。Buffer A 是游戏状态更新器：从前一帧读取 `txPlayer`、`txGameState`、敌人、子弹、桥、boss 等状态，采样 keyboard 获取方向、射击、跳跃，执行碰撞、出生、受击、武器和关卡状态机，最后用 `StoreValue` 把状态写回指定像素。

Buffer B/C/D 分层绘制背景、角色/敌人和 UI/特效。源码中有大量 `Sprite*` 函数，包括地形、丛林、桥、士兵、炮台、Boss、子弹、爆炸、Game Over/Victory 等。Image pass 只从最终 buffer 取样，并通过 `CRTCurveUV`、色差和暗角做 CRT 屏幕效果。

## 重写简介

一个多 buffer 的完整 2D 横版游戏 shader。它用纹理像素保存游戏状态，用 keyboard 输入驱动角色移动/射击/跳跃，用多个绘制 buffer 组合背景、精灵、UI 和 CRT 后期；本地自动截图未能进入可见游戏画面。

## 可复用技巧

- Shadertoy buffer 可以当作小型 ECS/状态表，用固定像素存储实体状态。
- 游戏逻辑和渲染分 pass 拆开，能把复杂交互塞进纯 shader 环境。
- `Sprite*` 函数手写像素图，是无外部贴图复刻复古游戏的可行方式。
- CRT 后期独立放 Image pass，便于替换或关闭。

## 局限

- 当前 render sample 不可信，只能记录为 preview limited。
- 需要 keyboard、音乐和多帧状态初始化，静态自动截图很容易停在黑屏。
- 代码巨大，后续若要深入应单独拆成“状态存储、输入、精灵绘制、后期”专题。
