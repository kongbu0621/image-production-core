# image-production-core

用参考图生成或整理一张 PNG。插画工具和素材批处理程序需要明确的目标尺寸，也需要知道后端能否保留全部参考图。

可在本机将单张 PNG 等比缩放、居中补黑边，或向调用方提供的渲染器提交文字与参考图，验证返回图片是否可解码且画布尺寸符合请求。

**下一阶段设计 · 选区裁切与多图参考**　[需求](docs/requirements.md#下一阶段需求) · [架构](docs/architecture.md#下一阶段架构) · [实施与验收](docs/implementation.md#下一阶段实施与验收)。提案中的新接口尚未发布。

[指定构图与静态分层](docs/architecture.md#指定构图与静态分层)　指定构图时，调用方仍需核对保留区域和有效像素。静态分层单独评估。

## 在本地试用

Node.js 22 以上。安装 FFmpeg 并确保在 PATH 上。源码无第三方 npm 依赖，进入仓库根目录运行。

```sh
npm run check
npm run demo
```

示例将 240×160 合成测试图放入 360×640 画布，在新建的 demo- 目录写出 fit.png。FFmpeg 需支持 lavfi、PNG、scale 和 pad。

在自己的程序中可以直接接收图片字节。

```js
import { readFileSync } from 'node:fs'
import { fitImage } from './index.mjs'
const png = fitImage({ source: readFileSync('input.png'), width: 720, height: 1280 })
```

## 当前边界

未附带生成模型，不支持局部遮罩或自动判断画风。仓库使用独立的公开示例，避免上传业务参数、受限媒体、凭据或本机路径。

[需求](docs/requirements.md) · [架构与接口](docs/architecture.md) · [实施与验收](docs/implementation.md) · [建仓依据](docs/formation.md)
