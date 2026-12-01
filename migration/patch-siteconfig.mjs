#!/usr/bin/env node
// 2.4 个人信息落位：把两端 siteConfig.ts 换成 ImNuanMou 的站点信息
// 只改"个人信息/站点身份"相关字段，视觉资产（背景、封面、音乐）保持原样
import fs from 'node:fs';

const FILES = [
  'D:/BaiduNetdiskDownload/Blog/deploy/xhblogs/XHBlogs/siteConfig.ts',
  'D:/BaiduNetdiskDownload/Blog/deploy/xhblogs/my-blog-manager/siteConfig.ts',
];

const SOCIAL = `social: {
    github: "",
    gitee: "",
    google: "",
    email: "nm305121213@outlook.com",
    qq: "",
    wechat: "",
  },`;

const ICP = `icpConfig: {
    name: "",
    link: "",
  },`;

function patch(file) {
  let s = fs.readFileSync(file, 'utf8');
  const before = s;
  const set = (re, val, label) => {
    if (!re.test(s)) throw new Error(`${file}: pattern not found for ${label}`);
    s = s.replace(re, val);
  };

  set(/title: "[^"]*",/, 'title: "ImNuanMou\'s Blog",', 'title');
  set(/authorName: "[^"]*",/, 'authorName: "ImNuanMou",', 'authorName');
  set(/bio: "[^"]*",/, 'bio: "算法竞赛练习笔记与日常碎片。",', 'bio');
  set(/navTitle: "[^"]*",/, 'navTitle: "ImNuanMou",', 'navTitle');
  set(/navSuffix: "[^"]*",/, 'navSuffix: "的",', 'navSuffix');
  set(/navAfter: "[^"]*",/, 'navAfter: "博客",', 'navAfter');
  set(/avatarUrl: "[^"]*",/, 'avatarUrl: "/avatar-placeholder.svg",', 'avatarUrl');
  set(/social: \{[\s\S]*?\n  \},/, SOCIAL, 'social');
  set(/buildDate: "[^"]*",/, 'buildDate: "2026-12-01T18:00:00",', 'buildDate');
  set(/icpConfig: \{[\s\S]*?\n  \},/, ICP, 'icpConfig');

  fs.writeFileSync(file, s, 'utf8');
  console.log(`PATCHED ${file} (${before.length} -> ${s.length} bytes)`);
}

for (const f of FILES) patch(f);
