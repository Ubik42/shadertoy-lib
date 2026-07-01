# Chain Spell

```yaml
id: Ms2BRz
name: Chain Spell
author: leon
source_url: https://www.shadertoy.com/view/Ms2BRz
local_folder: assets/love-top-1000/000221-Ms2BRz-Chain_Spell
render_sample: artifacts/render-samples/Ms2BRz-Chain_Spell.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白灰的魔法阵：中心有一颗透明球体，里面像困住风暴/漩涡，外圈环绕断裂链条和半透明三叶形能量带，上方还有向内落下的白色粒子/短线。画面像 raymarch 魔法草图。

## 代码理解

`mapSpell` 负责三组旋转 spell/能量带，`mapChain` 通过 `posChain` 把 torus 链环沿圆周重复并错开，形成断裂链条。`mapCore` 生成中心球内的重复 torus/扰动结构，注释也说它是 storm trapped in a sphere。`getLocalWave` 与 `getWorldWave` 给环和链条添加波动动画。

主 march 循环每步同时查询 `mapSpell`、`mapCore` 和 `mapChain`，使用 volume collision 阈值让能量带和链条都可半透明累积。鼠标可控制相机。源码注释说明使用了 IQ、Mercury、LJ、Koltes、Duke 的代码片段。

## 重写简介

一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spell，再把扰动风暴封进中心球体，通过体积式累积渲染出黑白发光的魔法封印。

## 可复用技巧

- 链条可由 torus 沿圆周重复并交替旋转构造。
- 能量带和实体链条可以共享 march 循环，但使用不同命中阈值和材质。
- 中心球体内嵌扰动核心，是魔法阵类视觉的高识别结构。
- 在文档中记录借用代码来源，比只看最终图更重要。

## 局限

- 源码中未看到明确许可声明。
- 作者说明使用了多位 shader 作者代码片段，后续复用需追踪来源。
- 当前截图是灰度版本，可能没有覆盖动态相机和粒子变化。
