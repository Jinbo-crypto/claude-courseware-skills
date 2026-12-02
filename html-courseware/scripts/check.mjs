// 课件工具包 · 自检：排版体检 + 功能自测 + 截图拼图
// 用法：node check.mjs <课件目录 或 测试版.html> [--shots 目录] [--themes light|dark] [--slides 1-5,9]
//                     [--answers] [--ui] [--grid 2] [--max-chars 120] [--no-scan] [--no-selftest]
// 传课件目录时会自动用 build.py --test 生成测试版（需要 python）；未指定 --themes 时仅截本课当前主题。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, contactSheet } from './cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = { shots: null, themes: null, slides: null, answers: false, ui: false, grid: 2, maxChars: 120, scan: true, selftest: true };
let input = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--shots') opt.shots = argv[++i];
  else if (a === '--themes') opt.themes = argv[++i].split(',');
  else if (a === '--slides') opt.slides = argv[++i];
  else if (a === '--answers') opt.answers = true;
  else if (a === '--ui') opt.ui = true;
  else if (a === '--grid') opt.grid = +argv[++i] || 2;
  else if (a === '--max-chars') opt.maxChars = +argv[++i] || 120;
  else if (a === '--no-scan') opt.scan = false;
  else if (a === '--no-selftest') opt.selftest = false;
  else input = a;
}
if (!input) { console.log('用法：node check.mjs <课件目录 或 测试版.html> [--shots 目录] [--ui] [--answers]'); process.exit(2); }

let html = path.resolve(input), tmpDir = null;
if (fs.statSync(html).isDirectory()) {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kj-check-'));
  const out = path.join(tmpDir, 'test.html');
  const py = process.platform === 'win32' ? 'python' : 'python3';
  const r = spawnSync(py, [path.join(HERE, 'build.py'), html, '--test', '-o', out], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status !== 0) { console.log(r.stdout || '', r.stderr || ''); process.exit(1); }
  html = out;
}
const url = pathToFileURL(html).href;

function pickSlides(n) {
  if (!opt.slides) return [...Array(n).keys()];
  const s = new Set();
  for (const part of opt.slides.split(',')) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/); if (!m) continue;
    for (let k = +m[1]; k <= +(m[2] || m[1]); k++) if (k >= 1 && k <= n) s.add(k - 1);
  }
  return [...s].sort((a, b) => a - b);
}
const W = s => [...String(s)].reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 2 : 1), 0);
const pad = (s, n) => String(s) + ' '.repeat(Math.max(0, n - W(s)));
const lpad = (s, n) => ' '.repeat(Math.max(0, n - W(s))) + String(s);

let failed = 0;
const b = await launch();
try {
  // ---------- 排版体检 ----------
  if (opt.scan) {
    await b.goto(url + '?reveal');
    if (!(await b.evaluate('typeof window.__t'))) throw new Error('这个文件不是测试版：请传课件目录，或用 build.py --test 生成');
    const rep = await b.evaluate('__t.scan()');
    const S = rep.slides;
    console.log(`\n排版体检：${rep.title}（${S.length} 页）`);
    console.log(` 页  ${pad('标题', 22)}最小字号  插画字  字数  问题`);
    let minF = Infinity, minS = Infinity, probs = 0;
    const many = [], goals = [];
    for (const r of S) {
      const issues = [];
      if (r.small.length) issues.push('字太小 ' + r.small.slice(0, 3).map(x => `「${x.t || x.svg}」${x.px}px`).join(' '));
      if (r.off.length) issues.push('出界 ' + r.off.slice(0, 2).map(x => `「${x.t}」[${x.box}]`).join(' '));
      if (r.clip.length) issues.push('文字被裁 ' + r.clip.slice(0, 2).map(x => `${x.el} +${Math.max(x.dw, x.dh)}px`).join(' '));
      if (r.over) issues.push(`超出内容区 下${r.over.bottom} 右${r.over.right}px ${r.over.el}`);
      if (/学习目标|教学目标/.test(r.title)) { issues.push('学习目标页'); goals.push(r.n); }
      if (r.chars > opt.maxChars) many.push(`第${r.n}页${r.chars}字`);
      if (r.font !== null) minF = Math.min(minF, r.font);
      if (r.svg !== null) minS = Math.min(minS, r.svg);
      probs += issues.length;
      console.log(`${lpad(r.n, 3)}  ${pad(r.title.length > 10 ? r.title.slice(0, 10) + '…' : r.title, 22)}${lpad(r.font ?? '-', 6)}  ${lpad(r.svg ?? '-', 6)}  ${lpad(r.chars, 4)}  ${issues.join('；')}${r.skip ? '（已隐藏）' : ''}`);
    }
    console.log(`${minF >= 40 ? '✔' : '✘'} 正文最小字号 ${minF}px（要求 ≥ 40px，即 20 号）`);
    if (minS !== Infinity) console.log(`${minS >= 39.5 ? '✔' : '✘'} 插画里的字最小 ${minS}px`);
    console.log(`${probs ? '✘' : '✔'} 出界 / 文字被裁 / 超出内容区 / 学习目标页：${probs ? probs + ' 处' : '无'}`);
    if (many.length) console.log(`! 字数偏多（> ${opt.maxChars} 字，考虑精简或拆页）：${many.join('、')}`);
    else console.log(`✔ 每页字数都不超过 ${opt.maxChars}`);
    if (minF < 40 || minS < 39.5 || probs) failed++;
  }

  // ---------- 功能自测 ----------
  if (opt.selftest) {
    await b.goto(url);
    if (!(await b.evaluate('typeof window.__t'))) throw new Error('这个文件不是测试版');
    const res = await b.evaluate('__t.selftest()');
    const bad = res.filter(r => !r.ok);
    console.log(`\n功能自测：${res.length - bad.length} 项通过，${bad.length} 项失败`);
    for (const r of res) if (!r.ok) console.log(`  ✘ ${r.name}${r.info ? '（' + r.info + '）' : ''}`);
    if (bad.length) failed++;
  }

  // ---------- 截图与拼图 ----------
  if (opt.shots) {
    const dir = path.resolve(opt.shots); fs.mkdirSync(dir, { recursive: true });
    let themes = opt.themes;
    if (!themes) {
      await b.goto(url + '?reveal');
      const dt = await b.evaluate('document.documentElement.getAttribute("data-theme") || "light"');
      themes = [dt === 'dark' ? 'dark' : 'light'];
    }
    for (const th of themes) {
      await b.goto(url + '?reveal&theme=' + th);
      const n = await b.evaluate('__t.count()'), titles = await b.evaluate('__t.titles()');
      const list = pickSlides(n), items = [];
      for (const i of list) {
        await b.evaluate(`__t.show(${i}, ${opt.answers})`);
        const clip = await b.evaluate('__t.rect()');
        const f = path.join(dir, `${th}-${String(i + 1).padStart(2, '0')}.png`);
        items.push({ buf: await b.shot(f, clip), label: `${i + 1} ${titles[i]}` });
      }
      const per = opt.grid * opt.grid, sheets = [];
      for (let k = 0; k < items.length; k += per)
        sheets.push(await contactSheet(b, items.slice(k, k + per), path.join(dir, `sheet-${th}-${String(k / per + 1).padStart(2, '0')}.png`), { cols: opt.grid, cellW: Math.round(1920 / opt.grid) }));
      console.log(`\n截图（${th === 'dark' ? '深色' : '浅色'}）：${items.length} 页 → ${sheets.length} 张拼图`);
      sheets.forEach(s => console.log('  ' + s));
    }
    if (opt.ui) {
      const items = [];
      for (const th of themes) for (const u of ['pen', 'pick', 'edit', 'anim', 'pages', 'notes']) {
        await b.goto(url + '?theme=' + th + '#2');
        await b.evaluate(`__t.ui('${u}')`);
        items.push({ buf: await b.shot(path.join(dir, `ui-${th}-${u}.png`)), label: `${th} ${u}` });
      }
      const s = await contactSheet(b, items, path.join(dir, 'sheet-ui.png'), { cols: 2, cellW: 1016 });
      console.log(`\n界面截图：${s}`);
    }
  }

  if (b.errors.length) {
    console.log(`\n✘ 页面脚本报错 ${b.errors.length} 次：`);
    [...new Set(b.errors)].slice(0, 5).forEach(e => console.log('  ' + String(e).split('\n')[0]));
    failed++;
  }
} catch (e) {
  console.log('\n✘ ' + e.message); failed++;
} finally {
  await b.close();
  if (tmpDir) try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { }
}
console.log(failed ? '\n结论：有问题需要修改' : '\n结论：全部通过');
process.exit(failed ? 1 : 0);
