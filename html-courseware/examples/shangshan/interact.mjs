// 商山早行课件：本课专属交互的脚本测试（真实鼠标/键盘事件）
// 用法：python ../../scripts/build.py . -o 测试版.html --test  然后  node interact.mjs 测试版.html
import { launch, sleep } from '../../scripts/cdp.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const file = path.resolve(process.argv[2]);
const url = pathToFileURL(file).href;
const b = await launch();
const out = [];
let fails = 0;
const ok = (name, cond, info = '') => { if (!cond) fails++; out.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '   ' + info : ''}`); };
const E = s => b.evaluate(s);
const A = `document.querySelector('.slide.is-active')`;

async function click(sel) {
  const r = await E(`(()=>{const e=${A}.querySelector('${sel}');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  if (!r) throw new Error('找不到 ' + sel);
  await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x, y: r.y });
  for (const type of ['mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await sleep(150);
}
async function clickDoc(sel) {
  const r = await E(`(()=>{const e=document.querySelector('${sel}');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  if (!r) throw new Error('找不到 ' + sel);
  for (const type of ['mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await sleep(150);
}
async function key(k = 'ArrowRight', vk = 39) {
  for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: vk });
  await sleep(150);
}
async function open(u, h) { await b.goto(u + '#' + h); await sleep(500); }
const onCount = k => `(()=>{const a=[...${A}.querySelectorAll('[data-step="${k}"]')];return a.length&&a.every(e=>e.classList.contains('is-on'))})()`;
const pressed = sel => `[...${A}.querySelectorAll('${sel}.is-pressed')].map(e=>e.textContent.trim()).join('')`;
// 雪花 canvas 上有没有画出东西
const snowInk = `(()=>{const h=${A}.querySelector('[data-snow]'),c=h&&h._snow&&h._snow.cv;if(!c||!c.width)return -1;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n})()`;

try {
  // ---------- 第 11 页：六个名词 ----------
  await open(url, 11);
  ok('第11页标题', (await E(`${A}.dataset.title`)).includes('六个名词'), await E(`${A}.dataset.title`));
  ok('第11页：打开时画面空白、按钮都没按下', (await E(`${A}.querySelectorAll('[data-step].is-on').length`)) === 0 && (await E(pressed('.noun'))) === '');
  await click('.noun[data-k="1"]');
  ok('点“鸡声”：第1组出现', await E(onCount(1)));
  ok('点“鸡声”：只有这个按钮按下', (await E(pressed('.noun'))) === '鸡声', await E(pressed('.noun')));
  await click('.noun[data-k="6"]'); await click('.noun[data-k="5"]'); await sleep(900);
  const bf = await E(`getComputedStyle(${A}.querySelector('.g-bridge .bf')).opacity`);
  ok('点“板桥”“霜”：桥面上铺了霜', +bf > 0.95, 'opacity=' + bf);
  await click('.noun[data-k="1"]');
  ok('再点“鸡声”：第1组收起、按钮弹起', !(await E(onCount(1))) && !(await E(pressed('.noun'))).includes('鸡声'), await E(pressed('.noun')));
  for (const k of [1, 2, 3, 4]) await click(`.noun[data-k="${k}"]`);
  ok('六个名词全点亮', (await E(pressed('.noun'))) === '鸡声茅店月人迹板桥霜', await E(pressed('.noun')));
  await key();
  ok('六个全亮后按“下一步”：直接出总结（第7步）', await E(onCount(7)));
  ok('……画面没有被收回去', await E(onCount(6)) && await E(onCount(1)));

  // ---------- 第 19 页：回望 / 前望 与大雪 ----------
  await open(url, 19);
  ok('第19页标题', (await E(`${A}.dataset.title`)).includes('回望'), await E(`${A}.dataset.title`));
  ok('第19页：雪景只有一层 canvas', (await E(`${A}.querySelectorAll('[data-snow] canvas.snow-cv').length`)) === 1);
  await sleep(600);
  const ink0 = await E(snowInk);
  ok('第19页：雪在下（canvas 上有雪花）', ink0 > 50, 'pixels=' + ink0);
  ok('打开时是小雪', (await E(`${A}.querySelector('[data-snow]')._snow.heavy`)) === false);
  await click('[data-act="toggle"][data-k="2"]');
  ok('点“前望”：云雪拥关出现', await E(onCount(2)));
  ok('点“前望”：雪变大', (await E(`${A}.querySelector('[data-snow]')._snow.heavy`)) === true);
  await click('[data-act="toggle"][data-k="2"]');
  ok('再点“前望”：雪变回小雪', (await E(`${A}.querySelector('[data-snow]')._snow.heavy`)) === false);
  await key(); await key();
  ok('用“下一步”走到第2步：雪也变大', (await E(`${A}.querySelector('[data-snow]')._snow.heavy`)) === true, 'step=' + (await E('__t.step')));
  await key('ArrowLeft', 37);
  ok('退回第1步：雪变回小雪', (await E(`${A}.querySelector('[data-snow]')._snow.heavy`)) === false, 'step=' + (await E('__t.step')));

  // ---------- 第 1 页封面也有雪；翻走后停 ----------
  await open(url, 1);
  await sleep(600);
  ok('封面：雪在下', (await E(snowInk)) > 50);
  const cvs = await E(`document.querySelectorAll('canvas.snow-cv').length`);
  ok('全课件共 3 层雪（封面、第19页、结束页）', cvs === 3, 'canvas=' + cvs);

  // ---------- 第 10 页：听铃铎 ----------
  await open(url, 10);
  const e0 = b.errors.length;
  await click('[data-act="bell"]'); await sleep(600); await click('[data-act="bell"]'); await sleep(300);
  ok('第10页：点“听铃铎”两次，没有报错', b.errors.length === e0, b.errors.slice(e0).join(' | '));

  // ---------- 保存 → 重新打开 ----------
  await open(url, 19);
  await click('[data-act="toggle"][data-k="2"]');
  const html = await E('__t.doc()');
  const dd = await E(`(()=>{const d=new DOMParser().parseFromString(${JSON.stringify('')}+__t.doc(),'text/html');
    return {cv:d.querySelectorAll('canvas').length,
      art:[...d.querySelectorAll('[data-art]')].filter(e=>e.children.length).length,
      arts:d.querySelectorAll('[data-art]').length,
      deckJs:!!d.getElementById('deck-js')&&d.getElementById('deck-js').textContent.includes('KJ_DECK')}})()`);
  ok('保存的文件：不带雪花 canvas、插画留空（打开时再画）', dd.cv === 0 && dd.art === 0, JSON.stringify(dd));
  ok('保存的文件：本课的插画脚本还在', dd.deckJs);
  const rt = path.join(path.dirname(file), 'roundtrip.html');
  fs.writeFileSync(rt, html);
  await open(pathToFileURL(rt).href, 19);
  const r2 = await E(`({cv:[...document.querySelectorAll('[data-snow]')].map(h=>h.querySelectorAll('canvas').length).join(','),
    art:[...document.querySelectorAll('[data-art]')].filter(e=>e.querySelector('svg')).length,
    arts:document.querySelectorAll('[data-art]').length,
    tools:document.querySelectorAll('#tools .tl').length,
    slides:document.querySelectorAll('#deck > .slide').length})`);
  ok('重新打开：每处雪景各一层 canvas', r2.cv === '1,1,1', r2.cv);
  ok('重新打开：插画全部画出来', r2.art === r2.arts && r2.arts > 0, `${r2.art}/${r2.arts}`);
  ok('重新打开：工具栏 10 个按钮、32 页', r2.tools === 10 && r2.slides === 32, JSON.stringify(r2));
  await sleep(600);
  ok('重新打开：第19页雪在下', (await E(snowInk)) > 50);
  ok('重新打开：“前望”状态没有被存进文件（打开是小雪）', (await E(`${A}.querySelector('[data-snow]')._snow.heavy`)) === false);
  // 页面管理 → 复制带雪的第19页：新页也只有一层雪，进去雪照样下
  await clickDoc('#tPages'); await sleep(300);
  await clickDoc('[data-pg="copy"]'); await sleep(300);
  const d2 = await E(`(()=>{const s=[...document.querySelectorAll('#deck > .slide')];return {n:s.length,same:s[18].dataset.title===s[19].dataset.title,cv:s[19].querySelectorAll('[data-snow] canvas').length,api:!!s[19].querySelector('[data-snow]')._snow}})()`);
  ok('复制第19页：新页紧跟其后、只有一层雪', d2.n === 33 && d2.same && d2.cv === 1 && d2.api, JSON.stringify(d2));
  await clickDoc('[data-pg="close"]'); await sleep(200);
  await E('__t.show(19)'); await sleep(600);
  ok('复制出的页：雪在下、最后一步是大雪', (await E(snowInk)) > 50 && (await E(`${A}.querySelector('[data-snow]')._snow.heavy`)) === true);
  ok('页面错误数', b.errors.length === 0, b.errors.join(' | '));
} catch (e) {
  ok('脚本运行', false, e.message);
} finally {
  await b.close();
}
console.log(out.join('\n'));
console.log(fails ? `\n${fails} 项没通过` : `\n全部 ${out.length} 项通过`);
process.exit(fails ? 1 : 0);
