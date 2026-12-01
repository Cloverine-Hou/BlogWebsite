---
title: "STL 容器与哈希"
date: "2026-12-01 13:07:21"
description: "本篇围绕 ACM 常见场景中的 STL 容器与哈希结构，给出语义、接口、复杂度与适用策略的完整说明。重点解读仓库中的四个核心示例：用栈和队列协作模拟业务流水、小根堆合并代价（哈夫曼思想前置）、优先队列…"
tags: ["算法"]
---
## 引言
本篇围绕 ACM 常见场景中的 STL 容器与哈希结构，给出语义、接口、复杂度与适用策略的完整说明。重点解读仓库中的四个核心示例：用栈和队列协作模拟业务流水、小根堆合并代价（哈夫曼思想前置）、优先队列贪心取最值、以及二分+模拟中“可复用数据结构建模”思路；同时补充 `std::map` 与 `std::unordered_map` 的选择依据、iterator 失效、`[]` 与 `at()`、哈希碰撞、大整数 key 等实战问题。

## 项目结构
本专题涉及的文件虽少，但覆盖了四种高频模式：
- **双容器协作**：栈 + 队列（`ACMStack.cpp`）
- **堆合并贪心**：小根堆累加代价（`ACMpriority_queue.cpp`）
- **Top-K 贪心**：小根堆取最小若干项（`ACMTAFFI.cpp`）
- **二分+检查函数**：数值上界搜索，配合基本算式模拟（`ACMhamberger.cpp`）

**章节来源**
- `ACMStack.cpp:1-57`
- `ACMpriority_queue.cpp:1-35`
- `ACMTAFFI.cpp:1-56`
- `ACMhamberger.cpp:1-61`
- `Note/07-STL容器与哈希.md:1-173`

## 核心容器速览
下表列出本节要反复调用的容器与其典型用法。所有“均摊”含义来自底层实现假设。

| 容器 | 语义 | 常用操作与时间复杂度 | 适合场景 |
|---|---|---|---|
| `stack<T>` | LIFO 后进先出 | push/top/pop 均为均摊 O(1) | 括号匹配、表达式求值、DFS、回退撤销 |
| `queue<T>` | FIFO 先进先出 | push/front/pop 均为均摊 O(1) | 排队、BFS、事件流水线 |
| `priority_queue<T,...>` | 堆，按优先级取最大值或最小值 | push O(log n)、top O(1)、pop O(log n) | 动态最值、K 路合并、Dijkstra、Huffman |
| `unordered_map<Key,Val>` | 哈希表键值对 | 插入/查找/删除均摊 O(1)，最坏 O(n) | 频率统计、两数和/差计数、去重映射 |
| `unordered_set<Key>` | 哈希集合 | insert/count 均摊 O(1) | 快速判存在、字符/元素去重 |
| `vector<T>` | 动态数组 | 随机访问 O(1)、尾插均摊 O(1)、中间插入删除线性 | 通用内存序列、差分前缀和、高精度位存储 |
| `deque<T>` | 双端队列 | 两端插删 O(1)、随机访问近似 O(1) | 滑动窗口、蛇身、输入缓冲 |
| `map<Key,Val>` | 红黑树有序键值对 | 插入/查找/删除 O(log n) | 按键序遍历、日志有序输出、平衡树替代哈希 |

以上信息对应笔记文档的容查询表与策略选择逻辑。

**章节来源**
- `Note/07-STL容器与哈希.md:1-173`

## 体系结构总览
以 STL 容器为核心建模工具，题目可以分为三类流程：

该图是对四道例题所体现模式的抽象，便于在其他题中直接套用：
- ACMStack.cpp：FIFO + LIFO 协作
- ACMpriority_queue.cpp：堆合并代价
- ACMTAFFI.cpp：Top-K 最小值和
- ACMhamberger.cpp：二分判定问题

**章节来源**
- `ACMStack.cpp:1-57`
- `ACMpriority_queue.cpp:1-35`
- `ACMTAFFI.cpp:1-56`
- `ACMhamberger.cpp:1-61`

## 详细组件分析

### 1. ACMStack.cpp：stack 与 queue 的双容器协作
**题意抽象**
学生进入队尾、餐盘放在顶部、服务时队首学生与栈顶餐盘配对取出；若任一方为空则输出 EMPTY。

**数据结构建模**
- 学生队列：`queue<int>`，FIFO
- 餐盘栈：`stack<int>`，LIFO

**关键行为**
- `SERVE` 前先判两个容器是否非空；否则不能调用 `front()/top()`。
- 学生编号和餐盘编号可达 1e18，需要 64 位类型。当前文件通过宏把 `int` 改为 `long long`，从而让 `stack<int>` 和 `queue<int>` 实际存储 64 位整型。注意这种写法下仍须使用 `long long` 的格式化或流式输入输出。

**复杂度**
- 每次操作最多一次队列与一次栈操作，均为均摊 O(1)。
- 总时间复杂度 O(q)，空间 O(q)。

**适用拓展**
- 类似“两类资源分别满足 FIFO/LIFO 规则”的业务流水线都可以用这一模板扩展：例如订单队列 + 退货栈、生产批次 + 维修记录、任务调度 + 撤销历史等。

**章节来源**
- `ACMStack.cpp:1-57`
- `Note/07-STL容器与哈希.md:10-29`

### 2. ACMpriority_queue.cpp：小根堆合并代价（哈夫曼思想前置）
**题意抽象**
每次取最小的两堆合并，合并代价为两堆重量之和，将所有堆合并为一堆后输出总代价。这就是 Huffman 编码的前置思维：越早合并的部分被重复计入的次数越多，因此应让较小值承担更多重复次数。

**数据结构建模**
- 小根堆：`priority_queue<int, vector<int>, greater<int>>`
- 维护累计代价变量

**边界情况**
- 初始只有一堆时不需要任何合并，总代价为 0。代码循环条件能覆盖，但解题时显式判断更清晰。
- 每次从堆中弹出两个最小元素后，必须再推回合并结果，否则会丢失尚未参与后续合并的值。

**复杂度**
- 每个元素进堆出堆常数次；每轮堆操作 O(log n)。整体 O(n log n)。
- 空间 O(n)。

**可复用题型**
- “最小 k 个数相加最优”“带代价合并任意两堆”“费用累计类贪心”。
- 当不是两两而是每轮取 k 个时，可推广到“k 路合并”思路。

**章节来源**
- `ACMpriority_queue.cpp:1-35`
- `Note/07-STL容器与哈希.md:29-58`

### 3. ACMTAFFI.cpp：priority_queue 贪心取 Top-K
**题意抽象**
从 n 道题中选出若干道，使 rating 总和不超过 k，且至少选三道；只要存在解就输出肯定答案。最直接贪心策略：选 rating 最小的三题，如果这三题的和仍超过 k，其他组合只会更大，无解。

**数据结构建模**
- 小根堆保存所有题目 rating
- 连续弹出三次堆顶计算最小三题和

**重要边界**
- 堆的大小可能小于 3。代码注释给出 `1≤n≤100`，但仍应避免在 `n<3` 时直接连续 `top()/pop()`。健壮实现应先判 `pq.size()<3`。
- 若只需要 Top-K 且数据静态，`nth_element` 平均 O(n)；但堆的优势在于支持流式数据和多次 Top-K 查询。

**复杂度**
- 构建堆 O(n log n)；取三题 O(1)。总体 O(n log n)。
- 空间 O(n)。

**与 ACMpriority_queue.cpp 的区别**
前者是“合并过程”产生额外代价，后者是“取若干最小项做容量限制决策”。二者都用小根堆，但目标函数不同：一个是代价累计，一个是阈值比较。

**章节来源**
- `ACMTAFFI.cpp:1-56`
- `Note/07-STL容器与哈希.md:38-58`

### 4. ACMhamberger.cpp：二分答案 + 模拟 check
虽然本题主要依赖二分答案和基本算术，但其 check 函数体现了“把问题转化为可验证单调性”的结构化建模方法，而最终判断依赖的是 `vector`/基础算式而非复杂 STL。这里把它放进 STL 专题，是因为这类“二分 + check”在竞赛中经常搭配 map/set/vector/priority_queue 做子问题。

**check 函数流程**
- 模拟 m 天：每天先损耗固定比例，再每人吃一个，不够则失败。
- 在外层二分最大人数，使得 `check(mid)` 返回 true 的最大 mid。

**可复用性**
- 二分答案模板本身不依赖特定 STL，但 check 内部通常用 `vector` 差分、`unordered_map` 计数、或 `priority_queue` 模拟调度。掌握这个外层框架后，套进具体数据结构即可。

**章节来源**
- `ACMhamberger.cpp:1-61`

## 依赖关系分析
这些示例之间没有编译依赖，但在知识层面存在清晰的继承关系：

- `ACMStack.cpp` 提供“两类容器分别维护两类资源”的模式。
- `ACMpriority_queue.cpp` 和 `ACMTAFFI.cpp` 共享小根堆，只是目标不同：前者累加合并代价，后者比较 Top-K 和与阈值。
- `ACMhamberger.cpp` 提供“单调性→二分答案→check 模拟”的外层框架，可与上述容器组合使用。

**章节来源**
- `ACMStack.cpp:1-57`
- `ACMpriority_queue.cpp:1-35`
- `ACMTAFFI.cpp:1-56`
- `ACMhamberger.cpp:1-61`

## 性能与复杂度

### 典型容器时间复杂度汇总
| 操作 | `vector` | `stack`/`queue` | `priority_queue` | `unordered_map` | `map` | `deque` |
|---|---|---|---|---|---|---|
| 随机访问 | O(1) | N/A | N/A | 均摊 O(1) | O(log n) | 近似 O(1) |
| 尾部插入 | 均摊 O(1) | push O(1) | push O(log n) | 均摊 O(1) | O(log n) | push_back O(1) |
| 头部插入 | 线性 | N/A | N/A | 均摊 O(1) | O(log n) | push_front O(1) |
| 末尾删除 | 均摊 O(1) | pop O(1) | pop O(log n) | 均摊 O(1) | O(log n) | pop_back O(1) |
| 头部删除 | 线性 | pop O(1) | N/A | 均摊 O(1) | O(log n) | pop_front O(1) |
| 查找 | O(n) | N/A | N/A | 均摊 O(1) | O(log n) | 近似 O(1) |
| 排序 | sort O(n log n) | N/A | 构造堆 O(log n) | N/A | 自动有序 | N/A |

### 场景复杂度建议
- 需要频繁两端增删：优先考虑 `deque`。
- 只需尾插尾删：`vector` 通常最快，因为内存连续且常数小。
- 需要 Top-K 动态查询：`priority_queue`。
- 无序键值映射：首选 `unordered_map`；卡哈希或需有序遍历时换 `map`。
- 计数去重：值域密集用数组桶，稀疏用 `unordered_set`/`unordered_map`。
- 差分数组、前缀和、高精度位向量：用 `vector`。

[无需来源：此表为通用复杂度总结]

## 易错点与排错指南

### 1. 容器为空时访问 front/top/pop
- `stack`、`queue`、`priority_queue` 在容器为空时调用 `top()`、`front()`、`pop()` 属于未定义行为。
- 正确做法：任何读或删除前务必判空，例如 `if(!s.empty())`、`if(!q.empty())`、`while(pq.size()>1)`。

相关实现参考：
- `ACMStack.cpp:18-55`
- `ACMpriority_queue.cpp:20-33`

### 2. `[]` 与 `at()` 的区别，以及隐式插入陷阱
- `map[key]`：不存在时会**隐式插入默认值**，只读判断不要用 `[]`，应使用 `count()` 或 `find()`。
- `unordered_map[key]` 同样会隐式插入。
- `at(key)`：越界抛出异常；`[]`：越界或不存在时行为不同——map 族系会插入默认值，unordered 族系也会插入默认值。
- 只在确定修改键值时才用 `[]`；计数、查找时使用 `find()` 更安全也更可控。

相关指导：
- `Note/07-STL容器与哈希.md:63-77`

### 3. iterator 失效
- `vector` 重新分配、insert、erase 可能导致已有 iterator 失效。
- `unordered_map` 扩容或 rehash 会使迭代器失效。
- `map` 在删除当前元素后应立即使用下一次迭代方式，避免使用失效迭代器继续前进。
- 遍历中删除建议写成：
  ```cpp
  for(auto it = v.begin(); it != v.end();) {
      if(条件) it = v.erase(it);
      else ++it;
  }
  ```

[无需来源：通用实践]

### 4. 小根堆参数写错变成大根堆
- `priority_queue` 默认是大根堆；小根堆应写全三个模板参数：`priority_queue<int, vector<int>, greater<int>>`。
- `greater<int>` 的语义与 `sort` 升序一致，但堆的比较对象语义相反方向：越小优先级越高。

相关实现：
- `ACMpriority_queue.cpp:12-14`
- `ACMTAFFI.cpp:31-33`
- `Note/07-STL容器与哈希.md:29-45`

### 5. Top-K 越界
- 如果只需要 Top-K 且堆大小可能不足 K，必须先判 `size()`。ACMTAFFI.cpp 虽注释限制 `n≥1`，但不保证 `n≥3`；直接三次 `top()/pop()` 不安全。
- 稳健模式：`if(pq.size()<3) return false;` 或用安全提取函数封装。

参考位置：
- `ACMTAFFI.cpp:31-50`
- `Note/07-STL容器与哈希.md:38-58`

### 6. 长整型与输入输出
- 题目中出现 1e18、1e16 级别整数时，请使用 `long long`。
- 若使用了 `#define int long long` 或全局 typedef，需要注意 C 风格格式化（如 `%lld`、`%d`）与标准库流的混用陷阱；统一推荐 C++ 流式 I/O。

参考位置：
- `ACMStack.cpp:7-10`
- `ACMStack.cpp:20-55`
- `ACMhamberger.cpp:8-10`
- `ACMhamberger.cpp:35-42`

### 7. 哈希碰撞与 map/unordered_map 选择
- 大多数情况下 `unordered_map` 更优，均摊 O(1)。
- 若遇到专门卡哈希数据的评测系统，或需要使用按键序遍历、前驱后继、范围查询，请切换到 `map`，稳定 O(log n)。
- 计数器场景中，优先确认是否存在负数、字符串 key、浮点精度问题；必要时用 `map<string,int>` 或离散化后再用 unordered/map。

参考说明：
- `Note/07-STL容器与哈希.md:63-77`
- `Note/07-STL容器与哈希.md:96-106`

### 8. 记账口径与重复计数
- 与堆有关的“合成长成本”题目，一定要明确：是在合并时立即累加，还是最后统一求和。两者不能混用。
- 文档中指出某一泛化版本中既在分支里计入又最后清空堆累加，会造成 p 被双重计数。解题时应固定一种会计口径。

参考定位：
- `Note/07-STL容器与哈希.md:58-85`

## 结语
STL 容器的价值不仅在于 API，而在于把业务状态翻译成合适的数据结构模型：
- 学生排队、餐盘叠放 → `queue` + `stack`
- 每次取最小两堆合并 → `priority_queue` 小根堆
- Top-K 决策 → 小根堆或直接排序/选择算法
- 计数、映射、有序日志、频率最高元素 → `unordered_map` 或 `map`
- 两端操作、滑动窗口、缓冲区 → `deque`
- 通用可变序列、差分数组、高精度 → `vector`

掌握这些模型后，很多新题可以直接复用已有结构，显著降低实现成本与出错概率。

## 附录：典型操作模板路径

以下模板不直接粘贴源码，而指向仓库中的对应实现位置和讲解段落。

| 操作类别 | 推荐模式 | 参考路径 |
|---|---|---|
| 初始化 | 声明容器并预估计大小（vector） | `ACMStack.cpp`, `Note/07-STL容器与哈希.md` |
| 插入 | `push`、`emplace`、`push_back`、`insert` | `ACMStack.cpp:18-27` |
| 删除 | `pop`、`erase`、`clear` | `ACMStack.cpp:29-48` |
| 查找 | `count`、`find`、`lower_bound`、`upper_bound` | `Note/07-STL容器与哈希.md:63-77` |
| 遍历 | 基于范围 for、迭代器、索引 | `ACMStack.cpp:29-48` |
| 清空 | `clear`、作用域结束自动析构 | 常规实践 |
| iterator 安全删除 | 记录 next 或使用 erase 返回值 | 通用实践 |
| 小根堆 | `priority_queue<int, vector<int>, greater<int>>` | `ACMpriority_queue.cpp:12-33`, `ACMTAFFI.cpp:31-48` |
| 双容器模拟 | `queue.front/push/pop` + `stack.top/push/pop` 判空 | `ACMStack.cpp:18-55` |
| 频数统计 | `unordered_map<Key,int>` 先查后插 | `Note/07-STL容器与哈希.md:63-77` |
| 有序键值 | `map<Key,Val>` 自动排序 | `Note/07-STL容器与哈希.md:96-106` |
| 二分答案 + check | 外框套 check 函数模拟 | `ACMhamberger.cpp:18-59` |

**章节来源**
- `ACMStack.cpp:18-55`
- `ACMpriority_queue.cpp:12-34`
- `ACMTAFFI.cpp:24-50`
- `ACMhamberger.cpp:18-59`
- `Note/07-STL容器与哈希.md:1-173`
