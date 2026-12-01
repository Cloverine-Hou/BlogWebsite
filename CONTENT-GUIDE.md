# 内容写作指南

这份指南讲的是：**怎么往这个站里加你自己的内容，以及改完怎么让它出现在线上。**

站点的源码在 `deploy/xhblogs/XHBlogs/`，本文所有路径都相对它。

---

## 0. 先记住一件事：改完要「发布」

这个站是 Next.js 预渲染的，**不是改完文件就自动生效**。任何内容改动都要经过：

```
改本地文件  →  上传到服务器  →  重新构建  →  重启服务
```

我准备了一个脚本，一条命令做完后三步：

```bash
cd /d/BaiduNetdiskDownload/Blog/deploy/xhblogs
./publish.sh posts/我的新文章.md
```

它会：把你指定的文件上传到服务器 → `npm run build` → 重启 `xhblogs` 服务。大约 1 分钟，期间网站会短暂 502，属正常。

> Windows 上要在 **Git Bash** 里跑（或直接让我来发）。参数可以写多个：`./publish.sh posts/ moments/ data/albums.ts`

**新增文章、说说、相册，必须 build 才会出现在线上**（新页面是构建时生成的）。只改已有文件的内容，同样也要 build。

---

## 1. 写文章

位置：`XHBlogs/posts/`

**文件名就是网址。** 比如 `publish-halo-migration.md` → `http://47.117.142.143/posts/publish-halo-migration`

- 用英文、数字、连字符（`-`），不要用中文和空格
- 一旦发布过，**不建议再改文件名**，否则旧链接会 404

### 模板

```markdown
---
title: "我的第一篇文章"
date: "2026-12-02 09:30:00"
description: "一句话概括这篇文章，会显示在首页卡片和搜索结果里"
cover: "/images/my-cover.jpg"
tags: ["随笔", "记录"]
---

正文从这里开始，用 Markdown 写。

## 一级小标题

列表、粗体、`行内代码`、代码块、表格、公式都支持。

```cpp
#include <bits/stdc++.h>
int main() { return 0; }
```
```

### front matter 字段

| 字段 | 必填 | 说明 |
|---|---|---|
| `title` | 是 | 文章标题 |
| `date` | 是 | **必须加英文双引号**，格式 `"YYYY-MM-DD HH:mm:ss"`，写北京时间。不写引号会被 YAML 当成日期对象，可能出错或显示 1970 |
| `description` | 建议 | 首页卡片、搜索结果的摘要；不写就是空 |
| `cover` | 否 | 封面图。不写就用全站默认封面 |
| `tags` | 否 | 字符串数组，如 `["算法", "题解"]`；不写就是空 |
| `mood` | 否 | 心情标签，文章页不显示，写不写都行 |

### Markdown 支持范围

支持：标题、列表、粗体、斜体、链接、图片、引用、表格、代码块（带语法高亮）、数学公式（KaTeX，`$行内$` 和 `$$块级$$`）。

**不支持 mermaid 流程图**（模板没装渲染器）。需要图就画好截图，按第 7 节放图。

### 文章目录（右侧 TOC）

自动从 `##` 和 `###` 标题生成，不用手动写。

---

## 2. 写说说

位置：`XHBlogs/moments/`，网址 `/moments`

适合短句、生活碎片。**正文是纯文本，保留换行，不解析 Markdown**。

### 模板

```markdown
---
id: "moment-1777260000000"
date: "2026-12-02T10:00:00.000Z"
location: "江西省 南昌市"
images:
  - '/images/moment-1.jpg'
  - '/images/moment-2.jpg'
---

今天把博客从 Halo 迁到了 XHBlogs，感觉清爽多了。
```

| 字段 | 说明 |
|---|---|
| `id` | 一般与文件名一致，随便填不重复即可 |
| `date` | ISO 格式（带 `T` 和 `Z`，UTC 时间）。北京时间减 8 小时写，例如北京时间 18:00 写 `10:00:00.000Z` |
| `location` | 可空 |
| `images` | 可选，最多显示 9 张；每行一个，用 `- '地址'` |

文件名建议 `moment-<时间戳>.md`，方便排序。

---

## 3. 写杂谈

位置：`XHBlogs/chatters/`，网址 `/chatter`（列表）和 `/chatter/<文件名>`（详情）

和文章基本一样，但**杂谈不会出现在首页「最新文章」里**，只在自己的板块显示。

### 模板

```markdown
---
title: "深夜写代码的时候在想什么"
date: '2026-12-02 23:40:00'
tags:
  - 随笔
  - 深夜
mood: 思考
cover: ''
description: '一段没什么用的碎碎念'
---

正文用 Markdown 写，和文章一样支持代码块、图片、公式。
```

`mood` 会以一个小徽章显示在卡片右上角，可以留空。

---

## 4. 照片墙

位置：`XHBlogs/data/albums.ts`

目前是空数组（示例相册已删）。往里加相册：

```ts
export const albums: Album[] = [
  {
    id: "my-trip-2026",
    title: "2026 冬天的南昌",
    description: "随手拍的一些碎片",
    cover: "/images/trip/cover.jpg",
    date: "2026.12",
    photos: [
      { url: "/images/trip/1.jpg", caption: "赣江边" },
      { url: "/images/trip/2.jpg", caption: "滕王阁" }
    ]
  }
];
```

- `id` 唯一即可；`date` 显示成标签，格式随意（`2026.12`、`2025.10` 都行）
- `cover` 是列表缩略图，`photos` 是点进去后的瀑布流
- `caption` 可选，鼠标悬停显示

首页的作者卡片会**自动统计照片总数**（把所有相册的照片加起来），不用手动改数字。

---

## 5. 关于页

位置：`XHBlogs/app/about/about.md`

就是一个带 front matter 的 Markdown 文件，直接改正文即可：

```markdown
---
title: 关于
date: '2026-12-02'
tags: []
mood: ''
cover: ''
description: '关于本站与作者'
---

## 这是什么
……写你的介绍……
```

---

## 6. 项目页 / 友链页

- 项目：`XHBlogs/data/projects.ts`
- 友链：`XHBlogs/data/friends.ts`

现在里面是模板自带的示例数据（友链还是别人的「罗德岛 PRTS」）。结构看一眼文件就懂，照格式往里加即可，改完同样要 build。

---

## 7. 图片放哪、怎么引用

**本地图片放**：`XHBlogs/public/` 下面，建议建个 `images/` 目录分类。

```
XHBlogs/public/images/2026/my-photo.jpg
```

**引用时写**：`/images/2026/my-photo.jpg`（从 `public/` 之后开始写，前面加 `/`）

正文里：

```markdown
![照片说明](/images/2026/my-photo.jpg)
```

front matter 里：`cover: "/images/2026/my-photo.jpg"`

### 尺寸建议

服务器带宽不大（公网约 1–2 MB/s），图片别放太大：

| 用途 | 建议 |
|---|---|
| 文章封面 | 宽 1600，JPG/WebP，200–400 KB |
| 正文配图 | 宽 1200，100–300 KB |
| 说说配图 | 宽 1080 |
| 照片墙 | 宽 1600，单张 < 500 KB |

手机拍的 4K 原图动辄 5–10 MB，务必先压（这也是我把那 10 张背景图从 103 MB 压到 2.8 MB 的原因）。

---

## 8. 常见坑

| 现象 | 原因 |
|---|---|
| 改了没生效 | 忘了 build；或只传了文件没重启 |
| 日期显示 1970 或排序错乱 | `date` 没加引号 |
| 新文章 404 | 文件名带中文/空格，或没 build |
| 页面白屏 | Markdown 里有没闭合的代码块 ` ``` ` |
| 公式不显示 | 用了 `\(...\)`，本站只认 `$...$` |
| 流程图没了 | 模板不支持 mermaid，用截图代替 |

---

## 9. 发布后自己检查三件事

1. 文章地址能打开：`http://47.117.142.143/posts/<你的文件名>`
2. 首页「最新文章」里有它（按日期排序，最新在前）
3. 标题、日期、标签显示正确

有问题把现象发我，我来看服务器日志。

---

## 附：手动发布（不用脚本时）

```bash
# 1. 上传
scp -i ../../_BlogServerPassword.pem -o IdentitiesOnly=yes \
    XHBlogs/posts/我的文章.md \
    root@47.117.142.143:/opt/xhblogs/posts/

# 2. 构建 + 重启
ssh -i ../../_BlogServerPassword.pem -o IdentitiesOnly=yes root@47.117.142.143 \
    "cd /opt/xhblogs && NODE_OPTIONS=--max-old-space-size=1024 npm run build && systemctl restart xhblogs"
```
