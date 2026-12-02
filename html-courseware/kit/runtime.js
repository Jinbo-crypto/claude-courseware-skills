/* ================= 课件工具包 runtime v2 =================
   右侧工具栏（鼠标 / 画笔 / 橡皮 / 抽号 / 编辑 / 页面 / 备注 / 全屏 / 翻页）及其全部功能。
   所有课件共用这一份，不要在单个课件里改；需要改功能时改工具包，再重新生成课件。
   课件的 art.js 可以定义这些全局（都可选）：
     DEFS  插画共用的 <svg> 定义字符串
     ART   data-art 名称 → 返回 SVG 字符串的函数
     ACT   data-act 名称 → function(按钮, 当前页)，给本课专用的小按钮（如播放一段声音）
     HOOK  {init, enter, leave, update}：function(页)，页面初始化 / 进入 / 离开 / 步骤变化时调用（如飘雪动画） */
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var DECK_CSS=$('#deck-css').textContent,DECK_JS=$('#deck-js').textContent;
var root=document.documentElement,app=$('#app'),stage=$('#stage'),deck=$('#deck');
var qs;try{qs=new URLSearchParams(location.search)}catch(e){qs={has:function(){return false}}}
var REVEAL=qs.has('reveal');
if(REVEAL)root.classList.add('reveal-all');
var STATIC=REVEAL||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
var store={get:function(k){try{return localStorage.getItem('kj-'+k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem('kj-'+k,String(v))}catch(e){}}};
function esc(v){return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function isOn(el){return el.classList.contains('is-on')}
function setOn(el,on){el.classList.toggle('is-on',on)}
function lessonOf(sl){var l=sl&&sl.getAttribute('data-lesson');return l&&/^[1-9]$/.test(l)?l:'1'}
function unwrap(el){var p=el.parentNode;if(!p)return;while(el.firstChild)p.insertBefore(el.firstChild,el);p.removeChild(el)}
function hook(n,sl){try{if(typeof HOOK==='object'&&HOOK&&typeof HOOK[n]==='function')HOOK[n](sl)}catch(e){if(window.console)console.error(e)}}

/* ---------- 主题（单色模式：由课件文件本身决定，默认浅色） ---------- */
if(root.getAttribute('data-theme')!=='dark')root.setAttribute('data-theme','light');
function curTheme(){return root.getAttribute('data-theme')==='dark'?'dark':'light'}

/* ---------- 图标与配置 ---------- */
var ICON={
  mouse:'<path d="M6 3l12 9-5.5 1.2L15 19l-2.4 1-2.5-5.6L6 18z"/>',
  pen:'<path d="M4 20l4.5-1L19 8.5 15.5 5 5 15.5z"/><path d="M13.5 7l3.5 3.5"/>',
  eraser:'<path d="M9 20h11"/><path d="M4.5 14.5l9-9 6 6-8.5 8.5H8.5z"/><path d="M9 10l6 6"/>',
  pick:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  edit:'<path d="M4 5h10M9 5v13"/><path d="M13.5 20l.8-3.4 5.2-5.2 2.6 2.6-5.2 5.2z"/>',
  pages:'<rect x="3.5" y="4" width="7" height="7" rx="1.5"/><rect x="13.5" y="4" width="7" height="7" rx="1.5"/><rect x="3.5" y="13" width="7" height="7" rx="1.5"/><rect x="13.5" y="13" width="7" height="7" rx="1.5"/>',
  notes:'<path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 15h6"/>',
  full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  prev:'<path d="M15 6l-6 6 6 6"/>',
  next:'<path d="M9 6l6 6-6 6"/>',
  undo:'<path d="M9 7L4 12l5 5"/><path d="M4 12h10a5 5 0 0 1 0 10h-3"/>',
  trash:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  bold:'<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
  image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
  video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
  text:'<rect x="3" y="4" width="18" height="16" rx="2" stroke-dasharray="3 2.4"/><path d="M8 9h8M12 9v7"/>',
  save:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  hide:'<path d="M3 3l18 18"/><path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-2.6 3.3M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6a8.6 8.6 0 0 0 4-1"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  play:'<path d="M7 5l12 7-12 7z"/>',
  anim:'<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5l1.5-1v4"/><path d="M3.6 11.3a1.4 1.4 0 1 1 2 1.6L3.6 15h2.6"/>',
  up:'<path d="M6 15l6-6 6 6"/>',
  down:'<path d="M6 9l6 6 6-6"/>',
  merge:'<path d="M7 4v6a5 5 0 0 0 5 5h6"/><path d="M15 12l3 3-3 3"/>',
  clearf:'<path d="M5 6h11M10.5 6l-3 13"/><path d="M14 14l6 6M20 14l-6 6"/>',
  zero:'<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5"/><ellipse cx="12" cy="12" rx="2.4" ry="3.4"/>'
};
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+'</svg>'}
var PEN_COLORS=[['#e03131','红'],['#f5c518','黄'],['#1c7ed6','蓝'],['#2f9e44','绿'],['#f76707','橙'],['#ae3ec9','紫'],['#212121','黑'],['#ffffff','白']];
var PEN_W=[4,8,14,24],PEN_N=['细','中','粗','特粗'],ER_W=[36,72,130],ER_N=['小','中','大'];
var TEXT_COLORS=[['ink','墨色（浅底黑字、深底白字）'],['red','红'],['orange','橙'],['yellow','黄'],['green','绿'],['blue','蓝'],['purple','紫']];
var SIZES=[20,22,24,28,32,36,40,44,48,54,60,66,72,88,100];

/* ---------- 界面骨架（运行时生成，不会存进文件） ---------- */
if(typeof DEFS==='string'&&DEFS)app.insertAdjacentHTML('afterbegin',DEFS);
var view=document.createElement('div');view.id='view';app.insertBefore(view,stage);view.appendChild(stage);
stage.insertAdjacentHTML('beforeend',
  '<div id="frame" aria-hidden="true"></div>'+
  '<canvas id="ink" aria-hidden="true"></canvas>'+
  '<div class="skip-badge" id="skipBadge" hidden>放映时跳过此页</div>'+
  '<div id="anTags" aria-hidden="true"></div>'+
  '<div id="picker" hidden role="dialog" aria-label="抽学号"><div class="pk-card">'+
    '<div class="pk-hd">抽学号<label class="pk-n" title="点数字可改全班人数，这台电脑会记住">全班<input type="number" id="pkN" min="2" max="99" step="1" value="45" aria-label="全班人数">人，不重复</label><button class="pk-x" type="button" data-pk="close">关闭</button></div>'+
    '<div class="pk-num" id="pkNum"><b>?</b><small>号</small></div>'+
    '<p class="pk-hist" id="pkHist"></p>'+
    '<div class="pk-btns"><button class="pk-go" type="button" data-pk="go">抽一个</button><button class="pk-rs" type="button" data-pk="reset">重新开始</button></div>'+
  '</div></div>');
view.insertAdjacentHTML('beforeend',
  '<div id="editbar" hidden role="toolbar" aria-label="编辑">'+
    '<b>编辑中</b>'+
    '<button class="eb bold" type="button" id="edBold" data-ed="bold" aria-pressed="false" title="加粗（Ctrl+B）">'+ic('bold')+'<span class="tx">加粗</span></button>'+
    '<button class="eb heavy" type="button" id="edHeavy" data-ed="heavy" aria-pressed="false" title="特粗：比加粗更粗，和最粗的大标题一样；再点一次恢复常规粗细">'+ic('bold')+'<span class="tx">特粗</span></button>'+
    '<select id="edSize" title="字号（最小 20 号）"><option value="" id="edSizeCur">字号</option>'+SIZES.map(function(n){return '<option value="'+n+'">'+n+' 号</option>'}).join('')+'</select>'+
    '<select id="edFont" title="字体：只列本课件里用到的字体"><option value="" id="edFontCur">字体</option></select>'+
    '<span class="esep"></span>'+
    '<button class="esw auto" type="button" data-ed="color" data-c="auto" title="恢复原来的颜色"></button>'+
    TEXT_COLORS.map(function(c){return '<button class="esw" type="button" data-ed="color" data-c="'+c[0]+'" style="background:var(--tc-'+c[0]+')" title="'+c[1]+'"></button>'}).join('')+
    '<label class="ecol" title="自选颜色"><input type="color" id="edColor" value="#c62d22">自选</label>'+
    '<button class="eb" type="button" data-ed="clear" title="去掉所选文字的加粗、字号、颜色">'+ic('clearf')+'<span class="tx">清除格式</span></button>'+
    '<span class="esep"></span>'+
    '<button class="eb" type="button" data-ed="img" title="插入本地图片（也可直接拖进来或粘贴）">'+ic('image')+'<span class="tx">图片</span></button>'+
    '<button class="eb" type="button" data-ed="video" title="插入本地视频">'+ic('video')+'<span class="tx">视频</span></button>'+
    '<button class="eb" type="button" data-ed="text" title="插入文本框">'+ic('text')+'<span class="tx">文本框</span></button>'+
    '<button class="eb" type="button" data-ed="anim" aria-pressed="false" title="调整本页内容按“下一步”出现的先后">'+ic('anim')+'<span class="tx">动画顺序</span></button>'+
    (typeof HOOK==='object'&&HOOK&&typeof HOOK.resetCounts==='function'?'<button class="eb" type="button" data-ed="zero" title="把全部投票、计分、点亮的星归零">'+ic('zero')+'<span class="tx">计数归零</span></button>':'')+
    '<span id="edState" role="status"></span>'+
    '<button class="eb primary" type="button" data-ed="save" title="保存（Ctrl+S）">'+ic('save')+'<span class="tx">保存</span></button>'+
    '<button class="eb" type="button" data-ed="exit" title="退出编辑（Esc）">'+ic('close')+'<span class="tx">退出</span></button>'+
  '</div>'+
  '<div id="anim" hidden role="dialog" aria-label="动画顺序">'+
    '<div class="an-hd"><h3>动画顺序</h3><button class="eb" type="button" data-an="close" title="关闭">'+ic('close')+'<span class="tx">关闭</span></button></div>'+
    '<p id="anSub"></p>'+
    '<div id="anWarn" hidden>本页的插画或效果会跟着第几步变化，改动原有内容的顺序可能让画面对不上，所以先锁住了；新插入的文本框、图片、视频可以随意安排。'+
      '<label><input type="checkbox" id="anFree">我知道，仍要调整原有内容</label></div>'+
    '<div id="anList"></div>'+
    '<div class="an-ft"><button class="eb" type="button" data-an="undo" title="撤销上一次顺序调整">'+ic('undo')+'<span>撤销</span></button><button class="eb primary" type="button" data-an="play" title="退出编辑，从头放一遍本页">'+ic('play')+'<span>试播本页</span></button></div>'+
  '</div>'+
  '<div id="notes" hidden><div class="n-hd"><h2 id="nTitle">备注</h2><button class="eb" type="button" id="nClose">关闭</button></div><div id="nBody"></div></div>'+
  '<div id="pages" hidden role="dialog" aria-label="页面管理">'+
    '<div class="pg-hd"><h2>页面管理</h2><span class="pg-hint">单击选中，双击打开；按住卡片拖动可调整顺序</span>'+
      '<button class="eb" type="button" data-pg="up" title="把选中的页往前移一位">'+ic('prev')+'<span class="tx">前移</span></button>'+
      '<button class="eb" type="button" data-pg="down" title="把选中的页往后移一位">'+ic('next')+'<span class="tx">后移</span></button>'+
      '<button class="eb" type="button" data-pg="copy" title="复制选中的页，放在它后面">'+ic('copy')+'<span class="tx">复制</span></button>'+
      '<button class="eb" type="button" data-pg="skip" title="放映时跳过这一页（不删除）">'+ic('hide')+'<span class="tx" id="pgSkipTx">隐藏</span></button>'+
      '<button class="eb" type="button" data-pg="del" title="删除选中的页（Delete）">'+ic('trash')+'<span class="tx">删除</span></button>'+
      '<button class="eb" type="button" data-pg="undo" title="恢复刚删除的页">'+ic('undo')+'<span class="tx">撤销删除</span></button>'+
      '<span class="esep"></span>'+
      '<button class="eb" type="button" data-pg="new" title="在选中的页后面新建一页">'+ic('plus')+'<span class="tx">新建空白页</span></button>'+
      '<button class="eb" type="button" data-pg="go" title="打开选中的页">'+ic('play')+'<span class="tx">打开此页</span></button>'+
      '<button class="eb primary" type="button" data-pg="save" title="保存（Ctrl+S）">'+ic('save')+'<span class="tx">保存</span></button>'+
      '<button class="eb" type="button" data-pg="close" title="关闭（Esc）">'+ic('close')+'<span class="tx">关闭</span></button>'+
    '</div><div class="pg-grid" id="pgGrid"></div></div>'+
  '<button id="mini" type="button" hidden></button>'+
  '<div id="toast" hidden></div>');
app.insertAdjacentHTML('beforeend',
  '<nav id="tools" aria-label="工具栏">'+
    '<div class="tgrp">'+
      '<button class="tl" type="button" data-tool="mouse" aria-pressed="true" title="鼠标：点击翻页、点开答案（Esc）">'+ic('mouse')+'<span>鼠标</span></button>'+
      '<button class="tl" type="button" data-tool="pen" aria-pressed="false" title="涂鸦笔：再点一次可选颜色、粗细（P）">'+ic('pen')+'<i class="pdot" id="penDot"></i><span>画笔</span></button>'+
      '<button class="tl" type="button" data-tool="eraser" aria-pressed="false" title="橡皮：再点一次可选大小、清除本页">'+ic('eraser')+'<span>橡皮</span></button>'+
    '</div>'+
    '<div class="tgrp">'+
      '<button class="tl" type="button" id="tPick" title="抽学号 1—45（R）">'+ic('pick')+'<span>抽号</span></button>'+
    '</div>'+
    '<div class="tgrp">'+
      '<button class="tl" type="button" id="tEdit" aria-pressed="false" title="编辑：改文字、加粗、字号、颜色，插入图片视频（E）">'+ic('edit')+'<i class="edot" aria-hidden="true"></i><span>编辑</span></button>'+
      '<button class="tl" type="button" id="tPages" aria-pressed="false" title="页面管理：删除、调整顺序（G）">'+ic('pages')+'<span>页面</span></button>'+
      '<button class="tl" type="button" id="tNotes" aria-pressed="false" title="教师备注（N）">'+ic('notes')+'<span>备注</span></button>'+
      '<button class="tl" type="button" id="tFull" title="全屏（F）">'+ic('full')+'<span>全屏</span></button>'+
    '</div>'+
    '<div class="tgrp">'+
      '<button class="tl" type="button" id="tPrev" title="上一步（←）">'+ic('prev')+'<span>上一步</span></button>'+
      '<span id="tCount">1 / 1</span>'+
      '<button class="tl" type="button" id="tNext" title="下一步（→、空格、翻页笔）">'+ic('next')+'<span>下一步</span></button>'+
    '</div>'+
  '</nav>'+
  '<div class="fly" id="flyPen" hidden role="dialog" aria-label="画笔设置">'+
    '<h4>颜色</h4><div class="row">'+PEN_COLORS.map(function(c){return '<button class="sw" type="button" data-pc="'+c[0]+'" style="background:'+c[0]+'" title="'+c[1]+'" aria-label="'+c[1]+'"></button>'}).join('')+'</div>'+
    '<h4>粗细</h4><div class="row">'+PEN_W.map(function(w,i){return '<button class="szb" type="button" data-ps="'+i+'" title="'+PEN_N[i]+'" aria-label="'+PEN_N[i]+'"><i style="width:26px;height:'+Math.max(2,Math.round(w*.55))+'px"></i></button>'}).join('')+'</div>'+
    '<div class="row"><button class="fbtn" type="button" data-fa="undo">'+ic('undo')+'撤销</button><button class="fbtn" type="button" data-fa="clear">'+ic('trash')+'清除本页</button></div>'+
  '</div>'+
  '<div class="fly" id="flyEr" hidden role="dialog" aria-label="橡皮设置">'+
    '<h4>橡皮大小</h4><div class="row">'+ER_W.map(function(w,i){var d=[14,22,32][i];return '<button class="szb" type="button" data-es="'+i+'" title="'+ER_N[i]+'" aria-label="'+ER_N[i]+'"><i style="width:'+d+'px;height:'+d+'px"></i></button>'}).join('')+'</div>'+
    '<div class="row"><button class="fbtn" type="button" data-fa="undo">'+ic('undo')+'撤销</button><button class="fbtn" type="button" data-fa="clear">'+ic('trash')+'清除本页笔迹</button></div>'+
  '</div>'+
  '<div id="blank" hidden></div>'+
  '<input type="file" id="imgInput" accept="image/*" hidden>'+
  '<input type="file" id="vidInput" accept="video/*" hidden>');

var editbar=$('#editbar'),notes=$('#notes'),pages=$('#pages'),picker=$('#picker'),blank=$('#blank'),tools=$('#tools'),flyPen=$('#flyPen'),flyEr=$('#flyEr'),mini=$('#mini'),edState=$('#edState'),anPanel=$('#anim'),anList=$('#anList');

/* ---------- 插画 ---------- */
function injectArt(r){
  $$('[data-art]',r).forEach(function(el){
    for(var c=el.firstElementChild;c;c=c.nextElementSibling)if(c.hasAttribute('data-gen'))return;
    var f=typeof ART==='object'&&ART?ART[el.getAttribute('data-art')]:null;
    if(f)el.insertAdjacentHTML('afterbegin',f(el));
  });
  (r.classList&&r.classList.contains('slide')?[r]:$$('.slide',r)).forEach(anArtLoad);
}
// 插画每次打开都由 art.js 重新生成，老师调过的插画部件顺序记在页面的 data-step-map 上（按部件先后，一项一个编号或 off）
function anArtLoad(sl){
  var g=$$('[data-gen] [data-step],[data-gen][data-step]',sl);
  g.forEach(function(e){if(!e.hasAttribute('data-step0'))e.setAttribute('data-step0',e.getAttribute('data-step'))});
  var m=(sl.getAttribute('data-step-map')||'').split(',');if(m.length!==g.length)return;
  g.forEach(function(e,i){
    if(m[i]==='off'){e.removeAttribute('data-step');e.setAttribute('data-step-off',e.getAttribute('data-step0'))}
    else if(/^\d+$/.test(m[i]))e.setAttribute('data-step',m[i]);
  });
}
function anArtSave(sl){
  var g=$$('[data-step0]',sl);if(!g.length)return;
  var m=g.map(function(e){return e.getAttribute('data-step')||'off'});
  if(g.some(function(e,i){return m[i]!==e.getAttribute('data-step0')}))sl.setAttribute('data-step-map',m.join(','));else sl.removeAttribute('data-step-map');
}

/* ---------- 舞台缩放（工具栏在右边，舞台只占左边的区域） ---------- */
var S=.5;
function fit(){
  var fs=!!document.fullscreenElement,vw=view.clientWidth,vh=view.clientHeight;
  var top=editbar.hidden?0:editbar.offsetHeight,g=fs?0:(vw<700?6:14);
  // 动画顺序面板打开时舞台让出右边；屏幕太窄就让面板盖在舞台上
  var aw=anPanel.hidden||vw<900?0:anPanel.offsetWidth;
  if(!anPanel.hidden)anPanel.style.top=top+'px';
  S=Math.max(.05,Math.min((vw-aw-2*g)/1920,(vh-top-2*g)/1080));
  stage.style.transform='scale('+S.toFixed(5)+')';
  stage.style.left=Math.round((vw-aw-1920*S)/2)+'px';
  stage.style.top=Math.round(top+(vh-top-1080*S)/2)+'px';
  sizeInk();anTags();
}

/* ---------- 翻页与逐条出示 ---------- */
var slides=[],cur=-1,step=0;
function refresh(){slides=$$('.slide',deck).filter(function(s){return s.parentNode===deck})}
function maxStep(sl){return $$('[data-step]',sl).reduce(function(m,e){return Math.max(m,+e.getAttribute('data-step')||0)},0)}
function els(sl,k){return $$('[data-step="'+k+'"]',sl)}
function effStep(sl){var m=maxStep(sl),k,l;for(k=1;k<=m;k++){l=els(sl,k);if(l.length&&!l.every(isOn))return k-1}return m}
function markAt(sl){
  var e=effStep(sl),m=maxStep(sl),k;
  sl.setAttribute('data-at',e);
  for(k=1;k<=m;k++)sl.classList.toggle('is-at'+k,k<=e);
  var bank=$('.bank',sl);
  if(bank){var used={};$$('.fill.is-on .a',sl).forEach(function(a){used[a.textContent.trim()]=1});$$('li',bank).forEach(function(li){li.classList.toggle('is-used',!!used[li.textContent.trim()])})}
  hook('update',sl);
}
function setStep(s){
  var sl=slides[cur],k;
  s=clamp(s,0,maxStep(sl));
  if(s>step){for(k=step+1;k<=s;k++)els(sl,k).forEach(function(el){setOn(el,true)})}
  else if(s<step){for(k=s+1;k<=step;k++)els(sl,k).forEach(function(el){setOn(el,false)})}
  step=s;markAt(sl);updateUI();
}
function pauseMedia(sl){if(sl)$$('video',sl).forEach(function(v){try{v.pause()}catch(e){}})}
function go(i,s){
  if(!slides.length)return;
  i=clamp(i|0,0,slides.length-1);
  var pv=slides[cur];
  if(pv&&pv!==slides[i]){pv.classList.remove('is-active');pauseMedia(pv);hook('leave',pv)}
  cur=i;var sl=slides[i],m=maxStep(sl),was=sl.classList.contains('is-active');
  step=REVEAL?m:clamp(s||0,0,m);
  $$('[data-step]',sl).forEach(function(el){setOn(el,+el.getAttribute('data-step')<=step)});
  markAt(sl);
  sl.classList.add('is-active');
  if(!was)hook('enter',sl);
  try{history.replaceState(null,'','#'+(i+1))}catch(e){}
  selBox(null);inkSwitch();updateUI();
  if(!anPanel.hidden){anHi=null;anRender()}
}
function skipTo(i,dir){while(!editing&&i>=0&&i<slides.length&&slides[i].hasAttribute('data-skip'))i+=dir;return i>=0&&i<slides.length?i:-1}
function next(){
  if(editing){if(cur<slides.length-1)go(cur+1,0);return}
  var sl=slides[cur],s=step,m=maxStep(sl);
  while(s<m&&els(sl,s+1).every(isOn))s++;
  if(s<m){step=s;setStep(s+1)}
  else{var j=skipTo(cur+1,1);if(j>-1)go(j,0)}
}
function prev(){
  if(editing){if(cur>0)go(cur-1,0);return}
  if(step>0)setStep(step-1);else{var j=skipTo(cur-1,-1);if(j>-1)go(j,maxStep(slides[j]))}
}
function goLesson(L){
  var list=slides.filter(function(s){return lessonOf(s)===L});if(!list.length)return;
  var t=list[0];if(t===slides[cur]&&list[1])t=list[1];
  go(slides.indexOf(t),0);
}
function updateUI(){
  var sl=slides[cur];if(!sl)return;
  $('#tCount').textContent=(cur+1)+' / '+slides.length;
  stage.classList.toggle('is-full',sl.classList.contains('full'));
  $$('[data-act="py-all"]',sl).forEach(function(b){var ws=$$('.word',sl);b.classList.toggle('is-pressed',ws.length>0&&ws.every(isOn))});
  $$('[data-act="toggle"]',sl).forEach(function(b){var l=els(sl,b.getAttribute('data-k'));b.classList.toggle('is-pressed',l.length>0&&l.every(isOn))});
  if(!notes.hidden)fillNotes();
  updateMini();paintSkip();
}
function paintSkip(){var s=slides[cur]&&slides[cur].hasAttribute('data-skip');$('#skipBadge').hidden=!(editing&&s)}

/* ---------- 计时器 ---------- */
var TM=[],activeT=null,tick=0,actx=null;
function pad(n){return (n<10?'0':'')+n}
function fmt(s){s=Math.max(0,Math.ceil(s));return pad(Math.floor(s/60))+':'+pad(s%60)}
function initTimer(el){
  if(el._t)return;
  var total=+el.getAttribute('data-sec')||300,pill=el.classList.contains('pill');
  el.insertAdjacentHTML('beforeend',(pill?'<span class="t-ic" data-gen></span><span class="t-num" data-gen></span><span class="t-hint" data-gen></span><button class="t-reset" type="button" data-gen>重置</button>'
    :'<svg class="t-ring" data-gen viewBox="0 0 120 120" aria-hidden="true"><circle class="t-track" cx="60" cy="60" r="52"/><circle class="t-prog" cx="60" cy="60" r="52"/></svg><div class="t-num" data-gen></div><div class="t-hint" data-gen></div><button class="t-reset" type="button" data-gen>重置</button>')+
    '<label class="t-edit" data-gen>时长 <input type="number" min="0.5" max="90" step="0.5" value="'+(Math.round(total/30)/2)+'" aria-label="计时分钟数"> 分钟</label>');
  el.setAttribute('role','timer');el.tabIndex=0;
  var t={el:el,total:total,remain:total,running:false,end:0};el._t=t;TM.push(t);paintT(t);
  var inp=$('.t-edit input',el);
  inp.addEventListener('change',function(){var m=Math.max(.5,Math.min(90,Math.round((+inp.value||1)*2)/2));inp.value=m;t.total=Math.round(m*60);t.remain=t.total;t.running=false;el.setAttribute('data-sec',String(t.total));paintT(t);updateMini();markDirty()});
}
function paintT(t){
  var num=$('.t-num',t.el),hint=$('.t-hint',t.el),pr=$('.t-prog',t.el);
  num.textContent=fmt(t.remain);
  hint.textContent=t.remain<=0?'时间到':(t.running?'点击暂停':(t.remain<t.total?'点击继续':'点击开始'));
  if(pr)pr.style.strokeDashoffset=String(326.73*(1-t.remain/t.total));
  t.el.classList.toggle('is-running',t.running);t.el.classList.toggle('is-warn',t.remain>0&&t.remain<=30);t.el.classList.toggle('is-done',t.remain<=0);
}
function unlockAudio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}}
function chime(){
  try{
    if(!actx)return;var t0=actx.currentTime;
    [880,1108.73,1318.51].forEach(function(f,i){var o=actx.createOscillator(),g=actx.createGain(),t=t0+i*.22;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.4);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+1.5)});
  }catch(e){}
}
function toggleTimer(t){
  if(!t)return;unlockAudio();
  if(t.running){t.remain=Math.max(0,(t.end-Date.now())/1000);t.running=false}
  else{if(t.remain<=0)t.remain=t.total;if(activeT&&activeT!==t&&activeT.running)toggleTimer(activeT);t.end=Date.now()+t.remain*1000;t.running=true;activeT=t}
  paintT(t);ensureTick();updateMini();
}
function resetTimer(t){t.running=false;t.remain=t.total;paintT(t);updateMini()}
function ensureTick(){
  if(tick)return;
  tick=setInterval(function(){
    var any=false;
    TM.forEach(function(t){if(!t.running)return;any=true;t.remain=(t.end-Date.now())/1000;if(t.remain<=0){t.remain=0;t.running=false;chime()}paintT(t)});
    updateMini();if(!any){clearInterval(tick);tick=0}
  },200);
}
function updateMini(){
  var t=activeT;
  if(!t||!document.body.contains(t.el)||(!t.running&&t.remain>0)||t.el.closest('.slide')===slides[cur]){mini.hidden=true;return}
  mini.hidden=false;mini.textContent=(t.remain<=0?'时间到 ':'计时 ')+fmt(t.remain);mini.classList.toggle('done',t.remain<=0);
}
mini.addEventListener('click',function(){if(activeT){var i=slides.indexOf(activeT.el.closest('.slide'));if(i>-1)go(i,0)}});

/* ---------- 页面上的小互动 ---------- */
function setScore(tm,v,quiet){
  tm._s=Math.max(0,v|0);var o=$('.tm-v',tm);if(!o)return;
  o.innerHTML='<b data-gen>'+tm._s+'</b>';
  if(!quiet){o.classList.remove('is-pop');void o.offsetWidth;o.classList.add('is-pop')}
}
function act(a){
  var sl=slides[cur],k=a.getAttribute('data-act');
  if(k==='lesson'){goLesson(a.getAttribute('data-go-lesson')||'1');return}
  if(k==='py-all'){var ws=$$('.word',sl),all=ws.length&&ws.every(isOn);ws.forEach(function(w){setOn(w,!all)});updateUI();return}
  if(k==='tiles-all'){$$('.tile',sl).forEach(function(t){t.classList.add('is-flip')});return}
  if(k==='tiles-reset'){$$('.tile',sl).forEach(function(t){t.classList.remove('is-flip')});$$('.team',sl).forEach(function(t){setScore(t,0,true)});return}
  if(k==='score'){var tm=a.closest('.team');if(tm)setScore(tm,(tm._s||0)+(+a.getAttribute('data-d')||0));return}
  if(k==='tab'){var ts=$('.tabset',sl);if(ts)ts.classList.toggle('is-t2',a.getAttribute('data-tab')==='2');$$('[data-act="tab"]',sl).forEach(function(b){b.classList.toggle('is-sel',b===a)});return}
  if(k==='slot-pick'){pickSlot(a.closest('.slot'));return}
  if(k==='slot-clear'){clearSlot(a.closest('.slot'));return}
  if(k==='mb-del'){var b=a.closest('.mbox');if(b){b.parentNode.removeChild(b);selBox(null);markDirty();anNow()}return}
  // 切换按钮：显示 / 收起第 data-k 步的全部内容（如“注音”“节奏”），不必按顺序
  if(k==='toggle'){var l=els(sl,a.getAttribute('data-k')),on=!(l.length&&l.every(isOn));l.forEach(function(el){setOn(el,on)});markAt(sl);updateUI();return}
  // 整行揭示：点表格的行头，这一行的答案格一起显示 / 收起
  if(k==='row'){var cs=$$('.rv',a.closest('tr')||a.parentNode),all=cs.length&&cs.every(isOn);cs.forEach(function(c){setOn(c,!all)});markAt(sl);updateUI();return}
  if(typeof ACT==='object'&&ACT&&typeof ACT[k]==='function'){try{ACT[k](a,sl)}catch(e){if(window.console)console.error(e)}}
}
function initSlide(sl){
  $$('.timer',sl).forEach(initTimer);
  $$('.team',sl).forEach(function(t){setScore(t,0,true)});
  var tb=$('[data-act="tab"]',sl);if(tb&&!$('[data-act="tab"].is-sel',sl))tb.classList.add('is-sel');
  hook('init',sl);
}
stage.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  if(t.closest('#ink')||t.closest('#picker'))return;
  var a=t.closest('[data-act]');
  if(editing){if(a&&/^(slot-pick|slot-clear|tab|mb-del)$/.test(a.getAttribute('data-act')))act(a);return}
  if(t.closest('.mbox video'))return;
  if(a){act(a);return}
  var tm=t.closest('.timer');
  if(tm){if(t.closest('.t-reset'))resetTimer(tm._t);else if(!t.closest('.t-edit'))toggleTimer(tm._t);return}
  var rv=t.closest('.rv');if(rv){rv.classList.toggle('is-on');markAt(slides[cur]);updateUI();return}
  var w=t.closest('.word');if(w){w.classList.toggle('is-on');updateUI();return}
  var tl=t.closest('.tile');if(tl){tl.classList.toggle('is-flip');return}
  if(t.closest('a,button,input,label,select,textarea,video'))return;
  next();
});

/* ---------- 教师备注 ---------- */
function fillNotes(){
  var sl=slides[cur],a=$('aside.notes',sl);
  $('#nTitle').textContent='备注 · 第 '+(cur+1)+' 页 · '+(sl.getAttribute('data-title')||'');
  $('#nBody').innerHTML=a?a.innerHTML:'<p>本页没有备注。</p>';
}
function toggleNotes(force){
  var show=typeof force==='boolean'?force:notes.hidden;
  notes.hidden=!show;$('#tNotes').setAttribute('aria-pressed',show?'true':'false');
  if(show)fillNotes();
}
$('#nClose').addEventListener('click',function(){toggleNotes(false)});

/* ---------- 抽学号：1—全班人数（默认 45，老师可改，这台电脑记住），一轮内不重复 ---------- */
var pk={drawn:[],rolling:false,n:clamp(parseInt(store.get('pkn'),10)||45,2,99)},pkN=$('#pkN');
pkN.value=pk.n;
function pkPaint(){
  var h=$('#pkHist'),d=pk.drawn;
  if(!d.length){h.textContent='本轮还没有抽过';return}
  h.textContent='已抽 '+d.length+' 个：'+(d.length>12?'…、':'')+d.slice(-12).join('、');
}
function pkOpen(){if(!picker.hidden){pkClose();return}closeFly();picker.hidden=false;pkPaint();var b=$('[data-pk="go"]',picker);if(b)b.focus()}
function pkClose(){picker.hidden=true}
function pkDraw(){
  if(pk.rolling)return;
  var pool=[],n;
  for(n=1;n<=pk.n;n++)if(pk.drawn.indexOf(n)<0)pool.push(n);
  if(!pool.length){pk.drawn=[];for(n=1;n<=pk.n;n++)pool.push(n);toast(pk.n+' 个学号都抽过了，开始新一轮')}
  var pick=pool[Math.floor(Math.random()*pool.length)],box=$('#pkNum'),num=$('b',box),k=0,steps=STATIC?1:18;
  pk.rolling=true;
  var iv=setInterval(function(){
    k++;
    if(k>=steps){clearInterval(iv);num.textContent=pick;pk.rolling=false;pk.drawn.push(pick);pkPaint();box.classList.remove('is-pop');void box.offsetWidth;box.classList.add('is-pop')}
    else num.textContent=1+Math.floor(Math.random()*pk.n);
  },60);
}
pkN.addEventListener('change',function(){
  var v=clamp(Math.round(+pkN.value)||pk.n,2,99);pkN.value=v;if(v===pk.n)return;
  pk.n=v;store.set('pkn',v);pk.drawn=pk.drawn.filter(function(x){return x<=v});pkPaint();toast('已改为全班 '+v+' 人');
});
pkN.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();pkN.blur()}});
picker.addEventListener('click',function(e){
  var b=e.target.closest('[data-pk]');
  if(b){var a=b.getAttribute('data-pk');if(a==='go')pkDraw();else if(a==='reset'){pk.drawn=[];$('#pkNum b').textContent='?';pkPaint()}else if(a==='close')pkClose();b.blur();return}
  if(e.target===picker)pkClose();
});

/* ---------- 涂鸦笔与橡皮（笔迹按页保存，翻回来还在） ---------- */
var ink={tool:'mouse',color:store.get('pc')||'#e03131',size:clamp(+(store.get('ps')||1),0,3),esize:clamp(+(store.get('es')||1),0,2)};
if(!/^#[0-9a-f]{6}$/i.test(ink.color))ink.color='#e03131';
var cv=$('#ink'),ctx=cv.getContext('2d'),base=document.createElement('canvas'),bctx=base.getContext('2d'),K=1;
var live={},erPos=null,raf=0;
function surf(){var sl=slides[cur];if(!sl)return null;if(!sl._ink)sl._ink={strokes:[],hist:[]};return sl._ink}
function sizeInk(){
  var dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,Math.min(3840,Math.round(1920*S*dpr))),h=Math.round(w*1080/1920);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;base.width=w;base.height=h}
  K=w/1920;rebuildBase();render();
}
function drawStroke(c,st){
  var p=st.pts,n=p.length,i,m,pm;if(!n)return;
  c.save();c.lineCap='round';c.lineJoin='round';
  if(st.t==='er'){c.globalCompositeOperation='destination-out';c.strokeStyle='#000';c.fillStyle='#000'}
  else{c.strokeStyle=st.c;c.fillStyle=st.c}
  if(n===1){c.beginPath();c.arc(p[0][0],p[0][1],st.w/2,0,6.2832);c.fill();c.restore();return}
  if(st.pr&&st.t==='pen'){
    pm=p[0];
    for(i=1;i<n;i++){m=i<n-1?[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2]:p[i];c.lineWidth=Math.max(1.2,st.w*(.3+1.15*p[i][2]));c.beginPath();c.moveTo(pm[0],pm[1]);c.quadraticCurveTo(p[i][0],p[i][1],m[0],m[1]);c.stroke();pm=m}
  }else{
    c.lineWidth=st.w;c.beginPath();c.moveTo(p[0][0],p[0][1]);
    for(i=1;i<n-1;i++)c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);
    c.lineTo(p[n-1][0],p[n-1][1]);c.stroke();
  }
  c.restore();
}
function rebuildBase(){
  bctx.setTransform(1,0,0,1,0,0);bctx.clearRect(0,0,base.width,base.height);
  var s=surf();if(!s)return;bctx.setTransform(K,0,0,K,0,0);s.strokes.forEach(function(st){drawStroke(bctx,st)});
}
function render(){
  raf=0;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(base,0,0);
  ctx.setTransform(K,0,0,K,0,0);
  for(var id in live)drawStroke(ctx,live[id]);
  if(erPos&&ink.tool==='eraser'){
    ctx.save();ctx.beginPath();ctx.arc(erPos[0],erPos[1],ER_W[ink.esize]/2,0,6.2832);
    ctx.fillStyle='rgba(255,255,255,.3)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(60,60,60,.8)';ctx.setLineDash([9,7]);ctx.stroke();ctx.restore();
  }
}
function schedule(){if(!raf)raf=requestAnimationFrame(render)}
function inkSwitch(){live={};rebuildBase();render()}
function stagePt(e){var r=stage.getBoundingClientRect(),s=r.width/1920;return [(e.clientX-r.left)/s,(e.clientY-r.top)/s]}
function commit(st){
  var s=surf();if(!s)return;
  if(st.t==='er'&&!s.strokes.some(function(x){return x.t!=='er'}))return;
  s.strokes.push(st);s.hist.push({t:'add',st:st});bctx.setTransform(K,0,0,K,0,0);drawStroke(bctx,st);schedule();
}
cv.addEventListener('pointerdown',function(e){
  if(!(ink.tool==='pen'||ink.tool==='eraser')||editing)return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();closeFly();
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  var p=stagePt(e),pen=e.pointerType==='pen';
  if(ink.tool==='eraser'){erPos=p;live[e.pointerId]={t:'er',w:ER_W[ink.esize],pts:[[p[0],p[1],.5]]}}
  else live[e.pointerId]={t:'pen',c:ink.color,w:PEN_W[ink.size],pr:pen,pts:[[p[0],p[1],pen?(e.pressure||.5):.5]]};
  schedule();
});
cv.addEventListener('pointermove',function(e){
  if(!(ink.tool==='pen'||ink.tool==='eraser'))return;
  var evs=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!evs||!evs.length)evs=[e];
  if(ink.tool==='eraser')erPos=stagePt(e);
  var st=live[e.pointerId];
  if(st)evs.forEach(function(ev){var q=stagePt(ev),l=st.pts[st.pts.length-1];if(Math.abs(q[0]-l[0])+Math.abs(q[1]-l[1])<1.5)return;st.pts.push([q[0],q[1],st.pr?(ev.pressure||.5):.5])});
  schedule();
});
function endPtr(e){var st=live[e.pointerId];if(st){delete live[e.pointerId];commit(st)}schedule()}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('pointerleave',function(){if(erPos){erPos=null;schedule()}});
function inkUndo(){
  var s=surf();if(!s||!s.hist.length){toast('这一页没有可以撤销的笔迹');return}
  var h=s.hist.pop(),i;
  if(h.t==='add'){i=s.strokes.lastIndexOf(h.st);if(i>-1)s.strokes.splice(i,1)}
  else if(h.t==='clear'){s.strokes=h.strokes.slice()}
  rebuildBase();render();
}
function inkClear(){
  var s=surf();if(!s||!s.strokes.length){toast('这一页还没有笔迹');return}
  s.hist.push({t:'clear',strokes:s.strokes.slice()});s.strokes=[];rebuildBase();render();toast('已清除本页笔迹（可撤销）');
}

/* ---------- 右侧工具栏 ---------- */
function setTool(t){
  if(t!=='mouse'&&editing)setEditing(false);
  ink.tool=t;erPos=null;
  root.classList.toggle('pen-on',t==='pen');root.classList.toggle('er-on',t==='eraser');
  if(t==='mouse')closeFly();
  paintTools();render();
}
function paintTools(){
  $$('[data-tool]',tools).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-tool')===ink.tool?'true':'false')});
  $('#penDot').style.background=ink.color;
  $$('[data-pc]',flyPen).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-pc')===ink.color?'true':'false')});
  $$('[data-ps]',flyPen).forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-ps')===ink.size?'true':'false')});
  $$('[data-es]',flyEr).forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-es')===ink.esize?'true':'false')});
}
function closeFly(){flyPen.hidden=true;flyEr.hidden=true}
function openFly(f,btn){
  (f===flyPen?flyEr:flyPen).hidden=true;
  f.hidden=false;
  var ar=app.getBoundingClientRect(),br=btn.getBoundingClientRect(),h=f.offsetHeight;
  f.style.top=clamp(br.top-ar.top-6,8,Math.max(8,ar.height-h-8))+'px';
}
tools.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  var t=b.getAttribute('data-tool');
  if(t){
    if(t==='mouse'){setTool('mouse');b.blur();return}
    var f=t==='pen'?flyPen:flyEr;
    if(ink.tool===t){if(f.hidden)openFly(f,b);else closeFly()}
    else{setTool(t);openFly(f,b)}
    b.blur();return;
  }
  closeFly();
  if(b.id==='tPick')pkOpen();
  else if(b.id==='tEdit')setEditing(!editing);
  else if(b.id==='tPages'){if(pages.hidden)pgOpen();else pgClose()}
  else if(b.id==='tNotes')toggleNotes();
  else if(b.id==='tFull')toggleFull();
  else if(b.id==='tPrev')prev();
  else if(b.id==='tNext')next();
  b.blur();
});
function flyAct(a){if(a==='undo')inkUndo();else if(a==='clear')inkClear()}
flyPen.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-pc')){ink.color=b.getAttribute('data-pc');store.set('pc',ink.color);if(ink.tool!=='pen')setTool('pen')}
  else if(b.hasAttribute('data-ps')){ink.size=+b.getAttribute('data-ps');store.set('ps',ink.size);if(ink.tool!=='pen')setTool('pen')}
  else flyAct(b.getAttribute('data-fa'));
  paintTools();
});
flyEr.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-es')){ink.esize=+b.getAttribute('data-es');store.set('es',ink.esize)}
  else flyAct(b.getAttribute('data-fa'));
  paintTools();
});
view.addEventListener('pointerdown',function(){if(!flyPen.hidden||!flyEr.hidden)closeFly()});

/* ---------- 编辑：改字、加粗、字号、颜色 ---------- */
var editing=false,dirty=false,saving=false,fileHandle=null,savedRange=null,selEl=null;
/* 跳转章节的按钮（data-act="lesson"）里的文字也能改：编辑时点它不跳转，可改字、粗细、字体 */
var EDIT_EX='svg,button:not([data-act="lesson"]),.timer,.art,[data-gen],aside,script,style,img,video,input,textarea,select,output,.slot-ed,.mbox[data-kind="img"],.mbox[data-kind="video"]';
function setHosts(sl,on){
  if(!on){$$('[contenteditable]',sl).forEach(function(el){el.removeAttribute('contenteditable');el.removeAttribute('spellcheck')});return}
  $$('[data-edit-block]',sl).forEach(function(el){el.setAttribute('contenteditable','true');el.setAttribute('spellcheck','false')});
  $$('*',sl).forEach(function(el){
    if(el.closest('[contenteditable="true"]')||el.closest(EDIT_EX))return;
    for(var c=el.firstChild;c;c=c.nextSibling){if(c.nodeType===3&&/\S/.test(c.nodeValue)){el.setAttribute('contenteditable','true');el.setAttribute('spellcheck','false');return}}
  });
}
function slotTools(r,on){
  $$('.slot',r).forEach(function(s){
    var ed=$('.slot-ed',s);
    if(!on){if(ed)ed.parentNode.removeChild(ed);return}
    if(ed)return;
    s.insertAdjacentHTML('beforeend','<div class="slot-ed" data-gen><button type="button" data-act="slot-pick">换图</button><button type="button" class="mute" data-act="slot-clear">恢复</button></div>');
  });
}
function mboxTools(r,on){
  $$('.mbox',r).forEach(function(b){
    $$('.mb-mv,.mb-grip,.mb-rs,.mb-x',b).forEach(function(x){x.parentNode.removeChild(x)});
    if(!on)return;
    var k=b.getAttribute('data-kind');
    b.insertAdjacentHTML('beforeend',(k==='text'?'<span class="mb-grip" data-gen title="按住拖动">拖动</span>':'<span class="mb-mv" data-gen title="按住拖动"></span>')+'<span class="mb-rs" data-gen title="拖动改变大小"></span><button class="mb-x" type="button" data-gen data-act="mb-del" title="删除" aria-label="删除">×</button>');
  });
}
function setState(text,kind){edState.textContent=text;edState.className=kind||''}
/* 编辑条放不下时逐级收紧：先收提示文字（CSS），再把次要按钮的字收成图标，最后折成两行。按钮的 title 仍有说明 */
function fitBar(){
  if(editbar.hidden)return;
  var lv=['eb-c1','eb-c2','eb-wrap'];
  lv.forEach(function(c){editbar.classList.remove(c)});
  for(var i=0;i<lv.length&&editbar.scrollWidth>editbar.clientWidth+1;i++)editbar.classList.add(lv[i]);
}
function markDirty(){dirty=true;app.classList.add('has-edits');setState('有未保存的修改','dirty');if(!anPanel.hidden){clearTimeout(anT);anT=setTimeout(anRender,150)}}
function markSaved(text){dirty=false;app.classList.remove('has-edits');setState(text||'已保存','ok')}
function setEditing(on){
  if(on===editing)return;
  if(on){if(ink.tool!=='mouse')setTool('mouse');closeFly();if(!pages.hidden)pgClose();pkClose()}
  editing=on;root.classList.toggle('editing',on);
  slides.forEach(function(sl){setHosts(sl,on)});
  var nb=$('#nBody');if(on){nb.setAttribute('contenteditable','true');nb.setAttribute('spellcheck','false')}else{nb.removeAttribute('contenteditable');nb.removeAttribute('spellcheck')}
  slotTools(deck,on);mboxTools(deck,on);
  if(on)fillFonts();
  if(!on){if(document.activeElement&&document.activeElement.isContentEditable)document.activeElement.blur();selBox(null);savedRange=null;if(!anPanel.hidden)anShow(false)}
  editbar.hidden=!on;$('#tEdit').setAttribute('aria-pressed',on?'true':'false');
  if(on&&!dirty&&edState.className!=='ok')setState('点文字即可修改；选中文字再点加粗、字号、颜色','');
  if(on)fitBar();
  fit();updateUI();
}
function hostOf(node){
  var el=node&&(node.nodeType===1?node:node.parentNode);
  if(!el||!el.closest)return null;
  var h=el.closest('[contenteditable="true"]');
  return h&&deck.contains(h)?h:null;
}
document.addEventListener('selectionchange',function(){
  if(!editing)return;
  var sel=window.getSelection();if(!sel||!sel.rangeCount)return;
  var r=sel.getRangeAt(0);
  if(hostOf(r.commonAncestorContainer)){savedRange=r.cloneRange();paintFormat()}
});
function restoreSel(){
  if(!savedRange)return null;
  var h=hostOf(savedRange.commonAncestorContainer);
  if(!h||!document.body.contains(h)||!h.closest('.slide.is-active'))return null;
  try{h.focus({preventScroll:true})}catch(e){h.focus()}
  var sel=window.getSelection();sel.removeAllRanges();sel.addRange(savedRange);
  return h;
}
function withSel(fn){
  var h=restoreSel();
  if(!h){toast('请先点一下（或选中）要修改的文字');return}
  var sel=window.getSelection();
  if(sel.isCollapsed){var r=document.createRange();r.selectNodeContents(h);sel.removeAllRanges();sel.addRange(r)}
  fn(h,sel.getRangeAt(0));
  var s2=window.getSelection();if(s2.rangeCount&&hostOf(s2.getRangeAt(0).commonAncestorContainer))savedRange=s2.getRangeAt(0).cloneRange();
  markDirty();paintFormat();
}
function fmtBold(){withSel(function(h,r){
  var before=h.innerHTML;document.execCommand('styleWithCSS',false,true);document.execCommand('bold',false,null);
  /* 可编辑的元素本身就是 <b>（如封面跳转按钮里的标题）时浏览器的加粗命令不起作用，改为直接切换粗细 */
  if(h.innerHTML===before){var w=String(effWeight(rangeEl(r))>=600?400:700);markStyle(h,{'font-weight':w,'font-variation-settings':'"wght" '+w},/^(B|STRONG)$/)}
})}
/* 选区起点所在的元素 */
function rangeEl(r){var st=r.startContainer,el=st.nodeType===1?(st.childNodes[r.startOffset]||st):st.parentNode;if(el.nodeType!==1)el=el.parentNode;return el}
/* 实际字重：可变字体的标题常用 font-variation-settings "wght" 定粗细，font-weight 只有 400 */
function effWeight(el){
  var c=getComputedStyle(el),m=/"wght"\s+([\d.]+)/.exec(c.fontVariationSettings||'');
  return m?+m[1]:(parseInt(c.fontWeight,10)||400);
}
/* 特粗（900）：选中的字已经是特粗就恢复常规（400）。同时写 font-variation-settings，外层用了字重轴也压得住 */
/* 给选中的字套一层 span 并写上 props（CSS 属性名 → 值）；选区里、外层只包着这段字的同名属性一并去掉，免得新旧叠在一起 */
function markStyle(h,props,dropTags){
  var keys=Object.keys(props);
  function setP(el){keys.forEach(function(k){el.style.setProperty(k,props[k])})}
  function dropP(el){var had=false;keys.forEach(function(k){if(el.style.getPropertyValue(k)){el.style.removeProperty(k);had=true}});if(had&&!el.getAttribute('style'))el.removeAttribute('style')}
  document.execCommand('styleWithCSS',false,false);
  document.execCommand('fontName',false,'kj-mark');
  var made=[];
  $$('font[face="kj-mark"]',h).forEach(function(f){
    var sp=document.createElement('span');setP(sp);
    while(f.firstChild)sp.appendChild(f.firstChild);
    f.parentNode.replaceChild(sp,f);made.push(sp);
  });
  $$('span[style]',h).forEach(function(x){if(made.indexOf(x)<0&&/kj-mark/.test(x.style.fontFamily||'')){x.style.removeProperty('font-family');setP(x);made.push(x)}});
  made.forEach(function(sp){
    for(var a=sp.parentNode;a&&a!==h&&h.contains(a);a=a.parentNode){if(a.textContent!==sp.textContent)break;if(a.style)dropP(a)}
    var a2=sp.parentNode;if(dropTags&&a2!==h&&dropTags.test(a2.tagName)&&a2.textContent===sp.textContent)unwrap(a2);
    $$('[style]',sp).forEach(dropP);
    if(dropTags)$$('*',sp).forEach(function(x){if(dropTags.test(x.tagName))unwrap(x)});
  });
  $$('span:not([class]),font',h).forEach(function(x){if(!x.attributes.length)unwrap(x)});
  if(made.length){var r2=document.createRange();r2.setStartBefore(made[0]);r2.setEndAfter(made[made.length-1]);var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r2)}
  document.execCommand('styleWithCSS',false,true);
}
/* 特粗（900）：选中的字已经是特粗就恢复常规（400）。同时写 font-variation-settings，外层用了字重轴也压得住 */
function fmtHeavy(){
  withSel(function(h,r){
    var w=String(effWeight(rangeEl(r))>=800?400:900);
    markStyle(h,{'font-weight':w,'font-variation-settings':'"wght" '+w},/^(B|STRONG)$/);
  });
}
/* 字体：下拉里列出本文件页面上实际用到的字体（按用到的字数多少排），选中的字换成那一套 */
function fontLabel(stack){
  var f=(stack.split(',')[0]||'').replace(/["']/g,'').trim();
  if(/^KJ Serif$/i.test(f))return '宋体（课件内嵌）';
  if(/^KJ Kai$/i.test(f))return '楷体（课件内嵌）';
  var M={'kaiti':'楷体','stkaiti':'华文楷体','kaiti_gb2312':'楷体','楷体':'楷体','simsun':'宋体','nsimsun':'新宋体','stsong':'华文宋体','simhei':'黑体','microsoft yahei':'微软雅黑','fangsong':'仿宋','stfangsong':'华文仿宋','lisu':'隶书','stxingkai':'华文行楷','serif':'衬线字体','sans-serif':'无衬线字体'};
  return M[f.toLowerCase()]||f;
}
function fontList(){
  var cnt={},order=[];
  $$('#deck .slide').forEach(function(sl){$$('*',sl).forEach(function(el){
    if(el.closest('aside,svg,script,style,[data-gen]'))return;
    var n=0;for(var c=el.firstChild;c;c=c.nextSibling)if(c.nodeType===3)n+=c.nodeValue.replace(/\s/g,'').length;
    if(!n)return;var ff=getComputedStyle(el).fontFamily;if(!ff)return;
    if(!(ff in cnt)){cnt[ff]=0;order.push(ff)}cnt[ff]+=n;
  })});
  var seen={};
  return order.sort(function(a,b){return cnt[b]-cnt[a]}).filter(function(ff){var l=fontLabel(ff);if(seen[l])return false;seen[l]=1;return true}).map(function(ff){return [ff,fontLabel(ff)]});
}
function fillFonts(){
  var s=$('#edFont'),cur=$('#edFontCur');
  $$('option',s).forEach(function(o){if(o!==cur)s.removeChild(o)});
  fontList().forEach(function(f){var o=document.createElement('option');o.value=f[0];o.textContent=f[1];s.appendChild(o)});
}
function fmtFont(stack){withSel(function(h){markStyle(h,{'font-family':stack})})}
function fmtColor(key){
  withSel(function(h){
    document.execCommand('styleWithCSS',false,true);
    if(key.charAt(0)==='#'){document.execCommand('foreColor',false,key);return}
    document.execCommand('foreColor',false,'#010203');
    $$('font[color]',h).forEach(function(f){if(/^#?010203$/i.test(f.getAttribute('color'))){f.removeAttribute('color');f.style.color='rgb(1, 2, 3)'}});
    [h].concat($$('[style]',h)).forEach(function(s){
      if(!s.style||s.style.color!=='rgb(1, 2, 3)')return;
      if(key==='auto'){s.style.removeProperty('color');if(!s.getAttribute('style'))s.removeAttribute('style');if(s!==h&&/^(SPAN|FONT)$/.test(s.tagName)&&!s.attributes.length)unwrap(s)}
      else s.style.color='var(--tc-'+key+')';
    });
  });
}
function fmtSize(hao){
  withSel(function(h){
    document.execCommand('styleWithCSS',false,false);
    document.execCommand('fontSize',false,'7');
    var made=[];
    $$('font[size="7"]',h).forEach(function(f){
      var sp=document.createElement('span');sp.style.fontSize=(hao*2)+'px';
      while(f.firstChild)sp.appendChild(f.firstChild);
      f.parentNode.replaceChild(sp,f);made.push(sp);
    });
    $$('span[style]',h).forEach(function(s){if(made.indexOf(s)<0&&/large/.test(s.style.fontSize||'')){s.style.fontSize=(hao*2)+'px';made.push(s)}});
    /* 外层只包着这段字的旧粗细（如先点过“加粗”）一并去掉 */
    made.forEach(function(sp){for(var a=sp.parentNode;a&&a!==h&&h.contains(a);a=a.parentNode){if(a.textContent!==sp.textContent)break;if(a.style&&(a.style.fontWeight||a.style.fontVariationSettings)){a.style.removeProperty('font-weight');a.style.removeProperty('font-variation-settings');if(!a.getAttribute('style'))a.removeAttribute('style')}}});
    made.forEach(function(sp){var a=sp.parentNode;if(a!==h&&/^(B|STRONG)$/.test(a.tagName)&&a.textContent===sp.textContent)unwrap(a)});
    $$('span:not([class]),font',h).forEach(function(x){if(!x.attributes.length)unwrap(x)});
    made.forEach(function(sp){$$('[style]',sp).forEach(function(x){if(x.style.fontSize){x.style.removeProperty('font-size');if(!x.getAttribute('style'))x.removeAttribute('style');if(/^(SPAN|FONT)$/.test(x.tagName)&&!x.attributes.length)unwrap(x)}})});
    if(made.length){var r=document.createRange();r.setStartBefore(made[0]);r.setEndAfter(made[made.length-1]);var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r)}
    document.execCommand('styleWithCSS',false,true);
  });
}
function fmtClear(){
  withSel(function(h,r){
    // 先记下所有被选中的格式层再拆：边拆边判断时选区会塌缩，里层的字号、颜色会漏掉
    $$('span[style],font',h).filter(function(el){return r.intersectsNode(el)}).forEach(function(el){
      if(el.tagName==='FONT'||!el.className)unwrap(el);else el.removeAttribute('style');
    });
    h.normalize();
  });
}
function paintFormat(){
  if(!editing)return;
  var sel=window.getSelection();if(!sel||!sel.rangeCount)return;
  /* 按选区起点取元素：套格式后选区落在外层元素的边界上，focusNode 是外层段落，字体、字号会显示成外层的 */
  var el=rangeEl(sel.getRangeAt(0));if(!el||!deck.contains(el))return;
  var px=parseFloat(getComputedStyle(el).fontSize)||0,hao=Math.round(px/2),sz=$('#edSize'),has=false;
  $$('option',sz).forEach(function(o){if(o.value&&+o.value===hao)has=true});
  $('#edSizeCur').textContent=(hao&&!has)?hao+' 号':'字号';
  sz.value=has?String(hao):'';
  var b=false;try{b=document.queryCommandState('bold')}catch(e){}
  $('#edBold').setAttribute('aria-pressed',b?'true':'false');
  var fs=$('#edFont'),ff=getComputedStyle(el).fontFamily,hasF=false;
  $$('option',fs).forEach(function(o){if(o.value&&o.value===ff)hasF=true});
  $('#edFontCur').textContent=hasF?'字体':fontLabel(ff);fs.value=hasF?ff:'';
  $('#edHeavy').setAttribute('aria-pressed',effWeight(rangeEl(sel.getRangeAt(0)))>=800?'true':'false');
}
function keepFocus(e){if(e.target.closest&&e.target.closest('button'))e.preventDefault()}
editbar.addEventListener('mousedown',keepFocus);
editbar.addEventListener('pointerdown',keepFocus);
editbar.addEventListener('click',function(e){
  var b=e.target.closest('[data-ed]');if(!b)return;
  var a=b.getAttribute('data-ed');
  if(a==='bold')fmtBold();
  else if(a==='heavy')fmtHeavy();
  else if(a==='color')fmtColor(b.getAttribute('data-c'));
  else if(a==='clear')fmtClear();
  else if(a==='img'){slotTarget=null;$('#imgInput').value='';$('#imgInput').click()}
  else if(a==='video'){$('#vidInput').value='';$('#vidInput').click()}
  else if(a==='text')insertText();
  else if(a==='anim')anShow();
  else if(a==='zero'){if(window.confirm('把整份课件的投票、计分、点亮的星全部归零？\n归零后不能恢复。')){hook('resetCounts');toast('全部计数已归零')}}
  else if(a==='save')saveDeck();
  else if(a==='exit')setEditing(false);
});
$('#edSize').addEventListener('change',function(){var v=+this.value;if(v)fmtSize(v);this.blur()});
$('#edFont').addEventListener('change',function(){var v=this.value;if(v)fmtFont(v);this.blur()});
$('#edColor').addEventListener('change',function(){fmtColor(this.value)});
document.addEventListener('input',function(e){
  if(!editing)return;var t=e.target;if(!t||!t.closest)return;
  if(deck.contains(t)){
    var ttl=t.closest('.ttl');
    if(ttl){var sl=ttl.closest('.slide'),tx=ttl.textContent.replace(/\s+/g,' ').trim();if(sl&&tx)sl.setAttribute('data-title',tx)}
    if(!t.closest('.t-edit'))markDirty();return;
  }
  if(t.closest('#nBody')){
    var a=$('aside.notes',slides[cur]);
    if(!a){a=document.createElement('aside');a.className='notes';slides[cur].appendChild(a)}
    a.innerHTML=$('#nBody').innerHTML;markDirty();
  }
});
document.addEventListener('paste',function(e){
  if(!editing)return;
  var cd=e.clipboardData;if(!cd)return;
  var items=cd.items||[],i,f;
  for(i=0;i<items.length;i++){if(items[i].kind==='file'&&/^image\//.test(items[i].type)){f=items[i].getAsFile();if(f){e.preventDefault();readImage(f);return}}}
  var t=e.target;
  if(t&&t.closest&&t.closest('[contenteditable="true"]')){e.preventDefault();document.execCommand('insertText',false,cd.getData('text/plain')||'')}
});

/* ---------- 编辑：插入图片、视频、文本框 ---------- */
var slotTarget=null;
function selBox(b){
  if(selEl&&selEl!==b)selEl.classList.remove('is-sel');selEl=b||null;if(selEl)selEl.classList.add('is-sel');
  if(!anPanel.hidden)$$('.an-it',anList).forEach(function(li){li.classList.toggle('is-sel',!!selEl&&anItems[+li.getAttribute('data-i')]===selEl)});
}
function addBox(kind,inner,w,h){
  var sl=slides[cur];if(!sl)return null;
  var b=document.createElement('div');b.className='mbox';b.setAttribute('data-kind',kind);
  if(w>1100){h=h*1100/w;w=1100}if(h>640){w=w*640/h;h=640}
  w=Math.round(w);h=Math.round(h);
  var off=($$('.mbox',sl).length%5)*40;
  b.style.left=Math.round((1920-w)/2+off)+'px';b.style.top=Math.round(Math.max(130,(1080-h)/2+off))+'px';b.style.width=w+'px';
  if(kind!=='text')b.style.height=h+'px';
  if(typeof inner==='string')b.innerHTML=inner;else b.appendChild(inner);
  sl.appendChild(b);
  if(editing){mboxTools(sl,true);setHosts(sl,true)}
  selBox(b);markDirty();anNow();
  return b;
}
function placeAt(b,at){var w=b.offsetWidth,h=b.offsetHeight;b.style.left=Math.round(clamp(at[0]-w/2,0,Math.max(0,1920-w)))+'px';b.style.top=Math.round(clamp(at[1]-h/2,0,Math.max(0,1080-h)))+'px'}
function shrink(src,type,cb){
  var im=new Image();
  im.onload=function(){
    var w=im.naturalWidth||800,h=im.naturalHeight||600,k=Math.min(1,1920/Math.max(w,h));
    if(k>=1&&src.length<1500000){cb(src,w,h);return}
    var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
    var g=c.getContext('2d'),keep=/png|gif|webp|svg/.test(type||''),out;
    if(!keep){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}
    g.drawImage(im,0,0,c.width,c.height);
    out=keep?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.86);
    if(keep&&out.length>2500000){g.globalCompositeOperation='destination-over';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);out=c.toDataURL('image/jpeg',.86)}
    cb(out,c.width,c.height);
  };
  im.onerror=function(){toast('这张图片读不出来，请换一张')};
  im.src=src;
}
function readImage(f,at){
  if(!/^image\//.test(f.type||'')){toast('请选择图片文件');return}
  var rd=new FileReader();
  rd.onload=function(){shrink(rd.result,f.type,function(url,w,h){
    var im=document.createElement('img');im.alt='';im.src=url;
    var b=addBox('img',im,w,h);if(b&&at)placeAt(b,at);
    toast('图片已插入：按住拖动，拖右下角圆点可缩放；保存后会存进课件');
  })};
  rd.onerror=function(){toast('这张图片读不出来，请换一张')};
  rd.readAsDataURL(f);
}
function readVideo(f,at){
  if(!/^video\//.test(f.type||'')){toast('请选择视频文件');return}
  var mb=f.size/1048576;
  if(!/mp4|webm|ogg/i.test(f.type)&&!window.confirm('这个视频格式（'+(f.type||'未知')+'）浏览器可能放不了，最好先转成 MP4。仍然插入吗？'))return;
  if(mb>150&&!window.confirm('这个视频有 '+mb.toFixed(0)+' MB，放进课件后文件会很大，打开、保存、微信传送都会变慢。\n建议先压缩到 100 MB 以内。仍然插入吗？'))return;
  toast('正在读取视频……');
  var rd=new FileReader();
  rd.onload=function(){
    var v=document.createElement('video');v.setAttribute('controls','');v.setAttribute('playsinline','');v.setAttribute('preload','metadata');v.src=rd.result;
    var b=addBox('video',v,960,540);if(b&&at)placeAt(b,at);
    v.addEventListener('loadedmetadata',function(){var w=v.videoWidth,h=v.videoHeight;if(w&&h&&b){var bw=parseFloat(b.style.width)||960;b.style.height=Math.round(bw*h/w)+'px'}});
    toast('视频已插入：保存后会一起存进课件文件');
  };
  rd.onerror=function(){toast('视频读取失败，请换一个文件')};
  rd.readAsDataURL(f);
}
function insertText(){
  var b=addBox('text','<div class="mtext">在此输入文字</div>',800,100);
  if(!b||!editing)return;
  var t=$('.mtext',b);if(!t)return;
  t.focus();var r=document.createRange();r.selectNodeContents(t);var s=window.getSelection();s.removeAllRanges();s.addRange(r);
}
$('#imgInput').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  if(slotTarget){var s=slotTarget;slotTarget=null;readSlot(f,s)}else readImage(f);
});
$('#vidInput').addEventListener('change',function(){var f=this.files&&this.files[0];if(f)readVideo(f)});
function pickSlot(slot){if(!slot)return;slotTarget=slot;var i=$('#imgInput');i.value='';i.click()}
function readSlot(f,slot){
  var rd=new FileReader();
  rd.onload=function(){shrink(rd.result,f.type,function(url){
    var img=$('.slot-img',slot);
    if(!img){img=document.createElement('img');img.className='slot-img';img.alt='';slot.insertBefore(img,slot.firstChild)}
    img.src=url;slot.classList.add('has-img');markDirty();toast('照片已换好，记得保存');
  })};
  rd.readAsDataURL(f);
}
function clearSlot(slot){if(!slot)return;var img=$('.slot-img',slot);if(img)img.parentNode.removeChild(img);slot.classList.remove('has-img');markDirty()}
deck.addEventListener('pointerdown',function(e){
  if(!editing)return;
  var t=e.target,b=t.closest&&t.closest('.mbox');
  if(!b){selBox(null);return}
  selBox(b);
  if(t.closest('.mb-x'))return;
  var mode=t.closest('.mb-rs')?'rs':(t.closest('.mb-mv,.mb-grip')?'mv':'');
  if(!mode)return;
  e.preventDefault();
  var sx=e.clientX,sy=e.clientY,x0=parseFloat(b.style.left)||0,y0=parseFloat(b.style.top)||0,w0=b.offsetWidth,h0=b.offsetHeight,ar=h0/Math.max(1,w0),kind=b.getAttribute('data-kind'),moved=false;
  var mv=function(ev){
    var dx=(ev.clientX-sx)/S,dy=(ev.clientY-sy)/S;moved=true;
    if(mode==='mv'){b.style.left=Math.round(clamp(x0+dx,100-w0,1820))+'px';b.style.top=Math.round(clamp(y0+dy,kind==='text'?80:0,1000))+'px'}
    else{var w=Math.max(160,Math.round(w0+dx));b.style.width=w+'px';if(kind!=='text')b.style.height=Math.round(w*ar)+'px'}
  };
  var up=function(){window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(moved)markDirty()};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
});
stage.addEventListener('dragover',function(e){
  if(!editing||!e.dataTransfer)return;
  if(Array.prototype.indexOf.call(e.dataTransfer.types||[],'Files')>-1){e.preventDefault();e.dataTransfer.dropEffect='copy'}
});
stage.addEventListener('drop',function(e){
  if(!editing)return;
  var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(!f){if(e.target.closest&&e.target.closest('[contenteditable="true"]'))e.preventDefault();return}
  e.preventDefault();var at=stagePt(e);
  if(/^image\//.test(f.type))readImage(f,at);else if(/^video\//.test(f.type))readVideo(f,at);else toast('只能放图片或视频');
});

/* ---------- 编辑：动画顺序（本页内容按“下一步”出现的先后，改的就是 data-step 编号） ----------
   原有内容取消动画后记成 data-step-off，面板里还能找回来；插入的 .mbox 直接去掉 data-step。
   “联动页”：插画或效果跟着步骤号变化（页面写了 data-linked，或样式里用了 is-atN / data-at），
   默认只许安排插入的内容、不重新编号，老师勾选“仍要调整”后才放开。 */
var anItems=[],anHi=null,anT=0,anOpenG={},anCssSel=null;
function anEls(sl){return $$('[data-step],[data-step-off],.mbox',sl).filter(function(e){return !e.closest('aside')})}
function anSteps(sl){
  var m={},r=[];
  $$('[data-step]',sl).forEach(function(e){var k=+e.getAttribute('data-step')||0;if(k>0&&!m[k]){m[k]=1;r.push(k)}});
  return r.sort(function(a,b){return a-b});
}
function anFixed(el){return el.classList.contains('rv')||el.classList.contains('mark')}
function anKind(el){
  if(el.classList.contains('mbox'))return {text:'文',img:'图',video:'视'}[el.getAttribute('data-kind')]||'框';
  if(el.classList.contains('rv'))return '答';
  if(el.classList.contains('mark'))return '重';
  if(el.tagName==='RT')return '音';
  if(el.closest('svg'))return '画';
  return '字';
}
function anLabel(el){
  var l=el.getAttribute('data-label');if(l)return l;
  var k=el.getAttribute('data-kind');
  if(k==='img')return '插入的图片';
  if(k==='video')return '插入的视频';
  var src=k==='text'?$('.mtext',el):(el.classList.contains('rv')?($('.a',el)||el):el);
  var t=el.closest('svg')?'':((src&&src.textContent)||'').replace(/\s+/g,' ').trim();
  if(k==='text')return '文本框：'+(t||'（空）');
  if(!t)return el.closest('svg')?'插画部件':'图形';
  return (el.classList.contains('rv')?'答案：':el.classList.contains('mark')?'划重点：':el.tagName==='RT'?'注音：':'')+t;
}
function anCssLinked(sl){
  if(!anCssSel){
    anCssSel=[];var AT=/is-at\d|\[data-at/;
    var walk=function(rules){Array.prototype.forEach.call(rules||[],function(r){
      if(!r.selectorText){if(r.cssRules)walk(r.cssRules);return}
      if(AT.test(r.selectorText))r.selectorText.split(',').forEach(function(p){if(AT.test(p))anCssSel.push(p.replace(/\.is-[\w-]+/g,'').replace(/\[data-at[^\]]*\]/g,'').trim()||'.slide')});
    })};
    Array.prototype.forEach.call(document.styleSheets,function(ss){try{walk(ss.cssRules)}catch(e){}});
  }
  return anCssSel.some(function(s){try{return $$(s).some(function(e){return e===sl||sl.contains(e)})}catch(e){return false}});
}
function anNow(){if(!anPanel.hidden){clearTimeout(anT);anRender()}}
function anLinked(sl){return sl.hasAttribute('data-linked')||anCssLinked(sl)}
function anLocked(sl){return anLinked(sl)&&!sl._anFree}
function anSnap(sl){
  return {e:anEls(sl).map(function(e){return [e,e.getAttribute('data-step'),e.getAttribute('data-step-off')]}),
    b:$$('[data-act="toggle"]',sl).map(function(b){return [b,b.getAttribute('data-k')]})};
}
function anAttr(el,n,v){if(v===null)el.removeAttribute(n);else el.setAttribute(n,v)}
function anReset(sl){step=0;$$('[data-step]',sl).forEach(function(e){setOn(e,false)});markAt(sl);updateUI()}
function anOp(fn){
  var sl=slides[cur];if(!sl)return;
  var lock=anLocked(sl);
  (sl._anHist=sl._anHist||[]).push(anSnap(sl));
  // 切换按钮（注音、节奏……）跟着它原来那一组走
  var tg=$$('[data-act="toggle"]',sl).map(function(b){return [b,els(sl,b.getAttribute('data-k'))[0]]});
  fn(sl);
  if(!lock){var map={};anSteps(sl).forEach(function(k,i){map[k]=i+1});$$('[data-step]',sl).forEach(function(e){e.setAttribute('data-step',String(map[+e.getAttribute('data-step')]||1))})}
  tg.forEach(function(p){if(p[1]&&p[1].hasAttribute('data-step'))p[0].setAttribute('data-k',p[1].getAttribute('data-step'))});
  anArtSave(sl);anReset(sl);markDirty();clearTimeout(anT);anRender();
}
function anSet(el,v){
  anOp(function(sl){
    if(v==='off'){var o=el.getAttribute('data-step');el.removeAttribute('data-step');if(!el.classList.contains('mbox')&&o)el.setAttribute('data-step-off',o)}
    else{el.setAttribute('data-step',v==='new'?String(maxStep(sl)+1):String(+v));el.removeAttribute('data-step-off')}
  });
}
function anGroup(a,k){
  anOp(function(sl){
    var ss=anSteps(sl),i=ss.indexOf(k),g=els(sl,k),j,o;if(i<0)return;
    if(a==='up'||a==='down'){
      j=a==='up'?i-1:i+1;if(j<0||j>=ss.length)return;
      o=els(sl,ss[j]);g.forEach(function(e){e.setAttribute('data-step',ss[j])});o.forEach(function(e){e.setAttribute('data-step',k)});
    }
    else if(a==='merge'){if(i>0)g.forEach(function(e){e.setAttribute('data-step',ss[i-1])})}
    else if(a==='off')g.forEach(function(e){e.removeAttribute('data-step');if(!e.classList.contains('mbox'))e.setAttribute('data-step-off',k)});
  });
}
function anUndo(){
  var sl=slides[cur],h=sl&&sl._anHist;
  if(!h||!h.length){toast('这一页没有可以撤销的顺序调整');return}
  var s=h.pop();
  s.e.forEach(function(p){anAttr(p[0],'data-step',p[1]);anAttr(p[0],'data-step-off',p[2])});
  s.b.forEach(function(p){anAttr(p[0],'data-k',p[1])});
  anArtSave(sl);anReset(sl);markDirty();clearTimeout(anT);anRender();
}
function anRender(){
  var sl=slides[cur];if(!sl||anPanel.hidden)return;
  var linked=anLinked(sl),lock=linked&&!sl._anFree,ss=anSteps(sl),all=anEls(sl),h='';
  anItems=[];
  $('#anSub').textContent='第 '+(cur+1)+' 页 · 按“下一步”时从上到下依次出现';
  $('#anWarn').hidden=!linked;$('#anFree').checked=!!sl._anFree;
  var dis=function(c){return c?' disabled':''};
  var row=function(e,k){
    var i=anItems.push(e)-1,lk=lock&&!e.classList.contains('mbox');
    var o=ss.map(function(s,gi){return '<option value="'+s+'"'+(s===k?' selected':'')+'>第 '+(gi+1)+' 步出现</option>'}).join('')+
      '<option value="new">新的一步（排最后）</option>'+(anFixed(e)?'':'<option value="off"'+(k?'':' selected')+'>一开始就显示</option>');
    return '<li class="an-it'+(e===selEl?' is-sel':'')+'" data-i="'+i+'"><i class="an-ic">'+anKind(e)+'</i><span class="an-lb" title="'+esc(anLabel(e))+'">'+esc(anLabel(e))+'</span>'+
      (!k&&!lk?'<button class="an-add" type="button" data-an="add" title="加到最后一步，再用右边的下拉框改到想要的那一步">加入动画</button>':'<select class="an-sel" aria-label="什么时候出现"'+dis(lk)+'>'+o+'</select>')+'</li>';
  };
  ss.forEach(function(k,gi){
    var g=all.filter(function(e){return +e.getAttribute('data-step')===k}),gl='',fold=g.length>4&&!anOpenG[k];
    g.some(function(e){gl=e.getAttribute('data-label')||'';return !!gl});
    if(!gl)gl=g.map(anLabel).join('、');
    var orig=g.some(function(e){return !e.classList.contains('mbox')}),gk=lock&&orig;
    h+='<section class="an-g" data-k="'+k+'"><div class="an-gh"><b class="an-n">'+(gi+1)+'</b><span class="an-gt" title="'+esc(gl)+'">'+esc(gl)+'</span><span class="an-gb">'+
      '<button type="button" data-an="up" title="提前一步"'+dis(lock||gi===0)+'>'+ic('up')+'</button>'+
      '<button type="button" data-an="down" title="推后一步"'+dis(lock||gi===ss.length-1)+'>'+ic('down')+'</button>'+
      '<button type="button" data-an="merge" title="和上一步同时出现"'+dis(lock||gi===0)+'>'+ic('merge')+'</button>'+
      '<button type="button" data-an="off" title="这一步不做动画，一开始就显示"'+dis(gk||g.some(anFixed))+'>'+ic('close')+'</button>'+
      '</span></div><ul>';
    (fold?g.slice(0,3):g).forEach(function(e){h+=row(e,k)});
    if(g.length>4)h+='<li class="an-more"><button type="button" data-an="more">'+(fold?'展开全部 '+g.length+' 项':'收起')+'</button></li>';
    h+='</ul></section>';
  });
  var st=all.filter(function(e){return !e.hasAttribute('data-step')});
  if(st.length){h+='<section class="an-g an-st"><div class="an-gh"><b class="an-n">·</b><span class="an-gt">一开始就显示（没有动画）</span></div><ul>';st.forEach(function(e){h+=row(e,0)});h+='</ul></section>'}
  if(!h)h='<p class="an-empty">这一页没有分步出现的内容。<br>插入文本框、图片或视频以后，可以在这里让它们按顺序出现。</p>';
  anList.innerHTML=h;
  $('[data-an="undo"]',anPanel).disabled=!(sl._anHist&&sl._anHist.length);
  anTags();
}
function anTags(){
  var box=$('#anTags'),sl=slides[cur];
  if(anPanel.hidden||!editing||!sl){box.innerHTML='';return}
  var sr=stage.getBoundingClientRect(),k=sr.width/1920,h='';
  var at=function(e){var r=e.getBoundingClientRect();return r.width||r.height?[(r.left-sr.left)/k,(r.top-sr.top)/k,r.width/k,r.height/k].map(Math.round):null};
  anSteps(sl).forEach(function(s,gi){
    els(sl,s).filter(function(e){return !e.closest('aside')}).slice(0,6).forEach(function(e){
      var p=at(e);if(p)h+='<i class="an-tag" style="left:'+p[0]+'px;top:'+p[1]+'px">'+(gi+1)+'</i>';
    });
  });
  if(anHi)anHi.forEach(function(e){var p=at(e);if(p)h+='<b class="an-hi" style="left:'+p[0]+'px;top:'+p[1]+'px;width:'+p[2]+'px;height:'+p[3]+'px"></b>'});
  box.innerHTML=h;
}
function anShow(on){
  if(typeof on!=='boolean')on=anPanel.hidden;
  if(on&&!editing)setEditing(true);
  anPanel.hidden=!on;anHi=null;
  $('[data-ed="anim"]',editbar).setAttribute('aria-pressed',on?'true':'false');
  if(on)anRender();
  fit();
}
anList.addEventListener('change',function(e){
  var s=e.target.closest('.an-sel');if(!s)return;
  var li=s.closest('.an-it'),el=li&&anItems[+li.getAttribute('data-i')];
  if(el)anSet(el,s.value);
});
anPanel.addEventListener('click',function(e){
  var b=e.target.closest('[data-an]');
  if(!b){
    var li=e.target.closest('.an-it'),gh=e.target.closest('.an-gh');
    if(li&&!e.target.closest('select')){var el=anItems[+li.getAttribute('data-i')];anHi=el?[el]:null;if(el&&el.classList.contains('mbox'))selBox(el);anTags()}
    else if(gh){var g=gh.closest('.an-g'),k=g&&+g.getAttribute('data-k');anHi=k?els(slides[cur],k):null;anTags()}
    return;
  }
  if(b.disabled)return;
  var a=b.getAttribute('data-an'),sec=b.closest('.an-g'),gk=sec?+sec.getAttribute('data-k'):0;
  if(a==='close')anShow(false);
  else if(a==='undo')anUndo();
  else if(a==='play'){anShow(false);setEditing(false);go(cur,0);toast('按 → 看本页内容出现的顺序；按 E 回到编辑')}
  else if(a==='more'){anOpenG[gk]=!anOpenG[gk];anRender()}
  else if(a==='add'){var li2=b.closest('.an-it'),el2=li2&&anItems[+li2.getAttribute('data-i')];if(el2)anSet(el2,'new')}
  else if(gk)anGroup(a,gk);
});
$('#anFree').addEventListener('change',function(){var sl=slides[cur];if(sl){sl._anFree=this.checked;anRender()}});

/* ---------- 页面管理：删除、排序、复制、隐藏、新建 ---------- */
var pgSel=0,pgDel=[];
function thumbOf(sl){
  var cl=sl.cloneNode(true);
  cl.classList.add('is-active');
  $$('aside.notes,.slot-ed,.mb-mv,.mb-grip,.mb-rs,.mb-x,.t-edit',cl).forEach(function(n){n.parentNode.removeChild(n)});
  // 插画脚本生成的视频（[data-gen] 里，多是叠在静图上的动态层）缩略图里去掉，露出底下的画；老师插入的视频画成深色块
  $$('video',cl).forEach(function(v){if(v.closest('[data-gen]')){v.parentNode.removeChild(v);return}var d=document.createElement('div');d.className='pg-vid';d.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%';v.parentNode.replaceChild(d,v)});
  $$('[contenteditable]',cl).forEach(function(n){n.removeAttribute('contenteditable')});
  $$('[tabindex]',cl).forEach(function(n){n.removeAttribute('tabindex')});
  return cl;
}
function pgRender(){
  var g=$('#pgGrid'),frag=document.createDocumentFragment();
  g.innerHTML='';
  slides.forEach(function(sl,i){
    var c=document.createElement('div'),sk=sl.hasAttribute('data-skip');
    c.className='pg-card'+(i===cur?' is-cur':'')+(sk?' is-skip':'');
    c.setAttribute('data-i',i);
    var th=document.createElement('div');th.className='pg-th';th.appendChild(thumbOf(sl));c.appendChild(th);
    c.insertAdjacentHTML('beforeend','<div class="pg-cap"><i class="pg-dot l'+lessonOf(sl)+'"></i><b class="pg-n">'+(i+1)+'</b><span class="pg-ttl">'+esc(sl.getAttribute('data-title')||'')+'</span></div>'+(sk?'<em class="pg-skip">已隐藏</em>':''));
    frag.appendChild(c);
  });
  g.appendChild(frag);pgPaint();
}
function pgPaint(){
  pgSel=clamp(pgSel,0,slides.length-1);
  $$('.pg-card',pages).forEach(function(c){c.classList.toggle('is-sel',+c.getAttribute('data-i')===pgSel)});
  var sl=slides[pgSel];
  $('#pgSkipTx').textContent=sl&&sl.hasAttribute('data-skip')?'取消隐藏':'隐藏';
  $('[data-pg="up"]',pages).disabled=pgSel<=0;
  $('[data-pg="down"]',pages).disabled=pgSel>=slides.length-1;
  $('[data-pg="del"]',pages).disabled=slides.length<=1;
  $('[data-pg="undo"]',pages).disabled=!pgDel.length;
}
function pgOpen(){
  closeFly();pkClose();if(!notes.hidden)toggleNotes(false);
  pgSel=cur;pages.hidden=false;$('#tPages').setAttribute('aria-pressed','true');pgRender();
  var c=$('.pg-card.is-sel',pages);if(c&&c.scrollIntoView)c.scrollIntoView({block:'center'});
}
function pgClose(){pages.hidden=true;$('#tPages').setAttribute('aria-pressed','false');$('#pgGrid').innerHTML=''}
function pgMove(from,to){
  if(from<0||from>=slides.length||to<0||to>slides.length||to===from||to===from+1)return;
  var el=slides[from],ref=slides[to]||null,curEl=slides[cur];
  deck.insertBefore(el,ref);
  refresh();cur=slides.indexOf(curEl);pgSel=slides.indexOf(el);
  markDirty();pgRender();updateUI();
  var c=$('.pg-card.is-sel',pages);if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest'});
}
function dupSlide(i){
  var src=slides[i];if(!src)return;
  var c=cleanClone(src);
  deck.insertBefore(c,src.nextSibling);
  var curEl=slides[cur];refresh();cur=slides.indexOf(curEl);
  injectArt(c);initSlide(c);if(editing){setHosts(c,true);slotTools(c,true);mboxTools(c,true)}
  pgSel=i+1;markDirty();pgRender();updateUI();toast('已复制第 '+(i+1)+' 页，放在它后面');
}
function delSlide(i){
  if(slides.length<=1||!slides[i])return;
  var sl=slides[i],curEl=slides[cur];
  pgDel.push({el:sl,i:i});
  if(sl.classList.contains('is-active')){sl.classList.remove('is-active');pauseMedia(sl);hook('leave',sl)}
  deck.removeChild(sl);refresh();
  if(curEl===sl){cur=-1;go(Math.min(i,slides.length-1),0)}else cur=slides.indexOf(curEl);
  pgSel=Math.min(i,slides.length-1);markDirty();pgRender();updateUI();
  toast('已删除第 '+(i+1)+' 页，可点“撤销删除”恢复；保存后才会写进文件');
}
function undoDel(){
  var d=pgDel.pop();if(!d)return;
  var ref=slides[d.i]||null,curEl=slides[cur];
  deck.insertBefore(d.el,ref);refresh();cur=slides.indexOf(curEl);
  pgSel=slides.indexOf(d.el);markDirty();pgRender();updateUI();
}
function newSlide(i){
  var src=slides[i]||slides[cur],n=document.createElement('section');
  n.className='slide custom';n.setAttribute('data-lesson',lessonOf(src));n.setAttribute('data-title','新增页面');
  n.innerHTML='\n  <header class="hd"><span class="seal">补充</span><h2 class="ttl">在此输入标题</h2></header>\n  <div class="content"><div class="cust-text" data-edit-block><p>在此输入内容</p></div></div>\n  <aside class="notes"><p>（本页备注）</p></aside>\n';
  deck.insertBefore(n,src?src.nextSibling:null);
  refresh();initSlide(n);
  pgClose();
  if(!editing)setEditing(true);else setHosts(n,true);
  go(slides.indexOf(n),0);markDirty();
  toast('已新建一页：点文字就能改，也可插入图片、视频、文本框');
}
pages.addEventListener('click',function(e){
  var b=e.target.closest('[data-pg]');if(!b||b.disabled)return;
  var a=b.getAttribute('data-pg'),sl=slides[pgSel];
  if(a==='close')pgClose();
  else if(a==='save')saveDeck();
  else if(a==='go'){pgClose();go(pgSel,0)}
  else if(a==='up')pgMove(pgSel,pgSel-1);
  else if(a==='down')pgMove(pgSel,pgSel+2);
  else if(a==='copy')dupSlide(pgSel);
  else if(a==='skip'){if(!sl)return;if(sl.hasAttribute('data-skip'))sl.removeAttribute('data-skip');else sl.setAttribute('data-skip','');markDirty();pgRender();updateUI()}
  else if(a==='del')delSlide(pgSel);
  else if(a==='undo')undoDel();
  else if(a==='new')newSlide(pgSel);
});
(function(){
  var grid=$('#pgGrid');
  grid.addEventListener('pointerdown',function(e){
    var c=e.target.closest('.pg-card');if(!c)return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    pgSel=+c.getAttribute('data-i');pgPaint();
    var sx=e.clientX,sy=e.clientY,d=null;
    var mv=function(ev){
      if(!d){if(Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)<10)return;d=dragStart(c)}
      dragMove(d,ev);
    };
    var up=function(){window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(d)dragEnd(d)};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  });
  grid.addEventListener('dblclick',function(e){var c=e.target.closest('.pg-card');if(c){var i=+c.getAttribute('data-i');pgClose();go(i,0)}});
  function dragStart(c){
    var g=c.cloneNode(true);g.className='pg-card pg-ghost';document.body.appendChild(g);
    c.classList.add('is-drag');
    var ins=document.createElement('div');ins.className='pg-ins';
    return {card:c,from:+c.getAttribute('data-i'),ghost:g,ins:ins,to:-1};
  }
  function dragMove(d,ev){
    d.ghost.style.left=(ev.clientX-110)+'px';d.ghost.style.top=(ev.clientY-70)+'px';
    var cards=$$('.pg-card',grid),best=-1,bd=1e12,after=false;
    cards.forEach(function(c,j){var r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=ev.clientX-cx,dy=(ev.clientY-cy)*1.6,dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=j;after=ev.clientX>cx}});
    if(best<0)return;
    d.to=best+(after?1:0);
    var ref=cards[best];if(d.ins.parentNode!==ref)ref.appendChild(d.ins);
    d.ins.style.left=after?(ref.offsetWidth+20)+'px':'0px';
    var gr=grid.getBoundingClientRect();
    if(ev.clientY<gr.top+50)grid.scrollTop-=14;else if(ev.clientY>gr.bottom-50)grid.scrollTop+=14;
  }
  function dragEnd(d){
    if(d.ghost.parentNode)d.ghost.parentNode.removeChild(d.ghost);
    if(d.ins.parentNode)d.ins.parentNode.removeChild(d.ins);
    d.card.classList.remove('is-drag');
    if(d.to>-1)pgMove(d.from,d.to);
  }
})();

/* ---------- 保存：重新生成一份干净的课件文件 ---------- */
function cleanClone(node){
  var c=node.cloneNode(true);
  $$('[data-gen]',c).forEach(function(n){if(n.parentNode)n.parentNode.removeChild(n)});
  [c].concat($$('*',c)).forEach(function(el){
    el.removeAttribute('contenteditable');el.removeAttribute('spellcheck');el.removeAttribute('data-at');
    if(el.classList&&el.classList.length){
      var ks=[],i;for(i=0;i<el.classList.length;i++)if(/^is-/.test(el.classList[i]))ks.push(el.classList[i]);
      ks.forEach(function(k){el.classList.remove(k)});if(!el.classList.length)el.removeAttribute('class');
    }
  });
  return c;
}
function buildDoc(){
  var d=cleanClone(deck);
  return '<!doctype html>\n<html lang="zh-CN" data-theme="'+curTheme()+'">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>'+esc(document.title)+'</title>\n<style id="deck-css">'+DECK_CSS+'</style>\n</head>\n<body>\n<div id="app">\n<div id="stage">\n'+d.outerHTML+'\n</div>\n</div>\n<script id="deck-js">'+DECK_JS+'<\/script>\n</body>\n</html>\n';
}
function fileName(){var n='';try{n=decodeURIComponent((location.pathname||'').split('/').pop()||'')}catch(e){}return /\.html?$/i.test(n)?n:((document.title||'课件').replace(/[\\\/:*?"<>|]/g,'').trim()||'课件')+'.html'}
function downloadFile(html,name){
  try{
    var url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');
    a.href=url;a.download=name;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(url);a.parentNode.removeChild(a)},3000);
    markSaved('已存成新文件「'+name+'」（在“下载”文件夹），请用它替换原课件');
    toast('已存到“下载”文件夹，请用它替换原课件');
  }catch(e){setState('保存失败：这个浏览器不允许保存文件','err');toast('保存失败：这个浏览器不允许保存文件')}
}
function saveDeck(){
  if(saving)return;
  var html=buildDoc(),name=fileName();
  if(window.showSaveFilePicker){
    saving=true;
    if(!fileHandle){setState('请在弹出的窗口里选中这个课件文件，点“保存”覆盖','');toast('请选中原课件文件「'+name+'」覆盖保存；之后再保存就不用选了')}
    else setState('正在保存……','');
    var p=fileHandle?Promise.resolve(fileHandle):window.showSaveFilePicker({suggestedName:name,types:[{description:'HTML 课件',accept:{'text/html':['.html','.htm']}}]});
    p.then(function(h){
      fileHandle=h;
      return h.createWritable().then(function(w){return w.write(new Blob([html],{type:'text/html'})).then(function(){return w.close()})}).then(function(){saving=false;markSaved('已保存到「'+h.name+'」');toast('已保存')});
    }).catch(function(err){
      saving=false;
      if(err&&err.name==='AbortError'){setState(dirty?'已取消，修改还没保存':'已取消',dirty?'dirty':'');return}
      fileHandle=null;downloadFile(html,name);
    });
    return;
  }
  downloadFile(html,name);
}
window.addEventListener('beforeunload',function(e){if(dirty){e.preventDefault();e.returnValue='';return ''}});

/* ---------- 黑屏、全屏、提示 ---------- */
function showBlank(c){blank.className=c==='white'?'white':'';blank.hidden=false}
blank.addEventListener('click',function(){blank.hidden=true});
function toggleFull(){
  try{
    if(document.fullscreenElement){document.exitFullscreen()}
    else{var p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(p&&p.catch)p.catch(function(){})}
  }catch(e){}
}
var toastT=0;
function toast(msg,html){
  var t=$('#toast');if(html)t.innerHTML=msg;else t.textContent=msg;
  t.hidden=false;t.classList.remove('out');clearTimeout(toastT);
  toastT=setTimeout(function(){t.classList.add('out');setTimeout(function(){t.hidden=true},400)},html?5200:2600);
}

/* ---------- 键盘、翻页笔、触屏 ---------- */
document.addEventListener('keydown',function(e){
  var t=e.target,k=e.key,c=k&&k.length===1?k.toLowerCase():'';
  var inField=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||''));
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&c==='s'){e.preventDefault();saveDeck();return}
  if(inField){
    if(k==='Escape'&&t.blur)t.blur();
    else if(editing&&t.isContentEditable&&(e.ctrlKey||e.metaKey)&&c==='b'){e.preventDefault();fmtBold()}
    return;
  }
  if((e.ctrlKey||e.metaKey)&&c==='z'){if(ink.tool!=='mouse'){e.preventDefault();inkUndo()}return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!blank.hidden){e.preventDefault();blank.hidden=true;return}
  if(!picker.hidden){
    if(k==='Escape'||c==='r'){e.preventDefault();pkClose()}
    else if(k===' '||k==='Enter'){e.preventDefault();pkDraw()}
    return;
  }
  if(!pages.hidden){
    if(k==='Escape'||c==='g'){e.preventDefault();pgClose()}
    else if(k==='Delete'){e.preventDefault();delSlide(pgSel)}
    else if(k==='ArrowLeft'||k==='ArrowUp'){e.preventDefault();pgSel=Math.max(0,pgSel-1);pgPaint()}
    else if(k==='ArrowRight'||k==='ArrowDown'){e.preventDefault();pgSel=Math.min(slides.length-1,pgSel+1);pgPaint()}
    else if(k==='Enter'){e.preventDefault();var j=pgSel;pgClose();go(j,0)}
    return;
  }
  if(editing&&selEl&&(k==='Delete'||k==='Backspace')){e.preventDefault();if(selEl.parentNode)selEl.parentNode.removeChild(selEl);selBox(null);markDirty();anNow();return}
  var inUI=t&&t.closest&&t.closest('#editbar,#notes,#tools,.fly');
  switch(k){
    case 'ArrowRight':case 'ArrowDown':case 'PageDown':e.preventDefault();next();return;
    case ' ':case 'Enter':
      if(inUI)return;
      if(t&&t.matches&&t.matches('#stage .word,#stage .tile,#stage .timer')){e.preventDefault();t.click();return}
      if(t&&t.closest&&t.closest('#stage button'))return;
      e.preventDefault();next();return;
    case 'ArrowLeft':case 'ArrowUp':case 'PageUp':case 'Backspace':e.preventDefault();prev();return;
    case 'Home':e.preventDefault();go(0,0);return;
    case 'End':e.preventDefault();go(slides.length-1,0);return;
    case 'F5':e.preventDefault();toggleFull();return;
    case 'Escape':
      if(!flyPen.hidden||!flyEr.hidden)closeFly();
      else if(!notes.hidden)toggleNotes(false);
      else if(ink.tool!=='mouse')setTool('mouse');
      else if(editing)setEditing(false);
      return;
  }
  if(c==='f')toggleFull();
  else if(c==='n')toggleNotes();
  else if(c==='g')pgOpen();
  else if(c==='r')pkOpen();
  else if(c==='e')setEditing(!editing);
  else if(c==='p')setTool(ink.tool==='pen'?'mouse':'pen');
  else if(c==='b'||c==='.')showBlank('black');
  else if(c==='w')showBlank('white');
  else if(c==='t'){var tm=$('.timer',slides[cur]);if(tm&&tm._t)toggleTimer(tm._t)}
  else if(c==='c'&&ink.tool!=='mouse')inkClear();
  else if(/^[1-9]$/.test(c))goLesson(c);
});
(function(){
  var sx=0,sy=0,st=0,on=false;
  stage.addEventListener('touchstart',function(e){on=!(editing||ink.tool!=='mouse')&&e.touches.length===1&&!(e.target.closest&&e.target.closest('#picker,.mbox video'));if(!on)return;var t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
  stage.addEventListener('touchend',function(e){if(!on)return;on=false;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Date.now()-st<700&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){if(dx<0)next();else prev()}},{passive:true});
})();
window.addEventListener('resize',function(){
  fit();fitBar();
  if(!flyPen.hidden)openFly(flyPen,$('[data-tool="pen"]',tools));
  if(!flyEr.hidden)openFly(flyEr,$('[data-tool="eraser"]',tools));
});
document.addEventListener('fullscreenchange',fit);

/* ---------- 开始 ---------- */
refresh();
injectArt(deck);
slides.forEach(initSlide);
paintTools();
fit();
(function(){var h=parseInt((location.hash||'').replace('#',''),10);go(h>0?h-1:0,0)})();
if(!REVEAL)setTimeout(function(){toast('<kbd>→</kbd> 翻页　<kbd>P</kbd> 画笔　<kbd>E</kbd> 编辑　<kbd>R</kbd> 抽号　<kbd>F</kbd> 全屏',true)},500);
