---
title: Pi Agent Compaction 压缩机制
published: 2026-09-22T15:01:44+08:00
category: AI 与大模型
tags:
  - AI-Agent
draft: false
publish: true
---

# Pi Agent Compaction 上下文压缩机制

## 1. Compaction 上下文压缩是什么

Pi Agent 的 **Compaction 上下文压缩**，本质上是一种面向长任务的 **Context Checkpoint 上下文检查点机制**。

当 Agent 持续运行、上下文逐渐接近模型的 **Context Window 上下文窗口** 上限时，Pi 不会简单删除历史，而是：

```
Old History 旧历史
        ↓
Structured Summary 结构化摘要

Recent Messages 最近消息
        ↓
Keep Raw 保留原文
```

最终重新构造：

```
System Prompt 系统提示词
+
Compaction Summary 压缩摘要
+
Recent Raw Messages 最近原始消息
```

完整 Session 历史仍然保存在持久化日志中，只是不再全部发送给 LLM。

可以简单理解为：

```
Session Log 完整会话日志
        =
Full Episodic History 完整历史记录

Compaction Summary 压缩摘要
        =
Long-Term Working Memory 长期工作记忆

Recent Raw Messages 最近原始消息
        =
Short-Term Working Memory 短期工作记忆
```

## 2. Trigger Condition 触发条件

Pi 会根据当前上下文 Token 数量判断是否需要执行 Compaction。

核心逻辑：

```
contextTokens
>
contextWindow - reserveTokens
```

常见默认配置：

```
reserveTokens = 16384
keepRecentTokens = 20000
```

### reserveTokens 预留 Token

用于决定：

> 什么时候开始压缩。

Pi 不会等 Context Window 完全耗尽，而是提前预留一部分空间，保证模型还有生成回答、执行工具调用的空间。

### keepRecentTokens 最近上下文保留 Token

用于决定：

> Compaction 后保留多少最近原始上下文。

也就是说：

```
reserveTokens
→ 控制何时压缩

keepRecentTokens
→ 控制压缩后保留多少近期消息
```

此外还支持：

```
/compact
```

进行 **Manual Compaction 手动压缩**。

## 3. Context Overflow Recovery 上下文溢出恢复

Compaction 不仅用于正常的长上下文管理，也可以用于错误恢复。

例如：

```
LLM Request
↓
Context Overflow 上下文溢出
↓
Compaction
↓
Rebuild Context 重建上下文
↓
Retry 重试
```

因此 Compaction 也是 Agent Harness 中的一种：

```
Failure Recovery 故障恢复机制
```

## 4. Cut Point 压缩切分点

Pi 不会把所有历史全部压缩。

它会从最新消息向前扫描，累计 Token。

当最近消息达到大约：

```
keepRecentTokens
```

时，找到一个：

```
Cut Point 切分点
```

例如：

```
M1 M2 M3 M4 M5 | M6 M7 M8 M9 M10
───────────────   ─────────────────
Old History        Recent Messages
旧历史             最近消息
```

压缩后：

```
Summary(M1 ~ M5)
+
M6
M7
M8
M9
M10
```

即：

```
Old History
→ Summary

Recent History
→ Keep Raw
```

## 5. Structure-Aware Cutting 结构感知切分

Pi 不能简单按照 Token 数量直接截断。

因为 Agent 消息通常存在：

```
Assistant Tool Call 助手工具调用
↓
Tool Result 工具结果
```

如果切成：

```
Summary
+
Tool Result
```

那么 Tool Result 就失去了对应的 Tool Call。

因此 Pi 的 Cut Point 是：

```
Structure-Aware 结构感知
```

而不是单纯：

```
Token-Based Truncation 基于 Token 的截断
```

通常会优先选择完整的：

```
Turn Boundary 对话轮次边界
```

进行切分。

## 6. Split-Turn Compaction 单轮拆分压缩

一个 User Turn 可能非常长。

例如：

```
User
↓
Assistant
↓
Tool Call
↓
Tool Result
↓
Assistant
↓
Tool Call
↓
Tool Result
↓
...
```

用户可能只发了一次请求，但 Agent 连续自主执行几十个工具调用。

如果单个 Turn 本身已经超过 `keepRecentTokens`，就无法简单保留整个 Turn。

这时 Pi 会使用：

```
Split-Turn Compaction 单轮拆分压缩
```

将当前 Turn 的前半部分总结。

通常重点保留：

```
Original Request 原始请求

Early Progress 前期进展

Context for Recent Suffix
理解近期剩余上下文所需的信息
```

最终：

```
Turn Prefix 前半轮
        ↓
Summary 摘要

Recent Suffix 最近后半轮
        ↓
Keep Raw 保留原文
```

这个机制保证了：

> 即使用户只发送一次请求，Agent 也可以在一个超长自主执行 Turn 中继续运行。

## 7. Message Serialization 消息序列化

在生成 Summary 之前，Pi 会先把原始 Conversation Messages 转换成适合总结的文本形式。

例如：

```
[User 用户]
Fix authentication

[Assistant 助手]
I'll inspect the authentication flow.

[Assistant Tool Call 助手工具调用]
read("src/auth.ts")

[Tool Result 工具结果]
...
```

目的在于让 Summary Model 明确知道：

> 这些内容是待总结的数据，而不是需要继续执行的当前对话。

## 8. Tool Result Truncation 工具结果截断

Tool Result 往往非常大。

例如：

```
npm test
```

可能输出数万字符。

如果 Summary Model 再完整读取全部 Tool Result，本身也可能造成 Context Overflow。

因此 Pi 会先对大型 Tool Result 做：

```
Truncation 截断
```

然后再执行：

```
Semantic Summarization 语义总结
```

可以理解成两级压缩：

```
Huge Tool Result 超大工具输出
        ↓
Truncation 截断
        ↓
Old Conversation 旧对话
        ↓
Semantic Summary 语义摘要
```

## 9. Structured Summary 结构化摘要

Compaction 不是简单执行：

```
“请总结以上内容”
```

而是生成结构化的 Agent State Checkpoint。

推荐统一记成：

```
## Goal 目标

## Constraints & Preferences 约束与偏好

## Progress 进展
- Done 已完成
- In Progress 进行中
- Blocked 受阻

## Key Decisions 关键决策

## Next Steps 下一步

## Critical Context 关键上下文

## Read Files 已读取文件

## Modified Files 已修改文件
```

这些字段分别用于保存：

### Goal 目标

Agent 当前最终想完成什么。

### Constraints & Preferences 约束与偏好

用户要求、技术限制、实现约束等。

### Progress 进展

当前任务状态。

```
Done 已完成
In Progress 进行中
Blocked 受阻
```

### Key Decisions 关键决策

已经做出的重要设计或实现决策。

### Next Steps 下一步

Agent 接下来应该继续执行什么。

### Critical Context 关键上下文

如果丢失就会影响后续推理的重要信息。

### Read Files 已读取文件

Agent 已经查看过哪些文件。

### Modified Files 已修改文件

Agent 已经编辑或修改过哪些文件。

## 10. Task State 任务状态，而不是聊天摘要

Compaction 真正想保存的并不是：

```
Conversation History 对话历史
```

而是：

```
Task State 任务状态
```

包括：

```
当前目标
已完成工作
正在进行的工作
阻塞问题
关键决策
错误信息
下一步行动
读取过的文件
修改过的文件
```

因此可以把 Compaction 理解成：

```
Transcript 对话记录
        ↓
State Extraction 状态提取
        ↓
Agent Checkpoint Agent检查点
```

## 11. Cumulative File Tracking 累积文件追踪

Coding Agent 在 Compaction 时，还会单独追踪文件状态。

例如第一次：

```
Read Files 已读取文件
- auth.ts
- user.ts

Modified Files 已修改文件
- auth.ts
```

之后又读取：

```
database.ts
```

并修改：

```
api.ts
```

第二次 Compaction 时，会把之前的文件状态继续继承。

形成：

```
Compaction #1
↓
File State 文件状态
↓
New File Operations 新文件操作
↓
Compaction #2
↓
Cumulative File State 累积文件状态
```

这种状态不完全依赖 LLM 自己总结，而是可以由代码辅助维护。

## 12. Incremental Compaction 增量式压缩

Compaction 可以多次发生。

第一次：

```
History A
↓
Summary S1

+
Raw B
```

之后继续执行：

```
S1
+
B
+
C
```

第二次：

```
S2 = Update(S1 + B)

+
Raw C
```

可以表示为：

```
S1 = summarize(H1)

S2 = update(S1, H2)

S3 = update(S2, H3)
```

因此 Pi 的 Compaction 属于：

```
Rolling Summary 滚动摘要

Incremental Checkpoint 增量检查点
```

而不是每次从头重新总结完整 Session。

## 13. Sliding Recent Window 滑动近期窗口

第一次压缩时：

```
AAAAAAA | BBBB
Summary   Raw
```

随着任务继续：

```
AAAAAAA BBBB | CCCC
   Summary      Raw
```

再继续：

```
AAAAAAA BBBB CCCC | DDDD
      Summary        Raw
```

也就是说：

> 原本属于 Recent Raw Messages 的内容，随着时间推移，也会逐渐被吸收到新的 Summary 中。

可以理解为一个不断向前移动的：

```
Sliding Context Window 滑动上下文窗口
```

## 14. CompactionEntry 压缩记录

Compaction 完成后，Session 中会保存一个类似：

```
CompactionEntry
```

的记录。

其中重要字段包括：

```
summary
→ 压缩摘要

firstKeptEntryId
→ 第一条继续保留原文的消息 ID

tokensBefore
→ 压缩前 Token 数

details
→ 其他压缩状态
```

其中最关键的是：

```
firstKeptEntryId
```

它表示：

> Summary 覆盖到哪里，从哪条消息开始继续保留原始上下文。

## 15. Context Reconstruction 上下文重建

Compaction 完成以后，下一轮 LLM 不再看到全部历史。

而是重新构造：

```
System Prompt 系统提示词
+
Compaction Summary 压缩摘要
+
Messages From firstKeptEntryId
从 firstKeptEntryId 开始的原始消息
```

即：

```
Full Session 完整会话
        ↓
Projection 投影
        ↓
Compact Context 压缩上下文
        ↓
LLM
```

## 16. Lossy Compression 有损压缩

Compaction 本质上是：

```
Lossy Compression 有损压缩
```

例如原始 Tool Result：

```
src/auth.ts:347
expected X
received Y
```

经过 Summary 后可能只剩：

```
Authentication test failed.
认证测试失败。
```

具体：

```
line number 行号
expected value 预期值
received value 实际值
```

可能已经丢失。

因此 Compaction 更适合保存：

```
Semantic State 语义状态
Task Progress 任务进度
Key Decisions 关键决策
Next Actions 下一步行动
```

而不是精确保存所有底层细节。

## 17. Summary Drift 摘要漂移

多次 Compaction 后：

```
History
↓
S1
↓
S2
↓
S3
↓
S4
```

LLM 每次都在基于之前的 Summary 继续总结。

因此可能出现：

```
Information Loss 信息丢失
↓
Semantic Simplification 语义简化
↓
Incorrect Summary 错误总结
↓
Error Propagation 错误传播
```

这种问题称为：

```
Summary Drift 摘要漂移
```

因此不能把关键系统状态完全交给 Compaction Summary。

## 18. Deterministic State 确定性状态

对于安全 Agent，一些关键状态不能只记录在自然语言 Summary 中。

例如：

```
Capability 能力权限

Grant 授权

Budget 预算

Approval 审批状态

Permission 权限

Execution Status 执行状态

Evidence ID 证据 ID

Coverage State 覆盖状态
```

这些状态更适合由：

```
Code 代码
+
State Store 状态存储
```

确定性维护。

而 LLM / Compaction 更适合负责：

```
Semantic Understanding 语义理解

Exploration 探索

Summarization 归纳总结

Hypothesis 假设生成

Planning 规划
```

核心原则：

```
LLM 模型
负责模糊语义

Code 代码
负责确定性状态与系统不变量
```

## 19. 整体流程

完整流程可以总结为：

```
Agent Running Agent运行
        ↓
Build Session Projection 构建会话投影
        ↓
Estimate Context Tokens 估算上下文Token
        ↓
Reach Threshold? 是否达到阈值
        ↓
Find Cut Point 寻找切分点
        ↓
Check Turn Boundary 检查轮次边界
        ↓
Split Turn if Necessary 必要时拆分单轮
        ↓
Serialize Messages 序列化消息
        ↓
Truncate Large Tool Results 截断大型工具结果
        ↓
Generate / Update Summary
生成或更新摘要
        ↓
Create CompactionEntry
创建压缩检查点
        ↓
Persist Session 持久化会话
        ↓
Rebuild Context 重建上下文
        ↓
System Prompt
+
Compaction Summary
+
Recent Raw Messages
        ↓
Continue Agent Execution
继续Agent执行
```

## 20. 一句话理解

Pi Agent 的 Compaction 可以概括为：

> **将较老的 Agent 执行历史压缩成结构化的 Task State Summary，同时保留最近一段高精度 Raw Context，从而在有限 Context Window 中维持长期任务连续性。**

简单表示：

```
Old Context 旧上下文
        ↓
Summary 长期低分辨率记忆

Recent Context 最近上下文
        ↓
Raw 短期高分辨率记忆

Full Session 完整会话
        ↓
Persistent History 持久化完整历史
```

## 21. 面试速答

> Pi Agent 的 Compaction 本质上是一种 **Incremental Context Checkpoint 增量式上下文检查点机制**。
>
> 当上下文接近模型的 Context Window 上限时，系统会根据 Token Budget 找到合适的 Cut Point，将较老的历史压缩成 Structured Summary，同时通过 `keepRecentTokens` 保留最近一部分 Raw Messages。
>
> 在切分过程中，它会考虑 Turn Boundary 和 Tool Call / Tool Result 的结构关系，避免简单的 Token 截断；如果单个 Agent Turn 本身过长，则使用 Split-Turn Compaction。
>
> Summary 主要保存 `Goal 目标`、`Constraints & Preferences 约束与偏好`、`Progress 进展`、`Key Decisions 关键决策`、`Next Steps 下一步`、`Critical Context 关键上下文`，以及 `Read Files 已读取文件`、`Modified Files 已修改文件`。
>
> 后续再次触发压缩时，会基于 Previous Summary 和新产生的历史进行增量更新。最终模型看到的是 `System Prompt + Compaction Summary + Recent Raw Messages`。
>
> 由于 Compaction 属于 Lossy Compression 有损压缩，所以权限、审批、Budget、Execution Status 等关键状态应该由代码和 State Store 确定性维护，而不能只依赖 LLM Summary。
