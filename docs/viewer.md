# Web 查看器

启动：

```powershell
npm run preview:dev
```

默认地址：

```text
http://127.0.0.1:5177/preview/
```

## 功能

- 本地渲染 shader。
- 搜索标题、作者、标签、中文分析、学习分类和技术路径。
- 查看中文分析、深读原文、GLSL 源码和原始 metadata。
- 打开原站 Shadertoy 链接。
- 打开深度教学手册。
- 显示本地预览能力和帧率。
- 支持用户备注自动保存。
- 支持 sound pass、本地/合成音频纹理、mic、webcam、video 和 volume 预览能力。

## 前端数据来源

- `assets/love-top-1000/index.json`
- `curation/knowledge/generated/shader-index.json`
- `curation/knowledge/generated/shader-subtitles.json`
- `curation/knowledge/generated/preview-capabilities.json`
- `curation/knowledge/generated/related-index.json`
- `curation/knowledge/generated/shader-learning-map.json`
- `curation/knowledge/user-notes.json`
