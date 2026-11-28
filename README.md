# Understanding Lab · 知构

看见一个关系，亲手改一个条件，再用自己的话解释它。一个独立、离线优先的视觉理解实验室。代码延续 Understanding Lab v0.1.0，并从 [Vibe Learning](https://github.com/Tasihi89/vibe-learning) 的逐步展开、局部追问和复述纠偏中学习。

## 直接试

打开 `index.html`，从水箱课进入「变量实验」：锁住出水，改变进水，比较两种情况，再回到同一张图看 0–6 秒如何到满或空。先预测，再揭晓。最后收起原图，输入自己的解释，看看哪些关系被识别、哪些需要补条件。

- **三组可离线运行的公共教学样例：** 水箱、电路、住宅抵押的条件化示例。后者是受限教学模型，不应用来判断具体案件。
- **图中追问：** 把问题留在节点上，可在已有问题底下追问。没有连接模型时仍显示该节点的已写解释。问题保存在本浏览器。
- **同一画面继续推理：** 水箱的空间布局不变，改变变量只更新相应的水量和轨迹；在课程之间显式说清哪些推理动作可迁移，哪些物理或法律结论不可复制。
- **闭图复述：** 只读取真实输入，保留逐字证据和未识别状态，给一处优先修正，不输出掌握评分。离线识别有限，不能替代老师。
- **资料草稿室：** 可离线看公开样例；启用模型后，将本人主动确认的一段来源转成三步关系草稿，引用源句可核对。只验格式和行号，语义仍需人审。
- **记录与交接：** 可导出纯内容、Learning Objects、全量事件，或单课视觉学习格式；可导入已有记录，不自动改任何真实学习总账。

## 本机运行

无需 Mac，也不必安装 Claude Code。生成的单 HTML 无运行依赖，桌面与手机浏览器均可打开。Node 本机服务用于可选模型调用。

```sh
npm run build
npm start
```

打开终端显示的本机地址。默认不配置模型，所有静态能力仍可用。设环境变量后重启：

| 变量 | 用途 |
| --- | --- |
| `ULAB_PROVIDER` | `openai`（Chat Completions 兼容）、`anthropic` 或 `ollama` |
| `ULAB_MODEL` | 端点实际支持的模型 ID |
| `ULAB_API_KEY` | 只在服务器环境变量中使用；通常本地 Ollama 无需 |
| `ULAB_BASE_URL` | 可选 API 基地址，HTTP 仅允许本机；远端需 HTTPS |
| `ULAB_PORT` / `ULAB_TIMEOUT_MS` | 可选本机端口与请求超时 |

本机服务不是公网部署模板。模型调用需二次确认，只发送本次内容和对应的公开依据（或明确提交的资料段），不上传历史。不要把私有材料、用户导出或密钥提交到 Git；不要把可信证书或账号认证信息贴入浏览器端。模型建议与课程事实视觉上分开。

## 开发与测试

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:browser
```

想复用已安装的 Chromium，可为浏览器测试设置 `CHROMIUM_PATH`；`ULAB_SCREENSHOTS` 可留验收图。自动化接口测试使用模拟响应，不消耗模型额度。见 [协议](docs/PROTOCOL.md)、[上游对照](docs/UPSTREAM.md) 和 [验收记录](docs/QA.md)。

## 许可

[MIT](LICENSE)。Vibe Learning 的辅助代码保留 Tasihi89 的版权与许可，[引用与附带许可说明](docs/UPSTREAM.md)。本项目不是上游的 GitHub Fork，也不暗示上游作者背书。
