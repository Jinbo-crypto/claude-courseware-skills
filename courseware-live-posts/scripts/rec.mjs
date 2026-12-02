// 逐帧录制课件的某一页：node rec.mjs <课件文件URL> <页号> <输出目录>
// 环境变量：EDGE=浏览器路径  HASH_PREFIX=页号前缀（有的课件用 #p3，默认空）  QUERY=查询串（默认 noui）  PROFILE=浏览器配置目录
// 需要 Node 22+（自带 WebSocket / fetch）。课件必须已被 courseware_live.py prep 注入虚拟时钟。
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [, , base, slide, out] = process.argv;
if (!base || !slide || !out) { console.error('用法: node rec.mjs <fileUrl> <slide> <outDir>'); process.exit(2); }
mkdirSync(out, { recursive: true });

const edgePath = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const hashPrefix = process.env.HASH_PREFIX || '';
const query = process.env.QUERY ?? 'noui';
const port = 9333 + Math.floor(Math.random() * 500);
const profile = process.env.PROFILE || join(tmpdir(), 'cl_prof_' + slide + '_' + port);
const browser = spawn(edgePath, ['--headless=new', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs = [];
for (let i = 0; i < 150; i++) {
  try { tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (tabs.some(t => t.type === 'page')) break; } catch {}
  await sleep(200);
}
const page = tabs.find(t => t.type === 'page');
if (!page) { console.error('浏览器没有启动成功'); browser.kill(); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => (ws.onopen = r));
let id = 0; const pend = new Map(); const waiters = [];
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  else if (m.method) waiters.filter(w => w.m === m.method).forEach(w => { waiters.splice(waiters.indexOf(w), 1); w.r(m); });
};
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const once = m => new Promise(r => waiters.push({ m, r }));

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: +(process.env.DSF || 1.2), mobile: false });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
const loaded = once('Page.loadEventFired');
await send('Page.navigate', { url: `${base}${query ? '?' + query : ''}#${hashPrefix}${slide}` });
await loaded;
await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>1)', awaitPromise: true });
await sleep(2500);

const setup = await send('Runtime.evaluate', { expression: '__setup()', returnByValue: true });
const info = setup.result.result.value;
if (!info) { console.error('__setup 失败：', JSON.stringify(setup.result)); browser.kill(); process.exit(1); }
const clip = { x: info.x, y: info.y, width: info.w, height: info.h, scale: 1 };
if (process.env.PLATE) {   // 只要底图：藏掉本页所有文字和按钮，截一张 PNG 当封面的填充背景
  await send('Runtime.evaluate', { expression: `__seek(0);(function(){var s=document.querySelector('.slide.is-active')||document.querySelector('.slide');
    s.querySelectorAll('*').forEach(function(e){var own=[].some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()});
      if(own||e.tagName==='BUTTON')e.style.visibility='hidden';e.style.borderColor='transparent'});})()` });
  await sleep(300);
  const shot = await send('Page.captureScreenshot', { format: 'png', clip });
  writeFileSync(process.env.PLATE, Buffer.from(shot.result.data, 'base64'));
  ws.close(); browser.kill(); process.exit(0);
}
const fps = 30, step = 1000 / fps, total = Math.ceil(info.dur / step);
for (let f = 0; f < total; f++) {
  await send('Runtime.evaluate', { expression: `__seek(${f * step})` });
  await send('Runtime.evaluate', { expression: 'new Promise(r=>document.fonts.ready.then(()=>r(1)))', awaitPromise: true });
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 93, clip });
  writeFileSync(`${out}/f${String(f).padStart(4, '0')}.jpg`, Buffer.from(shot.result.data, 'base64'));
}
console.log(`slide ${slide}: steps ${info.steps}, frames ${total}, ${(info.dur / 1000).toFixed(1)}s`);
ws.close(); browser.kill();
