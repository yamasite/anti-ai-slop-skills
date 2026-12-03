# 对抗 AI 味技能合集

一组用于 AI Agent 的写作与审稿技能，处理套话、重复、模糊表达和缺乏依据的断言。覆盖中文、英文、日文改写，以及技术文档精简、事实审计和对话回复。

## 技能索引

| 技能 | 用途 |
| --- | --- |
| [anti-fluff-writing](skills/anti-fluff-writing/SKILL.md) | 写中文长文时删掉铺垫、重复总结和填充结构。 |
| [anti-fragmentation](skills/anti-fragmentation/SKILL.md) | 合并被拆碎的信息，将共性约束上提到共同层级，减少表格过度拆列和叙述条目化。 |
| [de-ai-voice](skills/de-ai-voice/SKILL.md) | 按用途与受众改写中文、英文、日文，先处理信息与证据，再清理模板语气。 |
| [document-fact-auditor](skills/document-fact-auditor/SKILL.md) | 逐条核查文档断言，生成事实审计 JSON，并用脚本检查审计产物。 |
| [one-line-reply](skills/one-line-reply/SKILL.md) | 对话回复先给结论与行动，减少铺垫、防御性措辞和不必要的免责。 |
| [ste-plain-language](skills/ste-plain-language/SKILL.md) | 按 ASD-STE100 原则改写英文技术内容；正式合规仍需依据官方标准与项目术语。 |
| [tech-doc-occam-razor](skills/tech-doc-occam-razor/SKILL.md) | 审查技术文档段落的必要性、可信来源和重复内容，默认做减法。 |
| [zh-plain-language](skills/zh-plain-language/SKILL.md) | 将内容改成便于找到、理解和使用信息的简明中文。 |

`tech-doc-occam-razor` 的元数据版本为 `0.1-draft`。

## 使用

下载本仓库的 ZIP，或克隆仓库：

```bash
git clone https://github.com/yamasite/anti-ai-slop-skills.git
```

每个技能以独立目录提供，入口为 `SKILL.md`。按所用 Agent 的技能安装方式导入需要的目录；复制时保留整个目录，让相对路径引用的 `references/`、`scripts/`、`assets/` 和 `tests/` 随技能一起安装。

也可以让 Agent 直接读取某个 `SKILL.md`，并按其中的要求读取参考资料。一次选择与当前任务匹配的技能即可。

例如：

```text
读取 skills/de-ai-voice/SKILL.md，按内部协作邮件的用途改写以下文本。
受众是项目同事，保留事实、日期、技术术语和待确认事项。
[粘贴原文]
```

事实审计技能附有 Node.js 校验脚本，用法见该技能的 `SKILL.md`。

## 内容范围

本仓库收录 8 个技能，包含技能入口、参考资料、事实审计模板、校验脚本与测试样例。技能文件保留导入时的内容，打包时过滤 macOS 的 `__MACOSX`、`._*` 和 `.DS_Store` 附带文件。

这些技能用于改善表达和核查内容。`de-ai-voice` 明确禁止根据文风判定作者身份或输出 AI 检测评分。
