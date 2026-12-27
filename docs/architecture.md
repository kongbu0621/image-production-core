# 架构 · 用参考图生成或整理一张 PNG

## 两个独立入口

从 `index.mjs` 导入。输入为可信本地数据。宽高均为 1 至 4096 的整数。

- `fitImage({source, width, height})` 同步返回 PNG Buffer。source 为静态 PNG Buffer。图片以方形像素为前提，使用 FFmpeg 缩放后补边。
- `await generateImage({prompt, width, height, references}, provider)` 接收非空提示词和可选的 PNG Buffer 数组。提供方声明整数 maxReferences，并用 render(request) 返回 PNG Buffer 或相应 Promise。引用图片按输入顺序复制，传入数量超限时在调用之前拒绝。

## 失败处理

检查 PNG 签名、头部尺寸及首帧解码。错误或无效返回值直接抛出，组件不代写文件、不重试。FFmpeg 子进程单次超时 60 秒。示例只读合成测试图。

## 演进边界

参考图上限、画布和输出检查可以独立于调用方演进。调用方持有输入版本和最终采用权。改变时间单位、字段意义或失败语义时保留当前样例用于回归，破坏兼容性的版本由调用方显式切换。

## 下一阶段架构

提案尚未实现。拟从 `index.mjs` 新增异步入口 `prepareImage(request, provider?)`，保留 `fitImage` 和 `generateImage` 的参数、返回值及错误语义。

- 请求包含 `mode`、`width`、`height`，画布沿用现行限制。`fit` 模式仅另收一项 `source`，无需提供方。`generate` 模式另收非空 `prompt` 和可省略的 `references` 数组，默认空数组，需要提供方。两种模式混用字段时报错。
- `source` 和每个参考项均为 `{bytes, crop?}`。在 `region.mjs` 校验静态 PNG Buffer，并将缺省选区展开为全图。`crop` 为 `{x, y, width, height}`，四项取安全整数。左上角为原点，起点非负，宽高为正，右、下边界不含且不得超出原图。先检查全部选区和参考上限，再由 FFmpeg 按原像素裁切，禁止自动移框。
- 本地路径将裁片交给 `fitImage`，生成路径将各裁片按序交给 `generateImage`。成功返回 `{bytes, width, height, regions}`，其中 `bytes` 为结果 PNG，`regions` 按输入顺序列出展开的矩形，本地路径为一项。非法结构抛 TypeError，越界抛 RangeError，解码、渲染及输出校验错误向上传递。失败不返回部分结果，不自动重试。

## 指定构图与静态分层

现有 `fitImage` 保全图并补边，`generateImage` 按声明能力传参考图。二者都不承担选区决策。现阶段由调用方用人工工具导出独立的派生图。未来的本地运算也可交付同尺寸 PNG。调用方保留原图版本、操作参数、输出摘要与用途。

1. 按解码后的方形像素画布、左上原点和左闭右开边界表示选区。`prepareImage` 拟校验选区非空且界内。调用方另查保留区、边界留量、有效像素和允许放大率。局部图要求铺满时，裁片与画布比例不合应重新取景。允许留边时，明确选择 `fit`，等比缩放补边后解码复查尺寸。禁止暗中拉伸或移框。
2. 静态分层不在 `prepareImage` 参数内。若另行扩展，固定底板坐标、图层版本、顺序、透明度与遮罩。先合成板内图文，再随底板变换到目标画布，按约定叠前景遮挡。位置不明、变换退化、遮罩尺寸不符均返回具体失败。多时点由调用方逐次提供静态状态。
3. 保留现有尺寸、超时与可信输入限制。未来需约束总解码像素与层数，超预算在分配前拒绝。每次独立处理，不覆盖原图、不静默请求远端。

[需求](requirements.md#指定构图与静态分层) · [实施与验收](implementation.md#指定构图与静态分层)
