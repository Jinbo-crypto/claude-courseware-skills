/* ================= 测试钩子（只出现在 build.py --test 生成的测试版里，不要发给老师） =================
   check.mjs 通过 window.__t 调用：scan() 排版体检、selftest() 功能自测、show()/ui()/theme() 截图用。
   也可以手动在地址栏加：?theme=dark  ?at=步数  ?ui=pages|edit|pick|pen|notes */
(function(){
  function desc(e){var c=typeof e.className==='string'?e.className.trim():'';return e.tagName.toLowerCase()+(c?'.'+c.split(/\s+/).join('.'):'')}
  function hasText(e){
    var tw=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,null,false),t;
    while((t=tw.nextNode())){if(/\S/.test(t.nodeValue)&&!(t.parentNode.closest&&t.parentNode.closest('svg,aside.notes')))return true}
    return false;
  }
  function frames(){return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r)})})}
  function revealAll(sl){
    $$('.rv',sl).forEach(function(e){e.classList.add('is-on')});
    $$('.word',sl).forEach(function(e){e.classList.add('is-on')});
    $$('.tile',sl).forEach(function(e){e.classList.add('is-flip')});
    markAt(sl);
  }

  /* ---------- 排版体检：字号、出界、被裁掉的字、内容区溢出、字数 ---------- */
  function scan(){
    var rep={title:document.title,slides:[]},CH=/[\u3400-\u9fff\uf900-\ufaffA-Za-z0-9]/g,i;
    root.classList.add('reveal-all');
    for(i=0;i<slides.length;i++){
      var sl=slides[i];go(i,maxStep(sl));revealAll(sl);
      var sr=stage.getBoundingClientRect(),k=sr.width/1920;
      var r={n:i+1,title:sl.getAttribute('data-title')||'',lesson:lessonOf(sl),skip:sl.hasAttribute('data-skip'),font:null,svg:null,chars:0,small:[],off:[],clip:[],over:null};
      var tw=document.createTreeWalker(sl,NodeFilter.SHOW_TEXT,null,false),t;
      while((t=tw.nextNode())){
        if(!/\S/.test(t.nodeValue))continue;
        var el=t.parentNode;if(!el||el.closest('aside.notes,svg'))continue;
        if(!el.getClientRects().length)continue;
        var cs=getComputedStyle(el);if(cs.visibility==='hidden')continue;
        var fs=parseFloat(cs.fontSize)||0,txt=t.nodeValue.replace(/\s+/g,' ').trim();
        if(r.font===null||fs<r.font)r.font=fs;
        if(fs<39.5)r.small.push({t:txt.slice(0,16),px:+fs.toFixed(1)});
        r.chars+=(t.nodeValue.match(CH)||[]).length;
        var b=el.getBoundingClientRect(),x0=(b.left-sr.left)/k,y0=(b.top-sr.top)/k,x1=(b.right-sr.left)/k,y1=(b.bottom-sr.top)/k;
        if(x0<-2||y0<-2||x1>1922||y1>1082)r.off.push({t:txt.slice(0,16),box:[x0,y0,x1,y1].map(Math.round)});
      }
      $$('svg text',sl).forEach(function(tx){
        if(!/\S/.test(tx.textContent)||!tx.getClientRects().length||tx.closest('aside.notes'))return;
        var m=tx.getScreenCTM();if(!m)return;
        var px=(parseFloat(getComputedStyle(tx).fontSize)||0)*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))/k;
        if(r.svg===null||px<r.svg)r.svg=+px.toFixed(1);
        if(px<39.5)r.small.push({svg:tx.textContent.trim().slice(0,12),px:+px.toFixed(1)});
      });
      $$('*',sl).forEach(function(e){
        if(e.closest('aside.notes,svg')||!e.getClientRects().length)return;
        var dw=e.scrollWidth-e.clientWidth,dh=e.scrollHeight-e.clientHeight;
        if((dw>2||dh>2)&&e.clientHeight>0){
          var cs=getComputedStyle(e);
          if((cs.overflowX!=='visible'||cs.overflowY!=='visible')&&hasText(e))r.clip.push({el:desc(e),dw:dw,dh:dh});
        }
      });
      var ct=null,j;for(j=0;j<sl.children.length;j++)if(sl.children[j].classList.contains('content')){ct=sl.children[j];break}
      if(ct){
        var cr=ct.getBoundingClientRect(),mb=-1e9,mr=-1e9,who='';
        $$('*',ct).forEach(function(e){
          if((e.closest('svg')&&e.tagName.toLowerCase()!=='svg')||!e.getClientRects().length)return;
          if(getComputedStyle(e).visibility==='hidden')return;
          var b=e.getBoundingClientRect();if(!b.width&&!b.height)return;
          var db=(b.bottom-cr.bottom)/k,dr=(b.right-cr.right)/k;
          if(db>mb){mb=db;if(db>2)who=desc(e)}
          if(dr>mr){mr=dr;if(dr>2&&!who)who=desc(e)}
        });
        if(mb>2||mr>2)r.over={bottom:Math.round(mb),right:Math.round(mr),el:who};
      }
      rep.slides.push(r);
    }
    if(!REVEAL)root.classList.remove('reveal-all');
    go(0,0);
    return rep;
  }

  /* ---------- 截图辅助 ---------- */
  function show(i,answers){go(i,maxStep(slides[i]));if(answers)revealAll(slides[i]);return frames().then(function(){return document.fonts?document.fonts.ready:null}).then(frames)}
  function theme(t){root.setAttribute('data-theme',t==='dark'?'dark':'light');return frames()}
  function ui(u){
    if(u==='pages')pgOpen();
    else if(u==='edit')setEditing(true);
    else if(u==='pick'){pkOpen();pk.drawn=[3,17,25,41,8];$('#pkNum b').textContent='8';pkPaint()}
    else if(u==='pen')$('[data-tool="pen"]',tools).click();
    else if(u==='eraser')$('[data-tool="eraser"]',tools).click();
    else if(u==='notes')toggleNotes(true);
    else if(u==='anim'){var i=0,k;for(k=0;k<slides.length;k++)if(anSteps(slides[k]).length>=2){i=k;break}go(i,0);anShow(true)}
    return frames();
  }
  function rect(el){var b=(el||stage).getBoundingClientRect();return {x:b.left,y:b.top,width:b.width,height:b.height}}

  /* ---------- 功能自测：工具栏每个功能都点一遍 ---------- */
  function selftest(){
    var res=[],steps=[],k=0;
    function ok(name,cond,info){res.push({name:name,ok:!!cond,info:info===undefined||info===null?'':String(info)})}
    function q(fn,wait){steps.push({fn:fn,wait:wait||0})}
    function qWait(cond,name,maxMs){steps.push({cond:cond,name:name,max:maxMs||8000})}
    function firstIdx(test){for(var i=0;i<slides.length;i++)if(test(slides[i]))return i;return -1}
    function key(k){document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))}
    function ptr(target,type,x,y,id){target.dispatchEvent(new PointerEvent(type,{pointerId:id||1,pointerType:'mouse',isPrimary:true,button:0,buttons:type==='pointerup'?0:1,clientX:x,clientY:y,bubbles:true,cancelable:true}))}
    var N0=slides.length,firstEl=slides[0];
    STATIC=true;

    q(function(){
      var names=$$('#tools .tl').map(function(b){var s=b.querySelector('span');return s?s.textContent:''});
      var want=['鼠标','画笔','橡皮','抽号','编辑','页面','备注','全屏','上一步','下一步'];
      ok('工具栏 10 个按钮齐全',names.length===10&&want.every(function(n){return names.indexOf(n)>-1}),names.join(' '));
      ok('页码显示',/^\d+ \/ \d+$/.test($('#tCount').textContent),$('#tCount').textContent);
      ok('工具栏固定在右侧',tools.getBoundingClientRect().right>=window.innerWidth-1);
    });
    q(function(){
      var i=firstIdx(function(s){return maxStep(s)>0});
      if(i<0){ok('逐条出示（本课件没有 data-step，跳过）',true);return}
      go(i,0);next();ok('逐条出示：下一步',step===1&&els(slides[i],1).every(isOn),'第'+(i+1)+'页 step='+step);
      prev();ok('逐条出示：上一步',step===0);
      go(0,0);var c0=cur,s0=step;key('ArrowRight');ok('键盘 → 前进',cur!==c0||step!==s0,'cur='+cur+' step='+step);go(0,0);
    });
    q(function(){
      var r=$('#deck .rv');
      if(!r){ok('点开答案（本课件没有 .rv，跳过）',true);return}
      var i=slides.indexOf(r.closest('.slide'));go(i,maxStep(slides[i]));
      var was=isOn(r);r.click();ok('点击显示答案',isOn(r)!==was);r.click();
    });
    q(function(){
      var b=$('#deck [data-act="toggle"]');
      if(!b){ok('切换按钮（本课件没有，跳过）',true);return}
      var i=slides.indexOf(b.closest('.slide'));go(i,0);
      var l=els(slides[i],b.getAttribute('data-k'));
      b.click();ok('切换按钮：显示这一步',l.length>0&&l.every(isOn)&&b.classList.contains('is-pressed'),'第'+(i+1)+'页 '+b.textContent.trim());
      b.click();ok('切换按钮：再点收起',!l.some(isOn)&&!b.classList.contains('is-pressed'));
      go(0,0);
    });
    q(function(){
      var h=$('#deck [data-act="row"]');
      if(!h){ok('整行揭示（本课件没有，跳过）',true);return}
      var i=slides.indexOf(h.closest('.slide'));go(i,0);
      var cs=$$('.rv',h.closest('tr')||h.parentNode);
      h.click();ok('整行揭示：一行答案全显示',cs.length>0&&cs.every(isOn),cs.length+' 格');
      h.click();ok('整行揭示：再点收起',!cs.some(isOn));
      go(0,0);
    });
    q(function(){
      ok('单色模式：无深浅切换按钮且保留本课主题',!$('#tTheme')&&(curTheme()==='light'||curTheme()==='dark'),curTheme());
    });
    q(function(){
      go(0,0);$('[data-tool="pen"]',tools).click();
      ok('画笔：开启并弹出设置',ink.tool==='pen'&&root.classList.contains('pen-on')&&!flyPen.hidden);
      var b=cv.getBoundingClientRect();
      ptr(cv,'pointerdown',b.left+120,b.top+120,7);ptr(cv,'pointermove',b.left+200,b.top+170,7);ptr(cv,'pointermove',b.left+280,b.top+210,7);ptr(cv,'pointerup',b.left+280,b.top+210,7);
      var s=slides[0]._ink;ok('画笔：画出一笔',s&&s.strokes.length===1,s?s.strokes.length:'无');
      if(slides.length>1){go(1,0);var s1=slides[1]._ink;ok('画笔：换页后是干净的一页',!s1||!s1.strokes.length);go(0,0);ok('画笔：翻回来笔迹还在',slides[0]._ink.strokes.length===1)}
      $('[data-pc="#1c7ed6"]',flyPen).click();ok('画笔：换颜色',ink.color==='#1c7ed6');
      $('[data-ps="3"]',flyPen).click();ok('画笔：换粗细',ink.size===3);
      $('[data-fa="undo"]',flyPen).click();ok('画笔：撤销',slides[0]._ink.strokes.length===0);
      $('[data-ps="1"]',flyPen).click();$('[data-pc="#e03131"]',flyPen).click();
    });
    q(function(){
      $('[data-tool="eraser"]',tools).click();
      ok('橡皮：开启并弹出设置',ink.tool==='eraser'&&root.classList.contains('er-on')&&!flyEr.hidden);
      $('[data-es="2"]',flyEr).click();ok('橡皮：换大小',ink.esize===2);$('[data-es="1"]',flyEr).click();
      $('[data-tool="mouse"]',tools).click();ok('鼠标：回到点击模式',ink.tool==='mouse'&&flyPen.hidden&&flyEr.hidden&&!root.classList.contains('pen-on'));
    });
    q(function(){$('#tPick').click();ok('抽号：打开，默认全班 45 人',!picker.hidden&&pk.n===45&&$('#pkN').value==='45');pk.drawn=[]});
    for(var d=0;d<45;d++)q(function(){pkDraw()},90);
    q(function(){
      var s=pk.drawn.slice().sort(function(a,b){return a-b});
      ok('抽号：45 次全是 1—45 且不重复',s.length===45&&s.every(function(v,i){return v===i+1}),s.length+' 个');
      pkDraw();
    },90);
    q(function(){
      ok('抽号：抽满后自动开新一轮',pk.drawn.length===1&&/新一轮/.test($('#toast').textContent),pk.drawn.join(','));
      var i=$('#pkN');i.value='40';i.dispatchEvent(new Event('change'));
      ok('抽号：改成全班 40 人',pk.n===40&&pk.drawn.every(function(x){return x<=40}));pk.drawn=[];
    });
    for(var d2=0;d2<40;d2++)q(function(){pkDraw()},90);
    q(function(){
      var s=pk.drawn.slice().sort(function(a,b){return a-b});
      ok('抽号：40 人时只抽 1—40 且不重复',s.length===40&&s.every(function(v,i){return v===i+1}),s.length+' 个');
      var i=$('#pkN');i.value='45';i.dispatchEvent(new Event('change'));
      key('Escape');ok('抽号：Esc 关闭',picker.hidden);
    },90);
    q(function(){
      $('#tNotes').click();ok('备注：打开',!notes.hidden&&$('#nBody').textContent.trim().length>0);
      $('#tNotes').click();ok('备注：关闭',notes.hidden);
    });
    q(function(){key('b');ok('黑屏：B',!blank.hidden);blank.click();ok('黑屏：点一下恢复',blank.hidden)});
    q(function(){
      var t=$('#deck .timer');
      if(!t){ok('计时器（本课件没有，跳过）',true);return}
      ok('计时器：显示时长',!!t._t&&/^\d\d:\d\d$/.test($('.t-num',t).textContent),$('.t-num',t).textContent);
    });
    q(function(){
      var i=firstIdx(function(s){return !!$('.ttl',s)});go(Math.max(0,i),0);
      $('#tEdit').click();ok('编辑：进入',editing&&!editbar.hidden&&root.classList.contains('editing'));
      ok('编辑：编辑条按钮都在可见范围',editbar.scrollWidth<=editbar.clientWidth+1&&$('[data-ed="exit"]',editbar).getBoundingClientRect().right<=editbar.getBoundingClientRect().right+1,editbar.scrollWidth+' / '+editbar.clientWidth+' '+editbar.className);
      var h=$('.slide.is-active [contenteditable="true"]');ok('编辑：页面文字可改',!!h);
      var tt=$('.slide.is-active .ttl')||h;if(!tt)return;
      var r=document.createRange();r.selectNodeContents(tt);var sel=getSelection();sel.removeAllRanges();sel.addRange(r);savedRange=r.cloneRange();
      var wasB=effWeight(tt)>=600;fmtBold();ok('编辑：加粗（标题本来是粗体时变常规）',wasB?/font-weight:\s*(normal|400)/i.test(tt.innerHTML):/font-weight:\s*(bold|700)|<b>|<strong>/i.test(tt.innerHTML),tt.innerHTML.slice(0,90));
      fmtHeavy();ok('编辑：特粗（900）',/font-weight:\s*900/.test(tt.innerHTML)&&!/font-weight:\s*(bold|700)/.test(tt.innerHTML)&&effWeight(tt.querySelector('span[style*="font-weight: 900"]'))===900,tt.innerHTML.slice(0,90));
      ok('编辑：特粗按钮显示按下',$('#edHeavy').getAttribute('aria-pressed')==='true');
      var fo=$$('#edFont option[value]').filter(function(o){return o.value});ok('编辑：字体下拉列出本课件用到的字体',fo.length>=1,fo.map(function(o){return o.textContent}).join('、'));
      if(fo.length){fmtFont(fo[fo.length-1].value);ok('编辑：换字体',[].some.call(tt.querySelectorAll('span[style]'),function(x){return x.style.fontFamily===fo[fo.length-1].value}),tt.innerHTML.slice(0,90));paintFormat();ok('编辑：换字体后字体框显示新字体',$('#edFont').value===fo[fo.length-1].value,$('#edFont').value+' / '+$('#edFontCur').textContent)}
      fmtSize(28);ok('编辑：字号 28 号 = 56px',!!tt.querySelector('span[style*="font-size: 56px"]'),tt.innerHTML.slice(0,90));
      fmtColor('red');ok('编辑：改颜色（随本课深浅底色适配）',/var\(--tc-red\)/.test(tt.innerHTML),tt.innerHTML.slice(0,90));
      fmtClear();ok('编辑：清除格式',!/font-size|--tc-red|font-weight|font-family/.test(tt.innerHTML),tt.innerHTML.slice(0,90));
      ok('编辑：最小字号选项是 20 号',+$('#edSize option[value]:not([value=""])').value===20);
    });
    q(function(){
      insertText();var tb=$('.slide.is-active .mbox[data-kind="text"]');
      ok('插入：文本框',!!tb&&!!$('.mb-grip',tb));if(!tb)return;
      var g=$('.mb-grip',tb).getBoundingClientRect(),x0=parseFloat(tb.style.left);
      ptr($('.mb-grip',tb),'pointerdown',g.left+6,g.top+6,9);ptr(window,'pointermove',g.left+6-150*S,g.top+6+60*S,9);ptr(window,'pointerup',g.left+6-150*S,g.top+6+60*S,9);
      ok('插入：拖动位置',Math.abs(parseFloat(tb.style.left)-(x0-150))<=2,x0+' → '+tb.style.left);
      var w0=tb.offsetWidth,rs=$('.mb-rs',tb).getBoundingClientRect();
      ptr($('.mb-rs',tb),'pointerdown',rs.left+6,rs.top+6,10);ptr(window,'pointermove',rs.left+6+100*S,rs.top+6,10);ptr(window,'pointerup',rs.left+6+100*S,rs.top+6,10);
      ok('插入：拖角缩放',Math.abs(tb.offsetWidth-(w0+100))<=2,w0+' → '+tb.offsetWidth);
      $('.mb-x',tb).click();ok('插入：删除',!tb.parentNode);
      var c=document.createElement('canvas');c.width=640;c.height=400;var g2=c.getContext('2d');g2.fillStyle='#3a7';g2.fillRect(0,0,640,400);
      c.toBlob(function(bl){readImage(new File([bl],'测试.png',{type:'image/png'}))},'image/png');
    });
    qWait(function(){return !!$('.slide.is-active .mbox[data-kind="img"] img')},'插入：本地图片');
    q(function(){
      var im=$('.slide.is-active .mbox[data-kind="img"] img');
      if(im){var b=im.closest('.mbox');ok('插入：图片按原比例',Math.abs(b.offsetWidth/b.offsetHeight-1.6)<.02,b.offsetWidth+'×'+b.offsetHeight);b.parentNode.removeChild(b)}
      ok('插入：视频入口在',$('#vidInput').getAttribute('accept')==='video/*'&&!!$('[data-ed="video"]',editbar));
      $('#tEdit').click();ok('编辑：退出后不可改',!editing&&!$('#deck [contenteditable]'));
    });
    q(function(){
      var st=function(l,v){return l.length>0&&l.every(function(e){return e.getAttribute('data-step')===v})};
      var i=firstIdx(function(s){return anSteps(s).length>=2&&!anLinked(s)});
      if(i<0){ok('动画顺序（本课件没有两步以上的普通页，跳过）',true);return}
      var sl=slides[i],n0=anSteps(sl).length,a=els(sl,1).slice(),b=els(sl,2).slice();
      go(i,0);setEditing(true);$('[data-ed="anim"]',editbar).click();
      ok('动画顺序：打开面板，每一步列一组',!anPanel.hidden&&$$('.an-g[data-k]',anPanel).length===n0&&$$('#anTags .an-tag').length>0,'第'+(i+1)+'页 '+n0+' 步');
      ok('动画顺序：舞台让出面板位置',stage.getBoundingClientRect().right<=anPanel.getBoundingClientRect().left+1);
      $('.an-g[data-k="2"] [data-an="up"]',anPanel).click();
      ok('动画顺序：第 2 步提前',st(a,'2')&&st(b,'1'));
      $('[data-an="undo"]',anPanel).click();ok('动画顺序：撤销',st(a,'1')&&st(b,'2'));
      $('.an-g[data-k="2"] [data-an="merge"]',anPanel).click();
      ok('动画顺序：和上一步同时出现，后面的步骤顺次前移',anSteps(sl).length===n0-1&&st(b,'1'));
      anUndo();
      var x=a.filter(function(e){return !anFixed(e)})[0];
      if(x){anSet(x,'off');ok('动画顺序：设为一开始就显示（还能找回）',!x.hasAttribute('data-step')&&x.hasAttribute('data-step-off')&&$$('.an-st .an-it',anPanel).length>0);anUndo()}
      ok('动画顺序：撤销后编号复原',st(a,'1')&&st(b,'2')&&anSteps(sl).length===n0);
      insertText();var tb=$('.mbox[data-kind="text"]',sl);
      var row=function(){return $$('.an-it',anPanel).filter(function(l){return anItems[+l.getAttribute('data-i')]===tb})[0]};
      var r=row();ok('动画顺序：插入的文本框先列在“一开始就显示”',!!r&&!!r.closest('.an-st'));if(!r)return;
      $('[data-an="add"]',r).click();
      ok('动画顺序：文本框加入动画，排在最后一步',tb.getAttribute('data-step')===String(n0+1),tb.getAttribute('data-step'));
      var s=$('.an-sel',row());s.value='1';s.dispatchEvent(new Event('change',{bubbles:true}));
      ok('动画顺序：文本框改到第 1 步',tb.getAttribute('data-step')==='1'&&anSteps(sl).length===n0);
      var dd=new DOMParser().parseFromString(buildDoc(),'text/html');
      ok('动画顺序：保存后文件里带着顺序',!!dd.querySelector('#deck .mbox[data-kind="text"][data-step="1"]'));
      $('[data-an="play"]',anPanel).click();
      ok('动画顺序：试播本页（退出编辑、从头放）',!editing&&anPanel.hidden&&cur===i&&step===0&&!isOn(tb));
      next();ok('动画顺序：放映时文本框按顺序出现',isOn(tb)&&step===1);
      tb.parentNode.removeChild(tb);sl._anHist=[];go(0,0);
    });
    q(function(){
      var i=firstIdx(function(s){return !!$('[data-act="toggle"][data-k="1"]',s)&&!!$('[data-act="toggle"][data-k="2"]',s)&&!anLinked(s)});
      if(i<0){ok('动画顺序：切换按钮跟着走（本课件没有，跳过）',true);return}
      var sl=slides[i],b1=$('[data-act="toggle"][data-k="1"]',sl),b2=$('[data-act="toggle"][data-k="2"]',sl);
      go(i,0);anShow(true);
      $('.an-g[data-k="2"] [data-an="up"]',anPanel).click();
      ok('动画顺序：切换按钮跟着原来那一组走',b1.getAttribute('data-k')==='2'&&b2.getAttribute('data-k')==='1','第'+(i+1)+'页');
      anUndo();ok('动画顺序：撤销后切换按钮复原',b1.getAttribute('data-k')==='1'&&b2.getAttribute('data-k')==='2');
      sl._anHist=[];anShow(false);setEditing(false);go(0,0);
    });
    q(function(){
      var i=firstIdx(function(s){return !anLinked(s)&&anSteps(s).length>=2&&!!$('[data-step0][data-step]',s)});
      if(i<0){ok('动画顺序：插画部件（本课件没有，跳过）',true);return}
      var sl=slides[i];go(i,0);anShow(true);
      var g0=$('[data-step0][data-step]',sl),k0=g0.getAttribute('data-step'),ss=anSteps(sl),t=ss.indexOf(+k0)>0?'up':'down';
      $('.an-g[data-k="'+k0+'"] [data-an="'+t+'"]',anPanel).click();
      var now=$$('[data-step0]',sl).map(function(e){return e.getAttribute('data-step')||'off'}).join();
      var c=cleanClone(sl);injectArt(c);
      var re=$$('[data-step0]',c).map(function(e){return e.getAttribute('data-step')||'off'}).join();
      ok('动画顺序：插画部件调过的顺序，保存再打开还在',!!sl.getAttribute('data-step-map')&&now===re&&g0.getAttribute('data-step')!==k0,'第'+(i+1)+'页 '+re);
      anUndo();ok('动画顺序：插画部件撤销复原',!sl.hasAttribute('data-step-map')&&g0.getAttribute('data-step')===k0);
      sl._anHist=[];anShow(false);setEditing(false);go(0,0);
    });
    q(function(){
      var i=firstIdx(function(s){return anLinked(s)&&anSteps(s).length>=2});
      if(i<0){ok('动画顺序：联动页（本课件没有，跳过）',true);return}
      var sl=slides[i];go(i,0);anShow(true);
      var gb=$$('.an-gb [data-an="up"],.an-gb [data-an="down"],.an-gb [data-an="merge"]',anPanel),sel=$$('.an-sel',anPanel);
      ok('动画顺序：联动页给出提示并锁住原有内容',!$('#anWarn').hidden&&gb.every(function(x){return x.disabled})&&sel.every(function(x){return x.disabled}),'第'+(i+1)+'页');
      var before=$$('[data-step]',sl).map(function(e){return e.getAttribute('data-step')}).join(),m=maxStep(sl);
      insertText();var tb=$('.mbox[data-kind="text"]',sl);
      var r=$$('.an-it',anPanel).filter(function(l){return anItems[+l.getAttribute('data-i')]===tb})[0];
      if(r)$('[data-an="add"]',r).click();
      var after=$$('[data-step]',sl).filter(function(e){return e!==tb}).map(function(e){return e.getAttribute('data-step')}).join();
      ok('动画顺序：联动页仍可安排插入的内容，原有编号不变',tb.getAttribute('data-step')===String(m+1)&&after===before,tb.getAttribute('data-step'));
      tb.parentNode.removeChild(tb);
      var f=$('#anFree');f.click();
      ok('动画顺序：勾选“仍要调整”后解锁',!!sl._anFree&&!$$('.an-gb [data-an="down"]',anPanel)[0].disabled);
      f.click();sl._anHist=[];anShow(false);setEditing(false);go(0,0);
    });
    q(function(){
      if(N0<3){ok('页面管理（页数太少，跳过）',true);return}
      var a=slides[0],b=slides[1];
      $('#tPages').click();ok('页面：打开并显示全部缩略图',!pages.hidden&&$$('.pg-card',pages).length===N0,$$('.pg-card',pages).length);
      pgMove(0,2);ok('页面：调整顺序',slides[0]===b&&slides[1]===a);
      pgMove(1,0);ok('页面：顺序还原',slides[0]===a&&slides[1]===b);
      dupSlide(0);ok('页面：复制',slides.length===N0+1);
      delSlide(1);ok('页面：删除',slides.length===N0);
      undoDel();ok('页面：撤销删除',slides.length===N0+1);
      delSlide(1);
      pgSel=1;pgPaint();$('[data-pg="skip"]',pages).click();ok('页面：隐藏',slides[1].hasAttribute('data-skip'));
      go(0,0);var j=skipTo(1,1);ok('页面：放映时跳过隐藏页',j!==1,'下一页 = '+(j+1));
      pgSel=1;pgPaint();$('[data-pg="skip"]',pages).click();ok('页面：取消隐藏',!slides[1].hasAttribute('data-skip'));
    });
    q(function(){
      newSlide(0);ok('页面：新建空白页并进入编辑',slides.length===N0+1&&slides[1].classList.contains('custom')&&editing&&pages.hidden);
      setEditing(false);delSlide(1);pgClose();go(0,0);
      ok('页面：全部操作后页数复原',slides.length===N0&&slides[0]===firstEl,slides.length);
    });
    q(function(){
      var html=buildDoc(),dd=new DOMParser().parseFromString(html,'text/html');
      ok('保存：页数一致',dd.querySelectorAll('#deck > section.slide').length===slides.length);
      ok('保存：不带运行时界面',!dd.querySelector('[data-gen],#tools,#editbar,#pages,#picker,#ink,#view,[contenteditable]'));
      var bad=Array.prototype.filter.call(dd.querySelectorAll('#deck [class]'),function(e){return /(^|\s)is-/.test(e.getAttribute('class'))});
      ok('保存：不带 is-* 临时状态',!bad.length,bad.length?desc(bad[0]):'');
      ok('保存：样式和脚本都在文件里（可单独传送）',!!dd.getElementById('deck-css')&&!!dd.getElementById('deck-js')&&!dd.querySelector('script[src],link[rel="stylesheet"]'));
      ok('保存：标题与主题',dd.title===document.title&&dd.documentElement.getAttribute('data-theme')===curTheme(),dd.title+' ('+curTheme()+')');
      var f=document.createElement('iframe');f.id='__rt';f.style.cssText='position:fixed;left:0;top:0;width:1280px;height:720px;opacity:0;pointer-events:none';
      f.srcdoc=html;document.body.appendChild(f);
    });
    qWait(function(){var f=$('#__rt');try{return !!(f&&f.contentDocument&&f.contentDocument.querySelectorAll('#tools .tl').length)}catch(e){return false}},'保存的文件能重新打开');
    q(function(){
      var f=$('#__rt'),d2=f.contentDocument;
      ok('保存的文件：工具栏与页数正常',d2.querySelectorAll('#tools .tl').length===10&&d2.querySelectorAll('#deck > .slide').length===slides.length);
      f.parentNode.removeChild(f);markSaved('');
    });

    return new Promise(function(done){
      function run(){
        if(k>=steps.length){done(res);return}
        var s=steps[k++];
        if(s.cond){
          var t0=Date.now();
          (function poll(){
            var v=false;try{v=s.cond()}catch(e){}
            if(v){setTimeout(run,0);return}
            if(Date.now()-t0>s.max){ok(s.name,false,'超时');setTimeout(run,0);return}
            setTimeout(poll,50);
          })();
          return;
        }
        try{s.fn()}catch(e){ok('第 '+k+' 步出错',false,e&&e.message)}
        setTimeout(run,s.wait);
      }
      run();
    });
  }

  window.__t={scan:scan,selftest:selftest,show:show,theme:theme,curTheme:curTheme,ui:ui,rect:rect,doc:function(){return buildDoc()},
    count:function(){return slides.length},titles:function(){return slides.map(function(s){return s.getAttribute('data-title')||''})},
    get cur(){return cur},get step(){return step},get S(){return S},get editing(){return editing},get dirty(){return dirty}};

  var g=function(n){return qs.get?qs.get(n):null};
  var th=g('theme');if(th==='dark'||th==='light')root.setAttribute('data-theme',th);
  var at=g('at');if(at!==null&&slides[cur])go(cur,+at||0);
  var u=g('ui');if(u)setTimeout(function(){ui(u)},60);
})();
