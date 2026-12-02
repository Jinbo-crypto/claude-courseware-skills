# 写课件页面：组件、写法与坑点

写 `slides.html` / `style.css` / `art.js` 之前读这一篇。能用工具包现成组件的就用现成的，本课独有的版式才写进 `style.css`。
看不明白某个组件时，直接在 `kit/base.css` 里搜类名，或者看 `examples/` 里的实际用法。

目录
1. 舞台与页面骨架
2. 页眉
3. 版式与组件（按上课环节）
4. 逐条出示与交互
5. 配色、字体、单色主题、图片
6. 本课脚本 art.js（DEFS / ART / ACT / HOOK）
7. 坑点（都踩过）
8. 自检与截图

---

## 1. 舞台与页面骨架

- 舞台固定 **1920×1080**，按屏幕等比缩放。所有尺寸按这个舞台写 px，不用 vw/vh。
- 内容区 `.content`：`left:100px; right:100px; top:200px; bottom:60px`，即 **1720×820**。页眉在它上面（top 62px 起，高约 96px）。
- 每一页：

```html
<section class="slide" data-lesson="1" data-title="页面管理里显示的短名">
  <header class="hd"><span class="seal">释疑</span><h2 class="ttl">一句话标题</h2><span class="tag">商山早行</span></header>
  <div class="content stack"> …本页内容… </div>
  <aside class="notes">
    <p><b>约3分钟</b>怎么上、问什么、参考答案。删掉的讲解文字放这里，不上屏。</p>
  </aside>
</section>
```

- `data-lesson="1|2|3"`：课时，决定配色（绿 / 木色 / 蓝）和封面上的课时按钮跳到哪。
- `data-title`：页面管理、翻页提示里显示的名字，必填。不能是“学习目标 / 教学目标”（build.py 会报错）。
- `class="slide full"`：整页铺满、不画外框（封面、结束页、整幅插画页）。
- `data-skip`：隐藏页，放映时跳过（老师也能在“页面”里自己设）。
- `aside.notes`：教师备注，点工具栏“备注”才看到，不占屏幕。习惯写法：`<p><b>约N分钟</b>……</p>`、`<p><b>参考答案</b>……</p>`、`<p><b>操作</b>……</p>`。

## 2. 页眉

```html
<header class="hd">
  <span class="seal">自学</span>                 <!-- 红色印章：环节名，2～4 字 -->
  <h2 class="ttl">读准字音，读出节奏</h2>       <!-- 楷体标题，下面自动有一道配色短线 -->
  <span class="tag">5分钟</span>                <!-- 右侧标签；.tag.opt 虚线框，表示“选用” -->
  <div class="grp"><button class="sbtn" type="button" data-act="toggle" data-k="1">注音</button>…</div>
</header>
```

右侧放一个按钮或计时器用 `.right`（`<div class="timer pill right" data-sec="180"></div>`），几个按钮用 `.grp` 包起来。

## 3. 版式与组件（按上课环节）

通用版式写在 `.content` 上：`stack`（竖排居中）、`cols2`、`cols3`、`split`（左任务右计时器）。

| 环节 | 写法 | 说明 |
|---|---|---|
| 封面 | `section.slide.cover.full` > `.cvg` > `.cvg-art.art[data-art]`、`p.cvg-k`、`h1.cvg-t`、`p.cvg-a`、`.cv-go` > `button.cv-btn.l1[data-act="lesson"][data-go-lesson="1"]` | 模板里有完整例子；本课可以完全自己设计封面（见 examples/shangshan 的 `.cv-*`）。编辑模式下这类按钮里的文字可直接改（字、粗细、字体），点它不会跳转；按钮里的文字要放在 `b`/`span` 等子元素里 |
| 导入 | `.content.lead` > `p.lead-q`、`ul.lead-tags>li`、`p.lead-frame[data-step]`（带 `.blank` 空格）、`.lead-lx.card.acc` | 一个问题 + 几个关键词 + 说话框架 |
| 作者 | `.content.author` > `.au-card.card`（`figure.slot.au-photo` + `.au-text>h3>small`）、`.book.card.acc`、`ol.tline>li[data-step]>b`（`li.hot` 高亮） | 照片位老师可在编辑模式换成真照片 |
| 字词 | `.content.words` > `.w-list>.word[role=button][tabindex=0]>.w-cell>.py+.ch`；`.defs>p>b` | 点词语出拼音；页眉放 `button.sbtn[data-act="py-all"]` 一键全显 |
| 多音字 | `.content.duoyin` > `.dy>.dy-ch+ul>li>b+.rv[data-step]>.a` | |
| 字词游戏 | `.content.gm` > `.tiles>.tile.ok|.no>.t-w(.pyi)+.t-c`；`.gm-side>.team.a|.b`（`data-act="score" data-d="±1"`，`.tm-v`）、`data-act="tiles-all|tiles-reset"` | 点牌翻开判对错，小组计分 |
| 自学 / 小组合作 | `.content.split` > `.tasks>.task>.t-k+p`、`p.fast>.lbl.red`（知者加速）；`.side>.timer.big[data-sec="300"]` | 分工写 `<b>6号</b>记录`；`.mudu` 是“默读四不”这类带小图标的提示块（`p.md-h` + `ul>li>i.ic.art[data-art]`） |
| 释疑 | `.content.stack` > `.qa.rv>p.q+p.a`；`.content.why` > `.ans-big.rv>.a` | 未点开时自动显示“点击看答案” |
| 群言 | `p.say`、`.frame-s`（说话框架）、`ul.flow>li>b` | |
| 比较 | `.content.tblw>table.tbl`；`table.cmp`（`thead th.g|.w|.s` 配色，`tbody th[data-act="row"]` 整行出示，`td.rv`）、`p.cmp-sum` | |
| 观点 | `.content.debate` > `.db.a`、`.db.vs`、`.db.b`、`p.db-sum.rv` | |
| 要点 | `.content.feelings` > `.fl[data-step]>.fl-n+p` | |
| 写作 | `.content.write` > `p.w-task`、`ul.check>li[data-step]>i`；范例切换 `.tabbar>button[data-act="tab"][data-tab="1|2"]` + `.content.sample.tabset>.tp.tp1|.tp2` | |
| 检测 | `.content.test` > `.tq>h3>.n` + `p.ans.rv>.a` | 页眉放 `.timer.pill.right` |
| 温故 / 背诵 | `.content.recall` > `ul.bank>li` + `p.rc-p` 里的 `.fill.rv[data-step]>.a` | 填上的字在字库里自动划掉 |
| 板书 | `.content.bb>.board>p.bd-title(small)`、`.bd-cols>div>h3.cg|.cy|.cp+p` | 黑板配色深浅模式都一样 |
| 作业 | `.content.hw>.hw-item>.lbl.red|.lbl.acc+p` | |

小件：`.card`、`.card.acc`、`.lbl.red|.ink|.acc`（小标签）、`.hl` / `.hl.g`（荧光笔）、`.em`（着重号）、`.blank` / `.blank.w`（横线空）、`.kai`（楷体）、`.pq>.pn`（编号段落）、`.sbtn`（页面按钮，可带 `<svg viewBox="0 0 24 24">` 线条图标）。

## 4. 逐条出示与交互

| 写法 | 效果 |
|---|---|
| `data-step="n"` | 第 n 次“下一步”时淡入（同一步可以有多个元素）。按 → / ↓ / PageDown / 空格前进 |
| `.rv` + 里面的 `.a` | 卡片一直在，点一下才显示答案 `.a`；加 `data-step` 则到那一步自动显示 |
| `.mark` / `.mark.ring` / `.mark.dot` + `data-step` | 字一直显示，到这一步才划重点 / 画圈 / 加着重号（变红） |
| `.sx` + `data-step`（插画里的 `<g>`） | 插画部件分步淡入，只淡入不移动 |
| `button[data-act="toggle"][data-k="n"]` | 一键显示 / 收起所有 `data-step="n"` 的元素，全部显示时按钮呈按下状态。用于“注音 / 节奏 / 韵脚”“回望 / 前望”之类的叠加层。按“下一步”会跳过已经显示的步骤 |
| `th[data-act="row"]` | 点行头，这一行的 `.rv` 一起出示 / 收起 |
| `.timer.big[data-sec]` / `.timer.pill[data-sec]` | 点一下开始 / 暂停，编辑模式里可改分钟数 |
| `figure.slot` + 里面的 `.art` | 照片位：没照片时显示插画，编辑模式里可换成本地照片 |
| `button[data-act="自定义名"]` | 调用 art.js 里的 `ACT.自定义名(按钮, 当前页)`，如播放一段合成的铃声 |

### 老师可以改顺序：写好标签，标出联动

编辑模式的“动画顺序”面板列出本页每一步，老师能提前、推后、合并、取消某一步，也能让插入的文本框、图片、视频加入动画（改的就是 `data-step` 编号，保存时写进文件）。做课件时配合两件事：

| 写法 | 作用 |
|---|---|
| `data-label="出示译文"` | 写在带 `data-step` 的元素上，面板里显示这个名字，不用老师猜。**插画部件 `.sx` 必须写**（否则只显示“插画部件”）；一步里有多个元素时写在第一个上即可。字少、一看就懂的文字可以不写 |
| `<section class="slide" data-linked>` | 本页有跟着步骤号变化的效果、但工具包认不出来时写上，比如 `HOOK.update` 里按步骤号查元素、`data-snow-heavy="2"` 这种写死步骤号的属性。面板会提示老师并锁住原有内容 |

- 样式里用 `.slide.is-atN` / `[data-at="N"]` 的页，工具包会自动认成联动页，不用再写 `data-linked`。
- 插画里的 `.sx` 部件每次打开都重新生成，老师调过的顺序存在页面的 `data-step-map` 上；改 `ART` 时如果增删了带 `data-step` 的部件，旧的 `data-step-map` 会对不上而被忽略（回到默认顺序）。
- `data-step-off`（老师取消动画的原有内容）、`data-step-map` 是老师保存出来的，拆回目录（unpack.py）后照样保留，不要删。
- 动效照常设计，不要因为老师可以改顺序就少做分步。

`is-on`、`is-pressed`、`is-at3` 等 `is-*` 类是运行时状态，保存时会被去掉；不要在页面里手写它们，样式可以用它们。

## 5. 配色、字体、单色主题、图片

- **单色模式原则（2026-11-25 起）**：**无需制作双色模式**，工具栏已移除深浅色切换按钮。默认优先制作**浅色模式**（`deck.json` 省略 `theme` 或写 `"theme": "light"`）；**只有课文内容与浅色模式的美术风格极度不契合时**才制作**深色模式**（`deck.json` 写 `"theme": "dark"`）。
- 工具包 `kit/base.css` 仍内置浅色（`:root`）与深色（`:root[data-theme="dark"]`）两套公共变量，供两种单色课件的工具栏、编辑条与通用组件自动适配：
  - 文字 `--ink`、`--ink-2`、`--ink-3`；底色 `--paper`、`--paper-2`、`--paper-3`、`--card`、`--card-a`（半透明卡片）、`--rule`（细线）
  - 课时配色 `--acc`、`--acc-ink`（文字用）、`--acc-wash`（浅底）、`--acc-line`（边框），随 `data-lesson` 变
  - 印章红 `--seal`、`--seal-fg`、`--seal-wash`、`--seal-line`：**做底色和边框**
  - 彩色文字 `--tc-red`、`--tc-orange`、`--tc-yellow`、`--tc-green`、`--tc-blue`、`--tc-purple`：**做文字颜色**（浅色课件与深色课件下均已调好清晰对比度）
  - 荧光 `--hl`、`--hl-g`；对错 `--ok`、`--no`；黑板 `--board`、`--chalk`、`--chalk-y|g|p|b`
- 本课自己的颜色：只需按本课选定的单色主题来写（浅色课件直接写 `:root{}`；制作深色课件时写 `:root[data-theme="dark"]{}`），不再需要为同一份课件写两套配色。
- 字体变量：`--f-kai`（楷体：诗文、标题）、`--f-sans`（微软雅黑：说明文字）、`--f-num`（数字）。本课可以加，如 `--f-xing:"STXingkai","华文行楷",…`（封面大字）。
- **字号 ≥ 40px**（舞台尺寸），包括按钮、标签、注释、插画里的字（按实际显示大小算：viewBox 缩放后也要 ≥ 40px）。不写内联 `style="font-size"`。
- 图片不能引用外部文件：转成 base64，放进 `style.css` 的变量 `--img-x:url(data:image/jpeg;base64,…)`，再 `background:var(--img-x) center/cover`。控制大小（压到几十 KB 一张），整个课件最好不超过 1～2 MB，微信传得快。

## 6. 本课脚本 art.js（DEFS / ART / ACT / HOOK）

build.py 把 art.js 包在一个独立的函数里：**里面的变量、函数名都是本课私有的，不会和工具包冲突**；工具包只拿走下面四个名字（都可选）：

```js
// 渐变、滤镜、<symbol> 部件：整课共用，放在文档最前面的一个隐藏 <svg> 里
var DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
  +'<linearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1">…</linearGradient>'
  +'</defs></svg>';

// 页面上写 <div class="art" data-art="dawn"></div>，打开课件时调用 ART.dawn(这个div)，插入返回的 SVG
function svg(vb,inner,par){return '<svg data-gen viewBox="'+vb+'" preserveAspectRatio="'+(par||'xMidYMid meet')+'" aria-hidden="true" focusable="false">'+inner+'</svg>'}
var ART={
  dawn:function(el){return svg('0 0 1040 636','<rect width="1040" height="636" fill="url(#skyDawn)"/>'
    +'<g class="sx g-moon" data-step="3">…</g>')}   // 分步出现的部件：.sx + data-step
};

// <button class="sbtn" data-act="bell">听铃铎</button> → ACT.bell(按钮, 当前页)
var ACT={bell:function(btn,slide){ /* 用 AudioContext 合成声音，不需要音频文件 */ }};

// 页面生命周期：init 打开课件 / 复制页面时，enter 翻到这页，leave 离开这页，update 步骤变化（含 toggle）
var HOOK={
  init:function(sl){…}, enter:function(sl){…}, leave:function(sl){…}, update:function(sl){…}
};
```

- `ART` 返回的 `<svg>` 必须带 `data-gen`：保存时自动去掉、打开时重新画，文件里只存这份代码。运行时临时加的节点（比如飘雪 canvas）也要带 `data-gen`。
- 动画在截图模式（`?reveal`）和“减少动画”系统设置下要停：`document.documentElement.classList.contains('reveal-all')` 或 `matchMedia('(prefers-reduced-motion: reduce)')` 为真时只画静止的一帧。
- 课件里有投票、计分这类会累积的计数时，写 `HOOK.resetCounts`：清掉 localStorage 里的计数和内存里的分数，再把所有页的数字刷新成 0。写了它，编辑条上就会出现“计数归零”按钮（点了先确认）；没写就不显示。
- 持续运行的动画（requestAnimationFrame）在 `HOOK.enter` 开始、`HOOK.leave` 停止，别让看不见的页一直耗电。
- 生成随机图形用带种子的随机数（如 examples/shangshan 的 `rnd(seed)`），每次打开都一样。
- 插画复杂时，先写 Python 脚本生成 art.js，比手写长字符串可靠；改做旧课件时，也可以用脚本把原文件里的插画代码取出来，再按上面的写法改。

## 7. 坑点（都踩过）

1. **渐变、滤镜、`<symbol>` 一律放 DEFS。** Chrome 不渲染定义在 `display:none` 子树里的渐变；而不在当前页的 slide 都是 `display:none`，页面管理的缩略图里插画会变成黑块或空白。
2. **不要用 transform 定位带 `data-step` 的元素。** 工具包用 `transform` 做淡入动画，出示后设为 `transform:none`，你写的 `translate(-50%)` 居中会被冲掉。改用 `left/right` 留白、flex/grid 居中，或在外面再包一层。
3. **`.sx` 只淡入。** 想让插画部件移动、缩放（云飘进来、雪堆长高），把动作写在 `.sx` 里面的元素上：`.sc2 .sx.is-on .cloud{transform:none}`。
4. **选择器优先级。** 工具包的 `.slide [data-step]:not(.rv)` 是 (0,3,0)；本课样式在后面加载，同优先级就会胜出，覆盖时至少写到同样的优先级。
5. **别拿工具包的类名做别的事。** `.word`、`.tile`、`.timer`、`.rv`、`.fill`、`.mark`、`.slot`、`.card`、`.tag` 等都带样式或点击行为，本课新组件起新名字（如 `.wcard`、`.tt-row`）。工具栏界面的类名同样不能用，**尤其别拿来当 `section.slide` 上的页面类名**：`.sw`（画笔色块，`width:38px`）、`.szb`、`.tl`、`.fly`、`.row`、`.eb`、`.esw`、`.fbtn`、`.pg-*`、`.pk-*`、`.mb-*`——峨眉山月歌课件曾把一页命名为 `.sw`，整页被压成 38px 宽。起名前在 `kit/base.css` 里搜一下。
   标题等容器用了 `display:flex` 时，里面的文字和 `<ruby>` 会各自变成 flex 子项，`gap` 会插进字与字之间——把文字整体包一层 `<span>`。
6. **红字用 `--tc-red`，不要用 `--seal`。** 尤其在深色课件里 `--seal` 偏暗红，写在深底上看不清。
7. **古诗排版。** 诗句用楷体、大字、`white-space:nowrap` 防止一句折行；注音用 `<ruby>…<rt data-step="1">…</rt></ruby>`；画圈 `.mark.ring` 在大行距里会被拉成长椭圆，工具包已给它 `line-height:1.2`。
8. **换行难看靠截图发现。** 行尾剩一个字、标点落到下一行，用 `<br>`、改字或调宽度解决（文言语录可按句 `<br>` 分行，续行用 `padding-left:4em;text-indent:-4em` 悬挂缩进，对齐引号后的第一个字）；check.mjs 只能查出界，查不出难看。
9. **页面里不写 `<script>` / `<style>`**（build.py 会拒绝），交互用 `data-act` + `ACT`。
10. 在 Windows 上用 bash heredoc 写含 `\\` 的脚本会被吞掉反斜杠——用 Write 工具写文件。
11. **拼音别用楷体。** 楷体里的拼音字母间距不齐（显示成“l ú n”）；楷体段落、答案里的拼音单独包一层，字体用 `var(--f-py)`。
12. **人物画像：裁图比例和照片框一致，头顶留足空白。** `background-size:cover` 配上偏下的 `background-position`、或入场时 `scale(1.1)` 的放大动画，都会再从上沿裁掉一截——峨眉山月歌课件第 2 页的梁楷《李白行吟图》因此只露出半个头。按框的宽高比算好裁切框，头顶至少留 5% 余量（有放大动画再多留），截图里确认头、脸完整。也别头顶空白留太多：原图上方的大片空白要先裁掉，否则整幅画像显得“偏下”（诫子书第 2 页被老师指出过）。
13. **拼音：正体、≥ 40px、半粗、深色，不用斜体**（斜体细字在投影上看不清）。**原文写在横线上时**，每行用固定高度（如 122px）+ `border-bottom` 画线，拼音用绝对定位放在字的上方（`position:absolute;bottom:100%`，左右各留 1em 再居中），不要用 `<ruby>` 撑高行——否则有拼音的行和没拼音的行高度不一样，字就不在线上了。
14. **页面类名和本课组件类名不能重名。** 诫子书第 28 页 `<section class="slide kb-jian">` 与第 5 页八行笺的 `.kb-jian{display:flex}` 同名，那一页被设成 flex 后一直显示，盖在所有页上面。起名前在本课 CSS 里 grep 一遍。
15. **统一改内容区位置写 `.slide>.content{…}`**，不要写 `.slide:not(.full)>.content`：后者优先级是 (0,3,0)，会压住各页自己的 `.某页 .content{top:…}`。
16. **竖排（`writing-mode:vertical-rl`）里 flex 的“行”是竖的**：要排成几列竖字，用 block 子元素（每个子元素自成一列，从右往左），不要用 `display:flex`。列高不够时字会自动折到新的一列，竖排大字要算好 `height`。
17. **slides.html 里手写的节点不能带 `data-gen`。** 保存时会删掉所有 `[data-gen]`，只有 `ART` 生成的内容会在打开时重画；写死的容器（投票数字、游戏框、画布）带了它，老师保存再打开页面就坏了（出师表踩过）。内容由脚本生成的容器写成 `class="art"`（不会变成可编辑），里面再塞一层 `<div data-gen>`。交互测试要包含“`__t.doc()` 写成文件 → 重新打开 → 关键节点还在”。
18. **舞台上的点击默认是“下一步”。** 不是 `[data-act]`、`.rv`、`.word`、`.tile`、`.timer`、按钮的点击都会翻步。给自定义元素（原文词、字缝、背诵词）写监听时要 `e.stopPropagation()` 或给它加 `data-act`。**拖动控件**松手时指针若已离开控件，浏览器补发的 click 落到舞台上也会翻页：pointerup 后在 window 捕获阶段挂一个吃掉 click 的监听，260ms 后移除（猫第 40 页）。测试时在偏离原位的地方松手。
19. **`is-atN` 是累积的**：第 3 步时 `is-at1/2/3` 都在。只在某一步才有的状态写 `.is-at1:not(.is-at2)`。
20. **类名要和工具包、本课全部 CSS 求交集，不只是 grep 一下 kit。** 除第 5 条外，`.ans`（带“点击看答案”伪元素）、`.tq`、`.ch`、`.dy`、`.cy`、`.cp` 也是工具包类名；本课后加的类最常撞本课前面页面的类（出师表 `.pz-s`、猫 `.m-cold` 把另一页整页文字设成透明，自检没报）。最好整课用一个专属前缀，交付前逐页查文字祖先的 opacity/visibility。
21. **页眉标题字重写 ≤ 760。** 用 `"wght" 800` 以上时，工具包“特粗”会以为已是特粗而切回 400，功能自测失败。更粗的展示大字不受影响。
22. **字词注音页用标准字体**：汉字用嵌入的标准楷体子集（simkai，fsType=8 允许嵌入），拼音用单层 a、g 的 Andika（OFL，npm `@fontsource/andika`），轻声不标调并在备注说明。这是“全篇一个字族”的唯一例外。
23. **字体子集**：收“页面上所有文字 + art.js 里的字 + CSS `content` + 工具包计时器/计分用到的字 + 全角空格 U+3000 + 半角空格”，不按类名挑。生成后逐字校验实际字体（CDP `CSS.getPlatformFontsForNode`，文字节点临时包 span 再查）。下载来的字体缺符号（圈码、“·”、全角＋、箭头）就改写文字或画成小元素，不要改字体文件。民国铅字（京華老宋体）里的旧字形保持原样。
24. **大量小图形合成一条 path。** 每片叶子一个 `<use>`（简·爱七叶树 2 万多个元素）在雷劈动画时最长一帧 117ms；JS 算好坐标合成一条 path 后 17ms。会整体转动的层加 `will-change:transform`。
25. **代码画动物**：比例写实（别头大身短），四足从地面算起，影子贴接触点，走跑按位移算步频防打滑，闲时有坐下、舔毛、回望等小动作；背景建筑按课文时代地域画（猫＝1920 年代上海里弄，白鸽＝关中老屋）。做过的骨架：猫（姿势库 + IK + 动作段）、白鸽（部件化，头绕颈点转）——源目录没保留，要复用就 unpack 交付文件，从 art.js 里取。

## 8. 自检与截图

```bash
node scripts/check.mjs <课件目录> --shots <截图目录>                 # 体检 + 功能自测 + 本课主题拼图
node scripts/check.mjs <课件目录> --shots <目录> --answers --slides 10-15   # 答案全开，只看某几页
node scripts/check.mjs <课件目录> --shots <目录> --ui                  # 工具栏、抽号、页面管理、编辑条界面截图
```

- 结论里 **字号、出界、学习目标页、功能自测** 必须全过；“字数偏多”是提醒（含拼音、隐藏答案时可以接受，但先想想能不能删字或拆页）。
- 截图拼图 `sheet-light-*.png`（浅色课件）或 `sheet-dark-*.png`（深色课件）每张都要用 Read 打开看：压字、遮挡、换行、文字对比度。
- 本课有自定义交互时，用 `scripts/cdp.mjs` 写个脚本真点一遍（参照 `examples/shangshan/interact.mjs`）：`launch()` 打开无头浏览器，`goto(地址#页码)`，`evaluate(js)`，`send('Input.dispatchMouseEvent', …)` 真实点击，`errors` 收集页面报错。测试版里的 `window.__t` 提供 `show(页序号, 从 0 数)`、`step`、`doc()`（取得“保存”会写出的文件内容）等。
