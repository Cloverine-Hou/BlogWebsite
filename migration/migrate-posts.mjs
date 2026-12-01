#!/usr/bin/env node
// Halo 文章 -> XHBlogs posts/ 迁移（阶段 2.2 + 2.3 的内容侧）
// 规则见 G1 审计报告与用户 m00642 四条决策：
//   - mermaid 图整块删除（含内联 script），保留正文
//   - front matter: title / date(北京时间) / description(首段) / tags(按分类映射)
//   - cover 省略，走 siteConfig.defaultPostCover
//   - 不覆盖 posts/ 中已有文章
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'D:/BaiduNetdiskDownload/Blog';
const SRC = path.join(ROOT, 'deploy/halo/import/algo-notes');
const OUT = path.join(ROOT, 'deploy/xhblogs/XHBlogs/posts');
const META = path.join(ROOT, 'deploy/xhblogs/migration/halo-posts.json');
const REPORT = path.join(ROOT, 'deploy/xhblogs/migration/mapping.json');

const CAT_TAGS = {
  'category-psicpc90': ['算法'],
  'category-wu9vn1bi': ['题解'],
};

function loadMeta() {
  const raw = fs.readFileSync(META, 'utf8');
  const jsonText = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
  return JSON.parse(jsonText);
}

function utcToCst(iso) {
  const d = new Date(iso);
  const t = new Date(d.getTime() + 8 * 3600 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}-${p(t.getUTCMonth() + 1)}-${p(t.getUTCDate())} ${p(t.getUTCHours())}:${p(t.getUTCMinutes())}:${p(t.getUTCSeconds())}`;
}

function stripMermaid(md) {
  let diagrams = 0;
  let scripts = 0;
  md = md.replace(/<text-diagram[^>]*>[\s\S]*?<\/text-diagram>\s*/g, () => {
    diagrams += 1;
    return '';
  });
  md = md.replace(/<script[\s\S]*?<\/script>\s*/g, () => {
    scripts += 1;
    return '';
  });
  // 图没了，"**图示来源**" 清单悬空，一并去掉（用户决策：直接删图，保留正文）
  const lines = md.split('\n');
  const kept = [];
  let droppedSourceBlocks = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (/^\*\*图示来源\*\*/.test(lines[i])) {
      droppedSourceBlocks += 1;
      let j = i + 1;
      while (j < lines.length && (lines[j].trim() === '' || /^[ \t]*-[ \t]/.test(lines[j]))) j += 1;
      i = j - 1;
      continue;
    }
    kept.push(lines[i]);
  }
  md = kept.join('\n');
  md = md.replace(/\n{3,}/g, '\n\n').replace(/[ \t]+$/gm, '').replace(/\s+$/, '');
  return { md: `${md}\n`, diagrams, scripts, droppedSourceBlocks };
}

function firstParagraph(md) {
  const lines = md.split('\n');
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith('#')) continue;
    if (t.startsWith('|')) continue;
    if (t.startsWith('```')) continue;
    if (t.startsWith('<')) continue;
    const s = t
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) continue;
    return s.length > 100 ? `${s.slice(0, 100)}…` : s;
  }
  return '';
}

function yamlStr(v) {
  return JSON.stringify(v);
}

function main() {
  const meta = loadMeta();
  const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.md')).sort();
  const mapping = [];
  const skipped = [];
  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const target = path.join(OUT, `${slug}.md`);
    if (fs.existsSync(target)) {
      skipped.push({ slug, reason: 'already-exists' });
      continue;
    }
    const m = meta[slug];
    if (!m) {
      skipped.push({ slug, reason: 'no-halo-metadata' });
      continue;
    }
    const raw = fs.readFileSync(path.join(SRC, file), 'utf8');
    const { md, diagrams, scripts, droppedSourceBlocks } = stripMermaid(raw);
    const tags = CAT_TAGS[m.category] || [];
    const desc = firstParagraph(md);
    const fm = [
      '---',
      `title: ${yamlStr(m.title)}`,
      `date: ${yamlStr(utcToCst(m.publishTime))}`,
      `description: ${yamlStr(desc)}`,
      `tags: [${tags.map(yamlStr).join(', ')}]`,
      '---',
      '',
    ].join('\n');
    const body = fm + md;
    fs.writeFileSync(target, body, 'utf8');
    mapping.push({
      slug,
      title: m.title,
      source: `deploy/halo/import/algo-notes/${file}`,
      target: `deploy/xhblogs/XHBlogs/posts/${slug}.md`,
      date: utcToCst(m.publishTime),
      category: m.category,
      tags,
      inputBytes: Buffer.byteLength(raw),
      outputBytes: Buffer.byteLength(body),
      mermaidRemoved: diagrams,
      scriptRemoved: scripts,
      sourceBlocksRemoved: droppedSourceBlocks,
    });
  }
  fs.writeFileSync(REPORT, `${JSON.stringify({ generatedAt: new Date().toISOString(), mapping, skipped }, null, 2)}\n`, 'utf8');
  const totalMermaid = mapping.reduce((s, x) => s + x.mermaidRemoved, 0);
  const totalScript = mapping.reduce((s, x) => s + x.scriptRemoved, 0);
  console.log(`MIGRATED=${mapping.length} SKIPPED=${skipped.length} MERMAID_REMOVED=${totalMermaid} SCRIPT_REMOVED=${totalScript}`);
  for (const x of skipped) console.log(`skip ${x.slug}: ${x.reason}`);
  for (const x of mapping) console.log(`${x.slug} | ${x.date} | ${x.inputBytes}->${x.outputBytes}B | mermaid=${x.mermaidRemoved} script=${x.scriptRemoved} srcblk=${x.sourceBlocksRemoved}`);
}

main();
