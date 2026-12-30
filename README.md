# CommandCode 会话请求头插件（dsh-commandcode-session）

给挂在 `@deepseek-ai/dsh-llm-pi-ai` 上的 CommandCode 路由统一注入 `CommandCode-Session-Id` 请求头。

## 为什么需要它

CommandCode Provider API 自 2026-12-23 起强制要求会话 ID 请求头，缺失时返回 `400 session_id_required`。
而 `llm-pi-ai`：

1. 底层 `pi-ai` 对非 OpenRouter 默认关闭 session affinity 请求头；
2. `llm-pi-ai` 把 `compat.sendSessionAffinityHeaders` 和 `compat.sessionAffinityFormat` 标记为 `withhold`，不能通过 `cordis.patch.yml` 的 `compat` 配置开启。

本插件通过 DSH 官方提供的 `llm-pi-ai/request-headers` waterfall 补头：

- 匹配 `provider` 含 `commandcode` 或 `baseURL` 含 `commandcode.ai` 的请求，其他渠道完全不动；
- 优先使用当前 DSH 调用的 `sessionId`（每个对话一个稳定值、对话内复用，符合官方语义）；
- 若某次内部调用没有传 `sessionId`，使用本插件本次激活时生成的兜底 UUID，避免再报 400；
- 若调用方已显式设置 `CommandCode-Session-Id`，不覆盖。

## 安装

在任何一套 DeepSeek Harness（版本需带 `llm-pi-ai/request-headers` 钩子，本机 0.4.0-rc.2 已验证）里：

**插件（Plugins）→ 添加插件（Add plugin）→ 选择本目录**。

或在该 profile 下用 CLI / `plugin_manager` 安装本地目录。安装后启用即生效，不依赖任何第三方插件。
