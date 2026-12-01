# Halo → XHBlogs 迁移映射记录

本目录记录阶段 2 的内容迁移：数据源、转换规则、逐篇映射和落地决策。
复跑顺序：`migrate-posts.mjs` → `fix-source-blocks.mjs` → `patch-siteconfig.mjs`。

## 1. 数据源

| 项 | 位置 | 说明 |
|---|---|---|
| 正文 Markdown | `deploy/halo/import/algo-notes/*.md`（16 篇，353,100 B） | 当初导入 Halo 的同一份源文件，无 front matter |
| 文章元数据 | `deploy/xhblogs/migration/halo-posts.json` | 从 Halo PostgreSQL 只读导出：slug / title / publishTime(UTC) / category |
| 分类映射 | `category-psicpc90` → Code（算法笔记）<br>`category-wu9vn1bi` → Problem Solution（题解） | 迁移后分别落到 tags |

## 2. front matter 对照表

| Halo 字段 | XHBlogs 字段 | 转换规则 |
|---|---|---|
| `spec.title` | `title` | 原样 |
| `spec.publishTime`（UTC ISO） | `date` | 转北京时间 `YYYY-MM-DD HH:mm:ss`（+08:00），保留原始发布时刻 |
| `status.excerpt`（为空） | `description` | Halo 该批文章 excerpt 为空，改为取正文首段、去 markdown 标记、截断 100 字 |
| `spec.categories` | `tags` | Code → `["算法"]`；Problem Solution → `["题解"]` |
| （无） | `cover` | 省略，运行时走 `siteConfig.defaultPostCover` |
| 文件名 / `spec.slug` | 文件名 | slug 不变，URL 从 `/archives/{slug}` 变为 `/posts/{slug}` |

## 3. 逐篇映射（16 篇）

| slug | 标题 | date | 输入→输出 | mermaid 删除 |
|---|---|---|---|---|
| sorting-searching | 排序与查找 | 2026-12-01 12:49:56 | 14,706 → 10,889 B | 5 |
| contest-templates-style | 竞赛模板与代码规范 | 2026-12-01 13:06:30 | 27,070 → 20,374 B | 8 |
| basic-simulation-training | 基础与模拟题型训练 | 2026-12-01 13:06:34 | 17,002 → 11,332 B | 8 |
| array-prefix-sum-diff | 数组、矩阵、前缀和与差分 | 2026-12-01 13:06:39 | 17,954 → 13,952 B | 6 |
| string-processing | 字符串处理 | 2026-12-01 13:06:42 | 20,240 → 14,562 B | 9 |
| recursion-recurrence | 递归与递推 | 2026-12-01 13:06:47 | 25,647 → 18,078 B | 12 |
| number-theory-primes | 数论入门与质数专题 | 2026-12-01 13:06:51 | 20,213 → 14,589 B | 7 |
| greedy-binary-bignum | 贪心、二分答案与高精度 | 2026-12-01 13:06:55 | 21,591 → 15,885 B | 8 |
| pointer-struct-linkedlist-class | 指针、结构体、链表与类 | 2026-12-01 13:07:17 | 21,558 → 14,928 B | 14 |
| stl-containers-hash | STL 容器与哈希 | 2026-12-01 13:07:21 | 19,645 → 14,998 B | 8 |
| pitfalls-and-cases | 易错点清单与综合案例 | 2026-12-01 13:07:25 | 29,735 → 24,401 B | 5 |
| advanced-algorithm-references | 进阶算法参考资料 | 2026-12-01 13:07:30 | 23,255 → 16,382 B | 9 |
| simulation-contest-overview | 模拟竞赛与题解集 | 2026-12-01 13:07:34 | 26,933 → 22,828 B | 4 |
| codeforces-round-1138 | CodeForces Round 1138 题解 | 2026-12-01 13:07:38 | 21,551 → 18,389 B | 3 |
| newhandsimulate-solution | NewHandSimulate 模拟题题解 | 2026-12-01 13:07:42 | 27,422 → 21,999 B | 6 |
| wuhan2024-solution | WuHan2024 模拟题题解 | 2026-12-01 13:07:46 | 18,578 → 16,010 B | 4 |

合计删除 116 个 `<text-diagram data-type="mermaid">` 与 16 段内联 `<script>`；删除悬空的「图示来源」来源清单 45 处（39 处 `**图示来源**` + 6 处裸文本）。

## 4. 静态资源与图床（2.3）

- 附件：**0 个**；文章内图片引用：**0 个**（`![...]()` 计数为 0）。→ 无需重写任何站内资源路径，也没有需要下载的图床文件。
- 站点视觉资源仍是 `siteConfig.ts` 中的 `bu.dusays.com` 外链（背景图、默认封面、照片墙），迁移后保持外链，未做本地化。
- 新增本地资源：`XHBlogs/public/avatar-placeholder.svg`（作者头像占位，可随时替换成真实头像文件）。

## 5. 落地决策（可回滚，git 分支 `migrate/source-blog`）

| 编号 | 决策 | 依据 |
|---|---|---|
| D1 | 116 个 mermaid 图整块删除，保留正文；「如下图」等引子不改写 | 用户 G1 决策：mermaid 图不需要迁移 |
| D2 | 图删除后悬空的「图示来源」清单一并删除 | 图不存在时该清单无指向物；`章节来源` 保留 |
| D3 | Halo「关于」页实为自动生成占位模板，重写为可核实的简版（站点定位/作者/邮箱） | 避免把模板占位文上线；内容不编造 |
| D4 | `Comments.tsx` 增加空配置守卫：`gitalkConfig.repo/clientID` 为空时整块不渲染 | 用户决策：评论不搬运、链接只保留文本；不留坏掉的评论区 |
| D5 | `posts/` 原有 3 篇示例文章（first/2222/long-test-article）保留未动 | 阶段 2 要求「不覆盖 posts/ 中已有文章」；是否删除待 G2 决策 |
| D6 | `avatarUrl` 指向本地占位 SVG；`social` 仅保留邮箱；`icpConfig` 清空 | Halo 无头像/社交/备案数据；不沿用原作者身份信息 |
