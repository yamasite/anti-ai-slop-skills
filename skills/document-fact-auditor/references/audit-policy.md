# 文档事实审计策略

## 来源记录

每条来源使用 `SRC-YYYYMMDD-NNN`，并记录：

- `kind`：`user_input`、`chat`、`meeting`、`code`、`git`、`operation`、`document`、`api` 或 `external`
- `authority`：`authoritative`、`supporting`、`context_only`、`unknown` 或 `conflicting`
- `authority_basis`：为什么该来源有资格支持对应的准确陈述
- `locator`：稳定且精确的位置，例如消息 ID、时间戳、提交及行号、操作回执或 URL 片段
- `version`、`observed_at`、准确的 `excerpt`、范围明确的 `supports` 以及 `limitations`

不得虚构缺失的元数据。定位或原文摘录为空的来源不能支持任何断言。

## 断言记录

每条原子断言使用 `CLM-YYYYMMDD-NNN`。

断言类型：

| 类型 | 含义 |
|---|---|
| `fact` | 可由外部证据核验的事实陈述 |
| `attribution` | 某人或某来源说过、批准过或决定过某事的陈述 |
| `observation` | 在一次有边界的实际操作中直接观察到的结果 |
| `derived` | 根据已声明前提推导出的结论 |
| `recommendation` | 建议或拟议动作 |
| `hypothesis` | 明确带有不确定性的解释或预测 |

关键性取值为 `critical`、`major` 或 `minor`。除非有证据证明影响较低，否则将安全、权限、兼容性、不可逆副作用、用户可见行为和核心任务结果视为 `critical`。

## 审计结论

| 结论 | 必须满足的含义 |
|---|---|
| `directly_supported` | 引用的证据直接支持断言的原始表述。 |
| `scoped_support` | 证据只支持更窄范围，且正文已经明确采用同样的范围。 |
| `disclosed_inference` | 正文明确标注了推断或不确定性，审计记录了有证据支持的前提和推理过程。 |
| `unsupported_inference` | 断言超出证据范围或完全没有证据，却被表述为已经成立。 |
| `contradicted` | 相关来源与断言冲突，或不同来源彼此冲突。 |
| `unverifiable` | 必须核验，但在已授权且可访问的证据范围内无法完成。 |

`directly_supported` 和 `scoped_support` 至少需要一条来源。每个被引用的来源都必须声明 `direct`、`scope`、`premise` 或 `contradiction` 之一作为证据关系。

`disclosed_inference` 只允许用于 `derived`、`recommendation` 或 `hypothesis`，并且必须满足：

- 至少引用一条来源；
- `premises` 和 `inference` 均非空；
- 使用精确的 `disclosure_location` 指明正文在哪里标注了不确定性或建议性质；
- 除非存在实际操作证据，否则不得声称已经执行或验证。

## 门禁规则

按以下规则设置 `gate.status`：

- 只有不存在无依据、冲突或无法核验的断言，并且所有证据元数据真实完整时，才能设为 `passed`；
- 发现无依据内容、冲突、过期哈希、伪造元数据或契约不一致时，设为 `failed`；
- 只有必需来源或授权不可用，并且至少一条断言为 `unverifiable` 时，才能设为 `blocked`。

只有 `passed` 才允许将 `completion_allowed` 设为 `true`。

汇总计数必须与断言结论完全一致。以下显式 ID 清单也必须与明细一致：

- `disclosed_inference_ids`
- `unsupported_inference_ids`
- `contradicted_ids`
- `unverifiable_ids`

人工决策用于裁决权威性或是否接受风险，但不能把原本缺失的证据追溯性地变成直接支持。人工决策本身应登记为一条新来源。
