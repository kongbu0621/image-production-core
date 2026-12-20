# 架构 · 用参考图生成或整理一张 PNG

## 两个独立入口

从 `index.mjs` 导入。输入为可信本地数据。宽高均为 1 至 4096 的整数。

- `fitImage({source, width, height})` 同步返回 PNG Buffer。source 为静态 PNG Buffer。图片以方形像素为前提，使用 FFmpeg 缩放后补边。
- `await generateImage({prompt, width, height, references}, provider)` 接收非空提示词和可选的 PNG Buffer 数组。提供方声明整数 maxReferences，并用 render(request) 返回 PNG Buffer 或相应 Promise。引用图片按输入顺序复制，传入数量超限时在调用之前拒绝。

## 失败处理

检查 PNG 签名、头部尺寸及首帧解码。错误或无效返回值直接抛出，组件不代写文件、不重试。FFmpeg 子进程单次超时 60 秒。示例只读合成测试图。

## 演进边界

参考图上限、画布和输出检查可以独立于调用方演进。调用方持有输入版本和最终采用权。改变时间单位、字段意义或失败语义时保留当前样例用于回归，破坏兼容性的版本由调用方显式切换。
