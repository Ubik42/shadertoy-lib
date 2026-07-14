# RenderDoc 集成分析

更新日期：2026-07-02

## 本地来源

- 源码位置：`D:\_reference\github\baldurk\renderdoc`
- 分支：`v1.x`
- 本地版本：`2fc0bc0 Ignore swizzles on resources and ensure no OOB swizzles are processed`
- 项目主页：https://github.com/baldurk/renderdoc
- 官方文档：https://renderdoc.org/docs/
- 当前参考 release：`v1.44`，发布时间 `2026-05-01`

## 结论

RenderDoc 适合作为 shadertoy-lib 的“GPU 证据层”，不是本地渲染器替代品。它可以把某个 shader 的实际一帧执行拆成 capture 文件、draw call、资源表、管线状态、渲染目标和纹理导出，再挂回我们的 shader 数据库。

现有知识库主要由三类材料组成：

- GLSL 源码和 Shadertoy metadata。
- 本地渲染截图。
- 中文深读 Markdown 和 AI 检索索引。

RenderDoc 可以补第四类材料：

- `.rdc` 捕获文件：完整帧级调试入口。
- `final-target.png`：最终颜色输出。
- `intermediate-targets/*.png`：Buffer A/B/C/D、Cubemap、Render Target 等中间结果。
- `drawcalls.json`：action/event 列表、pass 名称、输出目标、输入资源。
- `pipeline.json`：当前 draw 的 shader、绑定纹理、sampler、uniform/constant buffer 摘要。
- `resources.json`：纹理、buffer、framebuffer、render target 资源表。
- `debug-notes.md`：人工或脚本整理的像素历史、NaN/INF、缺失资源、异常 draw call 说明。

## 能配合数据库做什么

### 1. 渲染可信度证据

数据库里的 `render_sample` 只能证明“有一张图”。RenderDoc 证据包可以证明这张图背后的执行状态：

- 使用了哪些 pass。
- 每个 pass 实际读写了哪些资源。
- 哪些纹理或 buffer 没有绑定成功。
- 是否出现 API validation message。
- 最终输出来自哪个 render target。

这能让 `render_available` 从简单布尔值升级为更可信的能力分级。

### 2. 多 pass 学习材料

很多 Shadertoy shader 的关键不在单个 `image.glsl`，而在 Buffer A/B/C/D 的反馈关系。RenderDoc 的 event browser、resource usage、texture list 可以帮助生成：

- pass 执行顺序。
- buffer 读写依赖。
- 中间 buffer 截图。
- feedback loop 的实际生命周期。

这些材料适合写入 `multi-pass-feedback` 主题页，让 AI 和人都能看懂“上一帧数据如何进入下一帧”。

### 3. 本地渲染器排障

当本地预览与预期画面不一致时，RenderDoc 可以定位问题层级：

- shader 编译或链接失败。
- uniform 值不对，例如 `iResolution`、`iTime`、`iFrame`。
- channel 输入错位。
- texture sampler 参数不一致。
- framebuffer 或 render target 写入异常。
- NaN/INF、全黑、全透明、尺寸错误。

这些结果可以回写到数据库的 `preview_capability` 和 `render_notes`。

### 4. AI 生成和改写的验收

后续做“按描述生成 shader”或“复制现有 shader 做变体”时，截图只能看结果。RenderDoc 可以用于验收结构：

- 是否仍然只有预期 pass。
- 是否引入了不必要的高成本 draw。
- 是否出现未绑定资源。
- 是否在固定视角、固定帧下稳定输出。
- 是否保留了原 shader 的核心结构。

这适合与 `variants/` 或 `experiments/` 目录配套。

### 5. 像素级解释

对某个画面像素，RenderDoc 可以通过 pixel history 和 shader debug 能力解释：

- 哪个 draw 修改了这个像素。
- 深度、混合、覆盖关系是什么。
- 某些 API 下可以进入 shader 调试，逐步查看变量。

注意：官方文档里 shader debugging 当前主要支持 D3D11、D3D12、Vulkan；OpenGL/WebGL 路线不能把源级调试作为基础能力。

### 6. 性能与复杂度标注

RenderDoc 的 GPU counter、action timing 和 replay 信息可以给数据库增加复杂度证据：

- draw/action 数量。
- render target 数量。
- texture/buffer 资源规模。
- GPU counter 可用时的样本、耗时或瓶颈信号。

这比只看源码行数更可靠，适合给复杂 shader 打上 `heavy`、`multi-buffer-heavy`、`texture-heavy` 等标记。

## 建议的数据结构

第一阶段不把 RenderDoc 信息直接塞进主记录的大字段里，而是采用引用式结构：

```json
{
  "id": "Ms2SD1",
  "renderdoc": {
    "status": "manual-captured",
    "api": "OpenGL",
    "capture_path": "artifacts/renderdoc/Ms2SD1/capture.rdc",
    "exports_path": "artifacts/renderdoc/Ms2SD1/exports",
    "thumbnail_path": "artifacts/renderdoc/Ms2SD1/thumbnail.png",
    "final_target_path": "artifacts/renderdoc/Ms2SD1/exports/final-target.png",
    "drawcalls_path": "artifacts/renderdoc/Ms2SD1/drawcalls.json",
    "pipeline_path": "artifacts/renderdoc/Ms2SD1/pipeline.json",
    "resources_path": "artifacts/renderdoc/Ms2SD1/resources.json",
    "notes_path": "artifacts/renderdoc/Ms2SD1/debug-notes.md",
    "warnings": []
  }
}
```

推荐目录：

```text
artifacts/renderdoc/
  <shader-id>/
    capture.rdc
    thumbnail.png
    drawcalls.json
    pipeline.json
    resources.json
    debug-notes.md
    exports/
      final-target.png
      buffer-a.png
      buffer-b.png
```

知识索引里只保留轻量字段：

- `renderdoc_status`
- `renderdoc_capture_path`
- `renderdoc_exports`
- `renderdoc_summary`
- `gpu_evidence_available`

这样 `shader-index.jsonl` 仍然适合 RAG ingestion，不会被大文件路径和长结构污染。

## 自动化链路设计

建议新增三段命令，但先从手动样本验证开始：

```powershell
npm --prefix tooling run renderdoc:capture -- --id=Ms2SD1 --frame=120
npm --prefix tooling run renderdoc:export -- --id=Ms2SD1
npm --prefix tooling run knowledge:build
```

预期流程：

```text
shader id
  -> 打开固定 shader 预览或 capture-friendly harness
  -> RenderDoc 捕获一帧
  -> 保存 artifacts/renderdoc/<id>/capture.rdc
  -> Python replay 脚本导出最终 RT、中间 RT、drawcall/resource/pipeline JSON
  -> knowledge:build 把证据引用合并进 shader-index
  -> preview 显示 GPU 证据页
```

## 前端查看器形态

Web 查看器不需要直接解析 `.rdc`。建议新增一个“GPU 证据”面板：

- 顶部显示捕获状态、API、捕获时间、RenderDoc 版本。
- 显示最终输出和中间 buffer 图片。
- 显示 pass/drawcall 表格。
- 显示资源依赖表：读资源、写资源、尺寸、格式。
- 提供 `.rdc` 文件路径，方便在 RenderDoc 桌面应用里打开。
- 将异常信息合并到 capability badge。

人类学习时看图片、表格和中文说明；需要深挖时打开 `.rdc`。

## 捕获路线

### 路线 A：手动捕获

适合第一批样本验证。

1. 用 RenderDoc UI 启动本地预览宿主。
2. 固定 shader、分辨率、帧号。
3. 手动捕获一帧。
4. 用脚本导出结构化证据。

优点是快，适合确认价值；缺点是不能规模化。

### 路线 B：命令行捕获

RenderDoc 的 `renderdoccmd capture` 可以启动目标程序并注入捕获层，支持 capture file、working dir、API validation、wait-for-exit 等选项。

适合做：

- 固定 shader 的自动捕获。
- CI 或批处理样本。
- 对比不同 renderer 改动前后的帧。

### 路线 C：应用内 API

RenderDoc in-application API 支持程序主动调用 `StartFrameCapture` 和 `EndFrameCapture`。这对我们的目标最稳定，因为 shader 预览可以在准确的帧号、准确的 pass 后触发捕获。

适合后续做 native/OpenGL 或 Electron capture harness。

## 约束

- 浏览器 WebGL 捕获不应作为第一阶段核心路线。Chrome 的 GPU 进程、sandbox、ANGLE/D3D 后端和子进程注入都会带来不稳定性。
- 更稳的路线是做一个 capture-friendly harness：OpenGL/GLFW、ANGLE 或 Electron，并在宿主内主动控制捕获时机。
- RenderDoc 不能解决声音播放、音频频谱输入或浏览器权限问题；这些已经由本地预览运行时负责，RenderDoc 只适合作为 GPU 帧证据层。
- `.rdc` 文件可能很大，不适合直接进入 AI 上下文或 Git 常规变更。
- 捕获可移植性依赖显卡、驱动和 API，数据库里要记录 capture 环境。
- RenderDoc 官方讨论场景强调调试自己创建的程序；我们的本地预览宿主属于可控程序，适合使用。

## 推荐落地顺序

### P0：手动样本

- 安装或定位本机 RenderDoc 可执行文件。
- 选 3 个样本：`Seascape`、一个多 pass feedback、一个纹理/volume shader。
- 手动捕获并导出 thumbnail/final target。
- 验证 `.rdc` 能在本机稳定打开。

### P1：证据包 schema

- 增加 `artifacts/renderdoc/<id>/` 目录规范。
- 增加 `renderdoc-manifest.json` 或把轻量字段并入 `shader-index.json`。
- `knowledge:query --json` 返回 `gpu_evidence_available` 和证据路径。

### P2：Replay 导出脚本

- 使用 RenderDoc Python API 打开 `.rdc`。
- 导出最终颜色输出和关键中间 target。
- 遍历 root actions 生成 drawcall tree。
- 读取 pipeline state、shader reflection、resource table。

### P3：自动捕获 harness

- 建立最小 capture-friendly shader 运行器。
- 固定分辨率、时间、帧号和输入资源。
- 用 RenderDoc API 或 `renderdoccmd capture` 保存 `.rdc`。
- 与 `render:samples` 建立同一套样本选择逻辑。

### P4：Web 查看器集成

- 在 shader 详情页增加 GPU 证据 tab。
- 对 drawcall/resource/pipeline JSON 做表格展示。
- 在 capability badge 中合并 RenderDoc 发现的异常。

## 近期建议

先不要编译 RenderDoc 源码，也不要一开始就追求批量自动捕获。最有价值的下一步是做 3 个代表样本的手动证据包，把“截图、源码、中文分析、GPU 证据”在数据库里串起来。确认对 AI 查询和人类学习真的有增益后，再做自动化。
