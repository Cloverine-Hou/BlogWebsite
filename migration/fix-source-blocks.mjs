#!/usr/bin/env node
// 补丁：basic-simulation-training.md 里"图示来源"是裸文本（无 ** 包裹），
// 首轮脚本只匹配了 **图示来源**，这里按行处理，删掉图被移除后悬空的来源清单。
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'D:/BaiduNetdiskDownload/Blog/deploy/xhblogs/XHBlogs/posts';
let touched = 0;
let dropped = 0;

for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.md'))) {
  const p = path.join(DIR, f);
  const text = fs.readFileSync(p, 'utf8');
  const lines = text.split('\n');
  const kept = [];
  let changed = false;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].trim() === '图示来源') {
      dropped += 1;
      changed = true;
      let j = i + 1;
      while (j < lines.length && (lines[j].trim() === '' || /^[ \t]*-[ \t]/.test(lines[j]))) j += 1;
      i = j - 1;
      continue;
    }
    kept.push(lines[i]);
  }
  if (!changed) continue;
  const out = `${kept.join('\n').replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '')}\n`;
  fs.writeFileSync(p, out, 'utf8');
  touched += 1;
  console.log(`fixed ${f} ${Buffer.byteLength(text)} -> ${Buffer.byteLength(out)} B`);
}
console.log(`FILES=${touched} BLOCKS_REMOVED=${dropped}`);
