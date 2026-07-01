# 本地渲染验证

## 结论

本地抓取的 `shader.json` 可以通过 `@reindernijhoff/shadertoy` 渲染出可用画面。当前已经验证了单 pass、buffer 多 pass、纯程序 raymarching、程序云、纹理/多 buffer 等类型。

截图输出目录：

```text
artifacts/render-samples
```

渲染报告：

```text
artifacts/render-samples/render-report.json
```

## 已验证样本

| Shader | ID | 类型 | 截图 |
|---|---|---|---|
| Seascape | `Ms2SD1` | 单 pass、纯程序海面 | `artifacts/render-samples/Ms2SD1-Seascape.png` |
| Raymarching - Primitives | `Xds3zN` | 单 pass、SDF/raymarching | `artifacts/render-samples/Xds3zN-Raymarching_-_Primitives.png` |
| Rainforest | `4ttSWf` | 多 pass buffer、地形/云/森林 | `artifacts/render-samples/4ttSWf-Rainforest.png` |
| expansive reaction-diffusion | `4dcGW2` | 多 buffer + texture | `artifacts/render-samples/4dcGW2-_expansive_reaction-diffusion.png` |
| Star Nest | `XlfGRj` | 单 pass、分形星云 | `artifacts/render-samples/XlfGRj-Star_Nest.png` |
| Protean clouds | `3l23Rh` | 单 pass、程序体积云 | `artifacts/render-samples/3l23Rh-Protean_clouds.png` |

## 渲染能力边界

当前预览器适合：

- `image`
- `common`
- `buffer`
- `texture`
- `cubemap`
- `keyboard`

当前预览器有限或不完整支持：

- `volume`
- `video`
- `music`
- `musicstream`
- `mic`
- `webcam`
- `sound` pass 的音频输出

这些类型的数据仍然应该入库，但本地预览需要单独补运行时能力。比如 `volume` 需要 3D texture 支持，`musicstream` 需要外部音频流处理，`sound` pass 需要音频渲染管线。

## 数据库用途

这批数据已经能支撑第一版 Shader 数据库：

- 原始源码：`shader.json` 与拆分 `.glsl`
- 检索元数据：标题、作者、描述、标签、点赞、浏览量、发布时间
- 技术结构：pass 类型、输入资源类型、是否多 buffer、是否依赖媒体
- 视觉入口：缩略图与本地渲染截图
- AI 检索文本：`reports/shader-records.jsonl` 中的 `promptText`

后续 AI 生成 shader 的合理流程不是从零凭空写，而是：

1. 根据用户描述检索相似 shader。
2. 读取相似 shader 的 tags、description、pass 结构和核心 GLSL。
3. 判断目标需要单 pass、multi-pass、texture、feedback 还是 raymarching。
4. 生成或改写 shader。
5. 用本地预览器渲染截图，检查是否符合描述。

## 本地使用

启动交互预览：

```powershell
npm run preview:dev
```

重新生成分析报告：

```powershell
npm run corpus:analyze
```

重新生成样本截图：

```powershell
npm run preview:render-samples
```
