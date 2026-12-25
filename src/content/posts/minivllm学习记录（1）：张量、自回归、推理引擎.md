---
title: minivllm学习记录（1）：张量、自回归、推理引擎
published: 2026-10-27T15:03:55+08:00
category: AI 与大模型
tags:
  - LLM推理
draft: false
publish: true
series: "minivllm 学习记录"
---

# 张量就是数表

## Tensor（张量）

Tensor 是用于数值计算的多维数组，三个核心属性：

- `shape`：张量形状，例如 `(2, 3)`。
- `dtype`：元素数据类型，例如 `float32`、`int64`。
- `device`：计算设备，例如 `cpu`、`mps`。

其他属性：`ndim` 表示维度数量，`numel()` 表示元素总数。

## 创建 Tensor

```
torch.tensor(data, dtype=torch.float32)  # 列表转 Tensor
torch.zeros((2, 3))                     # 全零 Tensor
torch.ones((2, 3))                      # 全一 Tensor
```

Tensor 相比 Python List，支持高效的张量运算及 GPU 计算。

## 索引

- `t[i]`：取第 i 行。
- `t[:, j]`：取第 j 列。
- `t[-1]`：取最后一行。
- `t[:, -1]`：取最后一列。
- `t[0, 1]`：取指定元素。

**整数索引通常消除对应维度，切片索引保留维度。**

## 沿轴聚合：dim

`dim` 指定**被聚合的维度**，而不是保留的维度。

假设 `x.shape = (2, 3)`：

```
x.sum(dim=0)   # 按列求和 → (3,)
x.sum(dim=1)   # 按行求和 → (2,)
x.mean(dim=0)  # 按列求平均 → (3,)
```

- `keepdim=False`：默认删除被聚合的维度。
- `keepdim=True`：保留该维度，但长度变成 1。

## 矩阵乘法

矩阵乘法：**A 的行与 B 的列对应相乘，再求和。**

Shape 规则：

```
(m, k) @ (k, n) → (m, n)
```

**中间必须相等，结果保留两边。**

- `a * b`：逐元素相乘，支持广播。
- `a @ b`：矩阵乘法。
- `torch.matmul(a, b)`：矩阵乘法，支持批量矩阵乘等。

矩阵乘法是 Transformer 线性层和 Attention 的基础。

## Device（计算设备）

```
x.device        # 查看设备
x.to("mps")     # 移动到 Apple GPU
x.to("cpu")     # 移动到 CPU
```

`.to()` 返回目标设备上的 Tensor，不会直接修改原变量。

普通矩阵运算要求参与计算的 Tensor 位于兼容的设备上。

## last_token_logits

Logits 是模型对候选 Token 的**原始预测分数，不是概率**。

模型输出 Shape：

```
(B, L, V)
B = Batch Size
L = Sequence Length
V = Vocabulary Size
```

提取最后位置的预测分数：

```
last_logits = logits[0, -1, :]  # (1, L, V) → (V,)
next_token = torch.argmax(last_logits)
```

- `logits[0, -1, :]`：取第一条序列最后位置的全部候选分数。
- `argmax()`：返回最高分对应的 Token ID。

**自回归生成只需要最后位置的 Logits 来预测下一个 Token。**

## 核心总结

**Tensor 是 LLM 推理的数据基础：Shape 决定结构，矩阵乘法完成特征计算，Device 决定计算位置，Logits 用于预测下一个 Token。**

# 自回归

## 自回归基础概念

**自回归（Autoregressive）**：模型每次预测一个 Token，将其追加到序列，再继续预测。

核心流程：

**Forward → Logits → Sampling → Append → 判断停止条件 → 循环**

- **Forward**：模型前向计算，输出 Logits。
- **Sampler**：根据 Logits 选择下一个 Token。
- **Generation Loop**：控制生成循环、Token 拼接与停止条件。

## Token 与 Tokenizer

- **Token**：模型处理文本的基本单位，可以是字、词、词片段或特殊符号。
- **Token ID**：Token 在词表中的整数编号。
- **Tokenizer**：负责文本与 Token IDs 之间的编码、解码。
- **input_ids**：模型接收的整数 Tensor，单条序列 Shape 通常为 `(1, L)`。
- **EOS**：序列结束符，用于提前终止生成。

模型预测的是下一个 Token 的分数，通过采样选出 Token ID，最后由 Tokenizer 解码成文本。

## generate_naive：自回归生成循环

```
@torch.no_grad()
def generate_naive(model, input_ids, max_new_tokens, eos_token_id=None):
    ids = input_ids

    for _ in range(max_new_tokens):
        # 模型前向计算
        out = model(ids)
        logits = out.logits if hasattr(out, "logits") else out

        # 贪心解码
        next_token = torch.argmax(logits[0, -1, :]).item()

        # 拼接新 Token
        new_token = torch.tensor(
            [[next_token]],
            dtype=ids.dtype,
            device=ids.device,
        )
        ids = torch.cat([ids, new_token], dim=1)

        # 判断停止条件
        if eos_token_id is not None and next_token == eos_token_id:
            break

    return ids
```

关键操作：

- `@torch.no_grad()`：关闭梯度记录，减少推理开销。
- `model(ids)`：模型前向计算。
- `logits[0, -1, :]`：提取最后位置的候选分数。
- `torch.argmax()`：贪心解码，选择最高分的 Token ID。
- `.item()`：将单元素 Tensor 转为 Python 数值。
- `torch.cat(..., dim=1)`：沿序列长度维度追加 Token。

停止条件：

- `max_new_tokens`：限制最大新生成 Token 数量。
- `eos_token_id`：生成 EOS 时提前停止，返回序列中包含 EOS。

### Tensor Shape 变化

假设 Batch Size = 1，序列长度为 L，词表大小为 V：

```
input_ids           (1, L)
    ↓ model(ids)
logits              (1, L, V)
    ↓ logits[0, -1, :]
last_logits         (V,)
    ↓ torch.argmax().item()
next_token          Python int
    ↓ torch.tensor([[next_token]])
new_token           (1, 1)
    ↓ torch.cat(..., dim=1)
input_ids           (1, L+1)
```

## 重复计算与 KV Cache

### Naive Generation 的问题

每次执行 `model(ids)`，都会重新计算完整历史序列。

```
第 1 轮：[A, B, C]       → D
第 2 轮：[A, B, C, D]    → E
第 3 轮：[A, B, C, D, E] → F
```

假设 L 为原始 Prompt 长度，N 为生成 Token 数量：

```
T_naive = N × L + N × (N - 1) / 2
```

这里 T 表示累计处理的 Token 位置数，不是精确计算量或耗时。

### KV Cache 优化原理

**KV Cache 缓存历史 Token 在各层 Attention 中的 Key 和 Value，避免重复计算历史状态。**

- **Prefill**：处理完整 Prompt，建立初始 KV Cache。
- **Decode**：逐 Token 增量计算，复用并更新历史 K/V。

```
Naive：
[A, B, C] → [A, B, C, D] → [A, B, C, D, E]

KV Cache：
Prefill [A, B, C] → 缓存 K/V
Decode  [D]       → 复用并更新 K/V
Decode  [E]       → 复用并更新 K/V
```

理想增量推理累计需要新处理的 Token 位置数：

```
T_cache = L + N - 1
```

**KV Cache 是以空间换时间的优化：**

- 优点：减少重复计算，提高 Decode 效率。
- 代价：需要额外内存保存历史 K/V。
- 注意：新 Token 的 Query 仍需与历史 Key 计算 Attention。

后续 vLLM 使用 PagedAttention、KV Cache Block 管理等机制优化缓存内存利用率。

## 核心总结

1. **自回归生成**：逐 Token 执行 Forward → Sampling → Append。
2. **生成循环与模型分离**：模型负责计算 Logits，Generation Loop 负责生成控制。
3. **Stub Model**：通过确定性假模型验证生成逻辑。
4. **Naive Generation**：每轮重新计算完整历史序列，存在重复计算问题。
5. **KV Cache**：缓存历史 K/V，实现增量推理，是高性能 LLM 推理的重要基础。

**一句话总结：自回归要求逐 Token 生成，但不要求重复计算全部历史；KV Cache 通过以空间换时间提高推理效率。**

# 推理引擎

## 训练与推理

- **Training（训练）**：通过 Forward、Backward 和优化器更新模型参数。
- **Inference（推理）**：使用训练好的模型进行前向计算，不更新模型参数。
- **Inference Engine（推理引擎）**：负责高效执行推理请求，优化延迟、吞吐量和资源利用率。

**模型负责计算，推理引擎负责高效组织计算。**

## 吞吐量与延迟

| 指标       | 含义                                               |
| ---------- | -------------------------------------------------- |
| Throughput | 单位时间处理的 Token 数量，单位 tokens/s           |
| Latency    | 单次请求的响应延迟                                 |
| TTFT       | Time To First Token，首 Token 延迟                 |
| TPOT       | Time Per Output Token，首 Token 之后的平均生成间隔 |

核心公式：

```
Throughput = 输出 Token 总数 / 总耗时

TPOT = (总耗时 - TTFT) / (输出 Token 数 - 1)
```

- **TTFT**：主要受排队和 Prefill 等因素影响，决定首次响应速度。
- **TPOT**：主要反映后续 Decode 的平均速度，决定流式输出的流畅程度。
- **Throughput**：反映整体处理能力，高吞吐不一定意味着低延迟。

**推理引擎需要在吞吐量、延迟和资源成本之间取得平衡。**

## vLLM 的架构定位

```
应用层：ChatGPT、Agent、聊天机器人
    ↓
推理引擎层：vLLM、SGLang、Ollama
    ↓
模型层：Qwen、Llama、DeepSeek
    ↓
算力层：NVIDIA GPU、Apple Silicon、CPU
```

推理引擎主要负责：

| 组件             | 核心职责                         |
| ---------------- | -------------------------------- |
| Engine           | 组织整个推理与生成流程           |
| Scheduler        | 调度请求，决定执行顺序及资源分配 |
| KV Cache Manager | 分配、管理与释放 KV Cache        |
| Model Runner     | 执行模型前向计算                 |
| Sampler          | 根据 Logits 选择下一个 Token     |

## 推理引擎的核心优化

- **KV Cache**：缓存历史 K/V，减少重复计算。
- **PagedAttention**：通过分页思想优化 KV Cache 内存管理。
- **Continuous Batching**：动态组织并发请求，提高 GPU 利用率和系统吞吐量。
- **Sampling**：支持 Temperature、Top-k、Top-p 等采样策略。
- **Serving**：将模型推理封装成 API，支持请求管理与流式输出。

## 核心总结

**vLLM 不负责训练模型，而是通过请求调度、KV Cache 管理、批处理和模型执行优化，让已有模型以更低的延迟、更高的吞吐量和更好的资源利用率提供推理服务。**
