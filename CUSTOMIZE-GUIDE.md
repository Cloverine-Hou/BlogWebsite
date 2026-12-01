# XHBlogs 自定义与运营手册

> 适用对象：本机线上站 `http://47.117.142.143/`
> 源码位置：工作区 `deploy/xhblogs/XHBlogs/`（与服务器 `/opt/xhblogs/` 内容一致，但服务器上没有 git）
> 一句话记住：**改源码文件不会自动生效，必须重新构建并重启服务。**

---

## 零、先搞懂三件事

1. **文章是文件**：`XHBlogs/posts/*.md`，一个 `.md` 一篇文章，**文件名就是网址**（`sorting-searching.md` → `/posts/sorting-searching`）。
2. **外观是配置**：`XHBlogs/siteConfig.ts` 一个文件控制标题、头像、背景、导航、页脚、评论等几乎所有"看得见"的东西。
3. **上线三步**：改完 → `npm run build` → `systemctl restart xhblogs`。少了后两步，线上什么都不变。

---

## 一、写文章（最高频操作）

### 1.1 新建文件

在 `XHBlogs/posts/` 下新建 `我的文章标题.md`（英文/数字/短横线，别用空格和中文）。

### 1.2 文件开头必须写 front matter

```markdown
---
title: "排序与查找"
date: "2026-12-01 12:49:56"
description: "本专题围绕排序和查找两个基础而高频的主题展开。"
cover: ""
tags: ["算法", "C++"]
mood: ""
---

正文从这里开始……
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题，列表和详情页都显示它 |
| `date` | 是 | **必须用引号包住**，格式 `"YYYY-MM-DD HH:mm:ss"`，是北京时间 |
| `description` | 否 | 列表页摘要；不写就显示空 |
| `cover` | 否 | 封面图；不写就用 `siteConfig.defaultPostCover` |
| `tags` | 否 | 数组，显示为文章页的 `#标签` 小胶囊 |
| `mood` | 否 | 心情标记（字符串），部分页面会显示 |

**坑**：`date` 不写引号时 YAML 会解析成 Date 对象，排序可能出错；写成 `2026/12/01` 这种斜杠格式也会解析失败。

### 1.3 正文能写什么

- 标准 Markdown：标题、列表、引用、表格、脚注
- **代码高亮**：```` ```cpp ```` / ```` ```python ```` 等，会套上 highlight.js 主题
- **数学公式**：行内 `$E=mc^2$`，独立块 `$$\sum_{i=1}^n i$$`（走 KaTeX）
- **图片**：`![](/images/xxx.png)`（放 `XHBlogs/public/images/` 下）或直接外链
- **HTML**：部分白名单标签可以（`rehype-sanitize` 过滤过，危险标签会被删）
- **不支持**：mermaid 图（原模板就没有 mermaid 渲染，写了会显示成纯文本）

### 1.4 删除示例文章

`posts/` 里有 3 篇原作者示例，可删可留：

- `first.md`（GROMACS 分子动力学）
- `2222.md`（22）
- `long-test-article.md`（长文测试）

删掉对应 `.md` 即可，删完记得重新构建。

---

## 二、改外观（`XHBlogs/siteConfig.ts`）

打开文件，按注释找到对应区块改值。改完必须重新构建。

### 2.1 站名与作者

```ts
title: "ImNuanMou's Blog",        // 浏览器标签页标题
authorName: "ImNuanMou",          // 作者名（侧边卡片）
bio: "算法竞赛练习笔记与日常碎片。", // 简介（首页卡片 + SEO description）

navTitle: "ImNuanMou",            // 导航左边三个词的第一段
navSuffix: "的",                  // 中间分隔符
navAfter: "博客",                  // 第二段 → 最终显示 "ImNuanMou 的 博客"
```

### 2.2 头像与 favicon

```ts
avatarUrl: "/avatar-placeholder.svg",   // 建议把图片放 public/ 后用 /文件名
faviconUrl: "https://...jpg",           // 浏览器标签小图标
```

换头像：把自己的图片（如 `me.jpg`）放进 `XHBlogs/public/`，然后 `avatarUrl: "/me.jpg"`。

### 2.3 背景（两种模式二选一）

```ts
// 模式 A：渐变呼吸流动
useGradient: true,
themeColors: ["#a18cd1", "#fbc2eb", "#a1c4fd", "#c2e9fb"],

// 模式 B：图片轮播（当前用的就是这个）
useGradient: false,
bgImages: ["/bg1.jpg", "/bg2.jpg"],   // 兜底列表
bgGroups: [                            // 分组，前台轮播 activeBgGroup 那一组
  { id: "default", name: "默认", images: ["/bg1.jpg", "/bg2.jpg"] },
],
activeBgGroup: "default",
```

**注意**：现在背景图是原作者图床 `bu.dusays.com` 的外链，哪天他删图你的背景就没了。建议把喜欢的图下载到 `public/bg/` 再改成 `/bg/xxx.jpg`。

### 2.4 封面与照片墙预览

```ts
defaultPostCover: "https://...",  // 文章没写 cover 时的默认封面
photoWallImage: "https://...",    // 首页照片墙卡片的预览图
counts: { photos: 128 },          // 首页显示的"照片"数字（手写，不会自动算）
```

### 2.5 音乐播放器

```ts
cloudMusicIds: ["1809646618", "3361076230"],  // 网易云歌曲 ID，从歌曲链接里取
```

取法：打开网易云网页版某首歌，地址栏 `id=1809646618` 那串数字。

### 2.6 社交图标

```ts
social: {
  github: "",      // 填用户名或完整链接
  gitee: "",
  google: "",
  email: "nm305121213@outlook.com",
  qq: "",
  wechat: "",
},
```

留空就不显示那个图标。

### 2.7 杂谈页（`/chatter`）

```ts
chatterTitle: "云端杂谈",
chatterDescription: "代码、学术、提瓦特与泰拉大陆的碎片记录",
```

### 2.8 背景弹幕

```ts
danmakuList: ["在干嘛呢？", "有笨蛋嘛？", ...],
```

屏幕上飘的字，随便改。

### 2.9 评论（Gitalk）

```ts
gitalkConfig: {
  clientID: "",
  clientSecret: "",
  repo: "",
  owner: "",
  admin: [""],
},
```

**现在全空 → 评论区整个不显示**（这是你阶段 2 的决策「评论系统无需搬运」）。以后想开：
1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App；
2. 回调地址填站点域名，拿到 Client ID / Secret；
3. 建一个**公开** repo 存评论（issues 当评论）；
4. 填进上面五个字段，重新构建。

### 2.10 页脚与备案

```ts
buildDate: "2026-12-01T18:00:00",      // 建站日期，用于页脚"运行天数"
footerBadges: [...],                    // 页脚技术徽章（name/color/svg）
icpConfig: { name: "", link: "" },      // 备案号，没有就留空（现在已清空）
```

### 2.11 其他开关

```ts
enableLevelSystem: true,                 // 等级系统（发评论/访问涨经验）
friendLinkApplyFormat: "名称：...",       // 友链申请模板文案
geminiConfig: { modelId, systemPrompt, maxOutputTokens, temperature }, // AI 猫对话人设
```

`geminiConfig` 只改了人设文案；真正的 API Key 不在此文件，换模型需要额外配置环境变量（当前未启用）。

---

## 三、改页面内容（不是 siteConfig，而是数据文件）

### 3.1 关于页 `/about`

文件：`XHBlogs/app/about/about.md`，同样有 front matter（`title/date/tags/mood/cover/description`）+ 正文。直接改内容即可。

### 3.2 友链 `/friends` —— `XHBlogs/data/friends.ts`

```ts
export const friendsData: Friend[] = [
  {
    id: "amiya",                                    // 唯一 id
    name: "罗德岛 PRTS",
    description: "记录泰拉大陆的各项数据与前文明遗迹。",
    avatar: "https://...jpg",                       // 头像
    url: "https://prts.wiki/",
    themeColor: "rgba(16, 185, 129, 0.5)",          // 卡片主题色
  },
];
```

**现在还是示例数据**，加自己的友链就往数组里加对象。

### 3.3 项目 `/projects` —— `XHBlogs/data/projects.ts`

```ts
{
  id: "proj_xxx",
  name: "Computational Chemistry Tool",
  description: "工具说明",
  icon: "🚀",                       // emoji
  githubUrl: "https://github.com/...",
  tags: ["Gromacs", "RMSF"],
}
```

### 3.4 相册/照片墙 —— `XHBlogs/data/albums.ts`

```ts
{
  id: "terra-journey",
  title: "泰拉大陆纪行",
  description: "相册简介",
  cover: "https://...jpg",
  date: "2026.01",                  // 展示用字符串，不参与排序解析
  photos: [ { url: "https://...jpg", caption: "说明" } ],
}
```

### 3.5 说说 `/moments` —— `XHBlogs/moments/moment-*.md`

```markdown
---
id: "moment-1777128883968"
date: "2026-04-25T14:54:43.968Z"
location: "江西省 南昌市"
images:
  - 'https://...jpg'
---

这里是说说正文。
```

文件名建议 `moment-<时间戳>.md`，`id` 与文件名保持一致。

### 3.6 杂谈 `/chatter` —— `XHBlogs/chatters/*.md`

与文章同一套 front matter（`title/date/tags/mood/cover/description`），只是放在 `chatters/` 目录，按日期倒序展示。

### 3.7 导航菜单项 —— `XHBlogs/components/Navbar.tsx`

```ts
const navLinks = [
  { name: '首页', href: '/' },
  { name: '项目', href: '/projects' },
  { name: '归档', href: '/timeline' },
  ...
];
```

改 `name` 换文字、改 `href` 换链接、删一行就去掉菜单项。**手机端会自动过滤掉「灵境」（`/tree`）**，因为它是重页面的 3D 场景。

---

## 四、改完怎么上线（关键）

### 4.1 改动在本地（推荐）

工作区改完 `deploy/xhblogs/XHBlogs/` 里的文件后：

```bash
# 1) 上传改动（示例：只传文章和配置）
scp -i "D:/BaiduNetdiskDownload/Blog/_BlogServerPassword.pem" -o IdentitiesOnly=yes \
    deploy/xhblogs/XHBlogs/posts/新文章.md root@47.117.142.143:/opt/xhblogs/posts/
scp -i "D:/BaiduNetdiskDownload/Blog/_BlogServerPassword.pem" -o IdentitiesOnly=yes \
    deploy/xhblogs/XHBlogs/siteConfig.ts root@47.117.142.143:/opt/xhblogs/siteConfig.ts

# 2) 构建 + 重启
ssh -i "D:/BaiduNetdiskDownload/Blog/_BlogServerPassword.pem" root@47.117.142.143 \
  "cd /opt/xhblogs && NODE_OPTIONS=--max-old-space-size=1024 npm run build && systemctl restart xhblogs"

# 3) 验证
curl -s -o /dev/null -w "%{http_code}\n" http://47.117.142.143/
```

`build` 大约 40 秒，期间站点会短暂 502，属正常。

### 4.2 改动在服务器（应急）

```bash
ssh root@47.117.142.143
cd /opt/xhblogs
vim posts/xxx.md          # 或 nano
npm run build && systemctl restart xhblogs
```

**注意**：`/opt/xhblogs` 没有 git，改乱了没法 `git checkout` 回滚。重要改动建议先在本地改、再上传。

### 4.3 用图形化控制台（需要你自己的电脑）

`my-blog-manager`（作者做的本地控制台）能可视化写文章、同步、发布，但它需要：
- 本机有 Node ≥20.9 和 npm（**你这台机器上 npm 连不上 registry，暂时用不了**）
- `Start.bat` 启动后浏览器打开管理界面

如果你以后在**另一台能上网的电脑**上用它：解压 `XHBlogs` + `my-blog-manager` → 设置页填 `XHBlogs` 的路径 → [测试路径] → [保存] → 就能在里面写文章了。

---

## 五、运营建议

### 5.1 内容节奏

- 你已有 16 篇算法笔记（`算法` 12 篇 + `题解` 4 篇），分类清晰，可以先按"每篇一个专题"的节奏补全（比如每两周一篇）。
- 新文章建议沿用 `title/date/description/tags` 四件套，`tags` 尽量复用已有标签（`算法`、`题解`），否则标签会越积越碎。

### 5.2 发布前检查清单

1. `date` 带引号、格式对；
2. 文件名即 URL，别用中文/空格；
3. 图片不要用别人的外链（`bu.dusays.com` 是原作者的图床，随时可能失效）；
4. 构建通过后再重启；
5. 重启后打开首页和刚发的文章页各看一眼。

### 5.3 备份（做博客最重要的事）

| 备份对象 | 现状 | 建议 |
| --- | --- | --- |
| 文章与代码 | 本地有 git（`migrate/source-blog` 分支），服务器无 git | 把整个 `deploy/xhblogs` 推到一个 GitHub **私有**仓库 |
| Halo 旧数据 | 服务器 `/opt/halo` 有两代加密备份 + 口令在 KeePassXC | 保持，别删 |
| 图床/外链图片 | 全是外部链接 | 把用到的图片下载到 `public/images/`，脱离第三方 |

### 5.4 更新上游版本的 XHBlogs

原作者会更新模板（你这份是 `main` 分支某个版本）。做法：

```bash
cd deploy/xhblogs
git remote add upstream https://github.com/heiehiehi/XinghuisamaBlogs.git
git fetch upstream
git diff upstream/main -- XHBlogs/siteConfig.ts   # 先看配置有没有变化
```

**不要直接 merge**——会覆盖你改过的 `siteConfig.ts`、`posts/`、`data/`。只挑需要的功能文件手动改。

作者还提供了 `update.py` / `update.bat`，它假设你用的是他仓库的目录结构，会备份到 `.update-backups`，谨慎使用。

### 5.5 域名与 HTTPS（你以后要买的）

1. 买域名 → 阿里云 DNS 加 A 记录 `@` → `47.117.142.143`；
2. 服务器装 certbot：`apt install certbot python3-certbot-nginx`；
3. `certbot --nginx -d 你的域名`，它会自动改 Nginx 加 443；
4. **记得把 nginx 里的 `allow` 白名单一起更新**——现在后台只允许 `220.249.99.180` 和 `183.94.119.73` 两个 IP。

### 5.6 统计与监控

现在站点**没有任何访问统计**（Halo 那个"浏览量 44"是旧站的）。想加：

- 轻量：Umami / 51.la / 百度统计，在 `XHBlogs/app/layout.tsx` 的 `<head>` 里加一行 script；
- 健康检查：`curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/`，配个 uptime 监控（如 UptimeRobot）盯 `http://47.117.142.143/`。

### 5.7 服务器日常维护

```bash
systemctl status xhblogs          # 服务状态
journalctl -u xhblogs -n 50       # 最近日志
df -h /                           # 磁盘（现在 12G/40G）
free -m                           # 内存（available 约 1.1G）
docker ps                         # Halo 两个容器
```

### 5.8 安全

- SSH 只能密钥登录（`PasswordAuthentication no`），但 22 端口对全网开放（`ufw` 里是 `Anywhere`）——想收紧就改回只允许你的 IP；
- 私钥 `_BlogServerPassword.pem` 在百度网盘同步目录里，**建议挪出网盘目录**；
- 定期 `apt update && apt upgrade`。

---

## 六、常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 改了文件线上没变 | 没重新构建 | `npm run build && systemctl restart xhblogs` |
| 构建报内存不足 | 1.7G 内存偏紧 | `NODE_OPTIONS=--max-old-space-size=1024`，或临时加 swap |
| 文章页 404 | 文件名含中文/空格，或 slug 写错 | 用英文小写短横线命名 |
| 日期显示错乱 | date 没加引号 | 改成 `"2026-12-01 12:00:00"` |
| 网站 502 | 重启中或构建失败 | `journalctl -u xhblogs -n 50` 看错误 |
| 背景/封面图裂 | 外链图床挂了 | 把图搬到 `public/` |
| 评论区不显示 | `gitalkConfig` 未配置 | 见 2.9 |

---

*最后更新：2026-12-01*
