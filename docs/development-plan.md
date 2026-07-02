# Shadertoy Lib 开发计划

更新日期：2026-07-02

## 当前基线

- 本地工程已重命名为 `shadertoy-lib`。
- 主数据集 `assets/love-top-1000` 当前 catalog 为 663 个 shader。
- 中文深读知识库当前覆盖 612 个 shader。
- 已生成 663 条中文副标题：`curation/knowledge/generated/shader-subtitles.json`。
- 已生成 663 条本地预览能力矩阵：`curation/knowledge/generated/preview-capabilities.json`。
- Web 查看器已支持本地渲染、中文分析、GLSL 源码、深读原文和原始信息查看。
- Web 查看器已支持预览能力 badge、能力筛选和详情说明。
- Web 查看器已支持 `sound` pass：离屏生成 30 秒 stereo 音频 buffer，并通过 WebAudio 播放。
- 当前还没有 `music` / `musicstream` FFT 输入、麦克风、视频、webcam 或 volume 完整运行时。

## P0：当前明确未完成

### 1. 声音与媒体运行时

当前限制：

- `sound` pass 已能入库、分析、生成音频并播放；浏览器可能要求用户点击授权后才会真正发声。
- `music` / `musicstream` 可以被记录为输入类型，但查看器没有 WebAudio/FFT 管线。
- `video`、`mic`、`webcam`、`volume` 仍属于有限或未完整支持输入。

已完成：

- 给 preview 增加音频状态栏和播放/静音控制。
- 为 `sound` pass 设计 WebAudio 输出管线。

待做：

- 为 `music` / `musicstream` 提供本地音频资源映射和 FFT texture。
- 在 shader 详情里继续细化能力提示：区分 shader 合成声音、外部音乐 FFT、麦克风、视频和 volume。
- 补一组音频/音乐类 shader 的验证样本。

### 2. 剩余中文深读

当前 663 个 shader 中还有 51 个没有深读 Markdown，只能靠 metadata 规则生成副标题。

待做：

- 为剩余 51 个 shader 生成 `curation/deep-generated/shaders/*.md`。
- 对 Top 200 深读做一次人工抽检，统一术语、分类和可复用技巧写法。
- 对复杂 shader 标记二次深读需求，例如 path tracing、fluid、reaction diffusion、多 pass feedback、音频生成。

### 3. AI 调用入口

当前已经有 JSON/JSONL 和 `knowledge:query`，但还不是完整的“AI 可调用服务”。

待做：

- 增加稳定的本地查询 API，例如 `knowledge:serve`。
- 定义 compact context 返回格式：标题、副标题、主题、摘要、技巧、限制、源码路径、截图路径。
- 增加按能力过滤的查询参数：`--topic`、`--has-source`、`--has-render`、`--audio`、`--rights`。
- 增加面向 agent 的“上下文包导出”命令，用于把若干 shader 组合成一次生成任务的参考材料。

## P1：架构与维护

### 4. 脚本模块化

当前 `scripts/build-knowledge-index.ts` 和 `preview/main.ts` 已经偏大，后续功能继续堆进去会难维护。

待做：

- 拆分知识库生成脚本：
  - topic rules
  - Markdown 解析
  - 副标题生成
  - 搜索索引生成
  - Markdown 页面渲染
- 拆分 preview：
  - data loading
  - search/filter
  - renderer lifecycle
  - source/markdown panels
  - capability badges
- 将 `scripts/` 进一步按 `ingest/`、`knowledge/`、`curation/`、`render/` 分目录。

### 5. 渲染能力矩阵

当前已经有机器可读 capability matrix，并已接入 Web 查看器。

已完成：

- 为 663 个 shader 生成 `preview_capability` 类别。
- 输出 `complete`、`visual-only`、`missing-media`、`unsupported-audio`、`unsupported-video`、`unsupported-volume`。
- 在列表、详情页和筛选器中显示 capability badge。
- 在 `shader-index.json/jsonl` 中写入深读记录的预览能力字段。

待做：

- `render:samples` 按能力类别抽样验证。
- 对音频、视频、volume 样本做人工抽检，继续校正规则。

### 6. 自动化测试

当前主要靠 `typecheck`、`build` 和手工 Playwright 验证。

待做：

- 给副标题生成、topic 推断、query scoring 增加单元测试。
- 给 preview 增加 Playwright smoke test。
- 给典型 shader 增加 canvas 非空检查。
- 给知识库生成增加 schema 校验。

### 7. RenderDoc GPU 证据包

RenderDoc 源码已拉取到 `D:\_reference\github\baldurk\renderdoc`，适合作为本地 shader 数据库的可选 GPU 证据层。它不替代本地渲染器，而是给重点 shader 增加 `.rdc` 捕获、最终输出、中间 render target、drawcall、pipeline state 和 resource table。

待做：

- 先选 3 个代表样本做手动捕获：单 pass、multi-pass feedback、纹理/volume 输入。
- 建立 `artifacts/renderdoc/<shader-id>/` 目录规范。
- 定义轻量索引字段：`gpu_evidence_available`、`renderdoc_status`、`renderdoc_capture_path`、`renderdoc_summary`。
- 写 RenderDoc Python replay 导出脚本，输出 `drawcalls.json`、`pipeline.json`、`resources.json` 和关键 render target 图片。
- 在 Web 查看器增加 GPU 证据 tab，展示导出图片和结构化表格，并提供 `.rdc` 文件路径。
- 评估 capture-friendly harness，避免直接依赖普通浏览器 WebGL 捕获。

## P2：体验增强

### 8. Web 查看器增强

待做：

- 过滤器：主题、pass 类型、输入类型、是否有深读、是否有源码、是否完整可预览。
- 列表虚拟滚动，避免数据扩到 1000+ 后性能下降。
- 源码搜索和 pass 快速跳转。
- 同屏显示截图、实时渲染和中文分析。
- 对未支持媒体的 shader 给出清晰的缺失资源列表。

### 9. Shader 改写与实验管理

当前自定义实验已清掉，没有正式的实验管理结构。

待做：

- 建立 `experiments/` 或 `variants/` 目录规范。
- 每个改写 shader 保存来源、修改说明、GLSL、预览截图和生成记录。
- 支持从现有 shader 复制出 variant，再用本地 viewer 打开。
- 对生成/改写结果做版本记录，避免临时文件散落在 preview 目录。

### 10. 数据与报告刷新

待做：

- 在 schema 更新后统一刷新 `reports/` 和 `docs/shader-database-analysis.md`。
- 把 subtitle、capability、rights flags 纳入 corpus summary。
- 增加增量构建，避免每次都全量重写 topic 页面和大 JSON。

## 建议执行顺序

1. 补齐剩余 51 个中文深读，保证知识库全量可读。
2. 拆分 `build-knowledge-index.ts`，避免知识库逻辑继续膨胀。
3. 做 `knowledge:serve`，把当前知识库变成稳定的本地 AI 调用入口。
4. 按 capability 类别扩展 `render:samples` 抽样验证。
5. 继续做音乐/媒体运行时：`music` / `musicstream` FFT、mic、video/webcam 和 volume。
6. RenderDoc 证据包保持为后续可选增强，先不进入当前主线。
