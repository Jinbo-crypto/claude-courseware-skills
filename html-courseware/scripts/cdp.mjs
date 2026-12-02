// 课件工具包 · 无界面 Edge/Chrome 驱动（DevTools 协议，Node 22+ 自带 WebSocket，无需安装任何包）
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const sleep = ms => new Promise(r => setTimeout(r, ms));

export function findBrowser() {
  const local = process.env.LOCALAPPDATA || '';
  const list = [
    process.env.KJ_BROWSER,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    local && path.join(local, 'Google/Chrome/Application/chrome.exe'),
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const p of list) if (fs.existsSync(p)) return p;
  throw new Error('找不到 Edge 或 Chrome；可用环境变量 KJ_BROWSER 指定浏览器路径');
}

// 2032×1108 的窗口去掉 84px 工具栏和边距后，舞台正好约等于 1920×1080 的原大
export async function launch({ width = 2032, height = 1108 } = {}) {
  const exe = findBrowser();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kj-browser-'));
  const proc = spawn(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--remote-debugging-port=0',
    `--user-data-dir=${dir}`, `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' });

  let port = '';
  for (const t0 = Date.now(); !port; await sleep(100)) {
    if (Date.now() - t0 > 30000) { proc.kill(); throw new Error('浏览器没有启动'); }
    try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { }
  }
  let page = null;
  for (let i = 0; i < 100 && !page; i++) {
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch { }
    if (!page) await sleep(100);
  }
  if (!page) { proc.kill(); throw new Error('连不上浏览器页面'); }

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('DevTools 连接失败')); });
  let seq = 0;
  const pending = new Map(), listeners = new Set();
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id); pending.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    } else if (m.method) for (const l of [...listeners]) l(m);
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params }));
  });
  const once = method => new Promise(res => { const f = m => { if (m.method === method) { listeners.delete(f); res(m.params); } }; listeners.add(f); });

  const errors = [];
  listeners.add(m => {
    if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }).catch(() => { });
    else if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push((d.exception && d.exception.description) || d.text); }
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

  async function load(url) {
    const loaded = once('Page.loadEventFired');
    const r = await send('Page.navigate', { url });
    if (r.errorText) throw new Error(`打不开 ${url}：${r.errorText}`);
    if (!r.loaderId) await send('Page.reload', { ignoreCache: true });
    let timer;
    await Promise.race([loaded, new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(`页面加载超时：${url}`)), 30000); })]);
    clearTimeout(timer);
  }
  async function goto(url) {
    // 只差 #页码 的地址算“页内跳转”，浏览器不会重新加载；紧接着强制刷新又可能刷回旧页码 ——
    // 所以带 # 的地址先回空白页，再全新打开
    if (url.includes('#')) await load('about:blank');
    await load(url);
    await evaluate('document.fonts ? document.fonts.ready.then(()=>1) : 1');
    await sleep(150);
  }
  async function evaluate(expression) {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result.value;
  }
  async function shot(file, clip) {
    const p = { format: 'png' };
    if (clip) p.clip = { x: clip.x, y: clip.y, width: clip.width, height: clip.height, scale: clip.scale || 1 };
    const r = await send('Page.captureScreenshot', p);
    const buf = Buffer.from(r.data, 'base64');
    if (file) fs.writeFileSync(file, buf);
    return buf;
  }
  async function close() {
    try { ws.close(); } catch { }
    // Windows 上只杀主进程会留下子进程占着临时目录（曾累积到 20 多 GB），要连进程树一起结束
    if (process.platform === 'win32') { try { (await import('node:child_process')).execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: 'ignore' }); } catch { } }
    try { proc.kill(); } catch { }
    for (let i = 0; i < 8; i++) {
      await sleep(400);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch { }
      if (!fs.existsSync(dir)) break;
    }
  }
  return { send, goto, evaluate, shot, close, errors };
}

// 在浏览器里把几张截图拼成一张对照图（不依赖 Python/PIL）
export async function contactSheet(b, items, file, { cols = 2, cellW = 960 } = {}) {
  const fn = async (items, cols, cellW) => {
    const imgs = await Promise.all(items.map(it => new Promise((res, rej) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/png;base64,' + it.b64;
    })));
    const cellH = Math.round(cellW * imgs[0].naturalHeight / imgs[0].naturalWidth), rows = Math.ceil(imgs.length / cols);
    const c = document.createElement('canvas'); c.width = cellW * cols; c.height = cellH * rows;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    imgs.forEach((im, i) => {
      const x = (i % cols) * cellW, y = Math.floor(i / cols) * cellH;
      g.drawImage(im, x, y, cellW, cellH);
      g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
      g.font = 'bold 26px "Microsoft YaHei", sans-serif';
      const label = items[i].label, w = g.measureText(label).width + 20;
      g.fillStyle = 'rgba(0,0,0,.82)'; g.fillRect(x, y, w, 40);
      g.fillStyle = '#ffd400'; g.fillText(label, x + 10, y + 29);
    });
    return c.toDataURL('image/png').split(',')[1];
  };
  const b64 = await b.evaluate(`(${fn.toString()})(${JSON.stringify(items.map(it => ({ b64: it.buf.toString('base64'), label: it.label })))}, ${cols}, ${cellW})`);
  fs.writeFileSync(file, Buffer.from(b64, 'base64'));
  return file;
}
