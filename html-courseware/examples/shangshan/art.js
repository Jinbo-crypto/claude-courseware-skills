/* 板桥霜·蓝关雪 · 本课脚本
   插画：封面长卷（scroll）、古道图（map）、早行图（dawn）、蓝关图（pass）、角饰枳花（zhi）、角饰雪山（peak）
   ACT.bell：“听铃铎”按钮；HOOK：带 data-snow 的插画上飘雪（data-snow-heavy="步数"：到这一步雪变大）
   渐变、滤镜、图形部件都放在 DEFS 里，ART 返回的 <svg> 只引用它们——这样页面管理的缩略图也能正常显示。 */
function rnd(seed){var s=seed>>>0;return function(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function n1(v){return Math.round(v*10)/10}
function curve(pts,cont){var d=(cont?'L':'M')+n1(pts[0][0])+' '+n1(pts[0][1]),i;for(i=0;i<pts.length-1;i++){var p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;d+='C'+n1(p1[0]+(p2[0]-p0[0])/6)+' '+n1(p1[1]+(p2[1]-p0[1])/6)+' '+n1(p2[0]-(p3[0]-p1[0])/6)+' '+n1(p2[1]-(p3[1]-p1[1])/6)+' '+n1(p2[0])+' '+n1(p2[1])}return d}
function ridge(x0,x1,base,peaks,seed,step,jit){var r=rnd(seed),pts=[],x,i,h,p,d,k;step=step||24;jit=jit==null?5:jit;for(x=x0;x<=x1+.01;x+=step){h=0;for(i=0;i<peaks.length;i++){p=peaks[i];d=(x-p[0])/p[2];k=d<0?(p[3]||1):(p[4]||1);h=Math.max(h,p[1]*Math.exp(-d*d*k))}pts.push([x,base-h+(r()-.5)*2*jit*(h>10?1:.3)])}return pts}
function hill(pts,bottom){var a=pts[0],b=pts[pts.length-1];return curve(pts)+'L'+n1(b[0])+' '+bottom+'L'+n1(a[0])+' '+bottom+'Z'}
function taper(pts,w0,w1){var L=[],R=[],n=pts.length,i;for(i=0;i<n;i++){var a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.sqrt(dx*dx+dy*dy)||1,w=(w0+(w1-w0)*i/(n-1))/2;L.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]);R.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w])}return curve(L)+curve(R.reverse(),true)+'Z'}
function along(pts,t){var L=0,seg=[],i,dx,dy,l;for(i=1;i<pts.length;i++){dx=pts[i][0]-pts[i-1][0];dy=pts[i][1]-pts[i-1][1];l=Math.sqrt(dx*dx+dy*dy);seg.push(l);L+=l}var d=t*L;for(i=0;i<seg.length;i++){if(d<=seg[i]||i===seg.length-1){var k=seg[i]?Math.min(1,d/seg[i]):0,a=pts[i],b=pts[i+1];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.atan2(b[1]-a[1],b[0]-a[0])]}d-=seg[i]}return[pts[0][0],pts[0][1],0]}
function prints(pts,n,k0,k1,gap,d0,dd,fill,cls){var s='',i;for(i=0;i<n;i++){var p=along(pts,(i+.5)/n),side=(i%2?1:-1)*gap,k=k0+(k1-k0)*i/Math.max(1,n-1),x=p[0]-Math.sin(p[2])*side,y=p[1]+Math.cos(p[2])*side;s+='<use class="'+(cls||'pr')+'" href="#syPrint" x="'+n1(-6*k)+'" y="'+n1(-10*k)+'" width="'+n1(12*k)+'" height="'+n1(20*k)+'" fill="'+fill+'" transform="translate('+n1(x)+' '+n1(y)+') rotate('+n1(p[2]*180/Math.PI+90)+')" style="transition-delay:'+(d0+i*dd).toFixed(2)+'s"/>'}return s}
function crescent(cx,cy,r,fill,rot){return '<path d="M'+cx+' '+(cy-r)+'A'+r+' '+r+' 0 1 0 '+cx+' '+(cy+r)+'A'+n1(r*.74)+' '+r+' 0 1 1 '+cx+' '+(cy-r)+'Z" fill="'+fill+'" transform="rotate('+(rot==null?-28:rot)+' '+cx+' '+cy+')"/>'}
function sparkles(r,n,x0,x1,y0,y1,sz){var s='',i;for(i=0;i<n;i++){var x=x0+r()*(x1-x0),y=y0+r()*(y1-y0),k=(sz||5)*(.6+r()*.8);s+='<path class="spk" d="M'+n1(x)+' '+n1(y-k)+'L'+n1(x+k*.22)+' '+n1(y-k*.22)+'L'+n1(x+k)+' '+n1(y)+'L'+n1(x+k*.22)+' '+n1(y+k*.22)+'L'+n1(x)+' '+n1(y+k)+'L'+n1(x-k*.22)+' '+n1(y+k*.22)+'L'+n1(x-k)+' '+n1(y)+'L'+n1(x-k*.22)+' '+n1(y-k*.22)+'Z" fill="#fff" style="animation-delay:-'+(r()*2.8).toFixed(2)+'s"/>'}return s}
function flower(x,y,R,rot){var s='<g transform="translate('+n1(x)+' '+n1(y)+') rotate('+n1(rot)+')">',i;for(i=0;i<5;i++)s+='<ellipse cx="0" cy="'+n1(-R*.56)+'" rx="'+n1(R*.42)+'" ry="'+n1(R*.6)+'" transform="rotate('+(i*72)+')" fill="#fdfcf7" stroke="#cbc4b4" stroke-width="1.2"/>';return s+'<circle r="'+n1(R*.24)+'" fill="#e7cb6c"/><circle r="'+n1(R*.1)+'" fill="#b98e2e"/></g>'}
/* ---------- 渐变（每幅画一组，id 末尾字母区分） ---------- */
function g_scroll(u){return ''
     +'<radialGradient id="wl'+u+'" gradientUnits="userSpaceOnUse" cx="330" cy="250" r="820"><stop offset="0" stop-color="#5d7fa2" stop-opacity=".52"/><stop offset=".45" stop-color="#8ba5bf" stop-opacity=".26"/><stop offset="1" stop-color="#f4f1ea" stop-opacity="0"/></radialGradient>'
     +'<radialGradient id="wr'+u+'" gradientUnits="userSpaceOnUse" cx="1650" cy="260" r="900"><stop offset="0" stop-color="#737d87" stop-opacity=".5"/><stop offset=".5" stop-color="#9ea5ac" stop-opacity=".24"/><stop offset="1" stop-color="#f4f1ea" stop-opacity="0"/></radialGradient>'
     +'<linearGradient id="wt'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c4e62" stop-opacity=".18"/><stop offset=".5" stop-color="#3c4e62" stop-opacity="0"/></linearGradient>'
     +'<radialGradient id="mg'+u+'" gradientUnits="userSpaceOnUse" cx="300" cy="230" r="180"><stop offset="0" stop-color="#fbf1cf" stop-opacity=".85"/><stop offset="1" stop-color="#fbf1cf" stop-opacity="0"/></radialGradient>'
     +'<linearGradient id="ik'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43515d"/><stop offset=".42" stop-color="#6c7a85" stop-opacity=".78"/><stop offset="1" stop-color="#9aa5ad" stop-opacity="0"/></linearGradient>'
     +'<linearGradient id="ir'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58646f"/><stop offset=".5" stop-color="#848f99" stop-opacity=".72"/><stop offset="1" stop-color="#b3bbc2" stop-opacity="0"/></linearGradient>'
     +'<linearGradient id="sc'+u+'" gradientUnits="userSpaceOnUse" x1="0" y1="430" x2="0" y2="650"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".42" stop-color="#f3f6f8" stop-opacity=".88"/><stop offset="1" stop-color="#f3f6f8" stop-opacity="0"/></linearGradient>'
     +'<linearGradient id="sn'+u+'" gradientUnits="userSpaceOnUse" x1="0" y1="700" x2="0" y2="900"><stop offset="0" stop-color="#fbfcfd"/><stop offset="1" stop-color="#e6eaed"/></linearGradient>'
     +'<linearGradient id="mi'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1ea" stop-opacity="0"/><stop offset=".5" stop-color="#f4f1ea" stop-opacity=".92"/><stop offset="1" stop-color="#f4f1ea" stop-opacity="0"/></linearGradient>'
     +'<linearGradient id="gl'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc8ba"/><stop offset="1" stop-color="#e9e4da"/></linearGradient>'
     +'<linearGradient id="gs'+u+'" gradientUnits="userSpaceOnUse" x1="880" y1="0" x2="1180" y2="0"><stop offset="0" stop-color="#eef1f3" stop-opacity="0"/><stop offset="1" stop-color="#eef1f3"/></linearGradient>'
     +'<linearGradient id="rv'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bac7" stop-opacity="0"/><stop offset=".22" stop-color="#a9bac7" stop-opacity=".85"/><stop offset="1" stop-color="#8fa5b5"/></linearGradient>'}
function g_dawn(u){return ''
     +'<linearGradient id="sk'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b425d"/><stop offset=".42" stop-color="#58769a"/><stop offset=".6" stop-color="#a6b9ca"/><stop offset=".68" stop-color="#c8d3db"/></linearGradient>'
     +'<radialGradient id="mg'+u+'" gradientUnits="userSpaceOnUse" cx="880" cy="112" r="260"><stop offset="0" stop-color="#fbf0cf" stop-opacity=".6"/><stop offset="1" stop-color="#fbf0cf" stop-opacity="0"/></radialGradient>'
     +'<linearGradient id="gr'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e7e8a"/><stop offset="1" stop-color="#52616c"/></linearGradient>'
     +'<linearGradient id="fr'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f7" stop-opacity=".5"/><stop offset="1" stop-color="#ffffff" stop-opacity=".78"/></linearGradient>'}
function g_pass(u){return ''
     +'<linearGradient id="sk'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#737f89"/><stop offset=".55" stop-color="#a7afb6"/><stop offset="1" stop-color="#cfd4d8"/></linearGradient>'
     +'<linearGradient id="ik'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f4b55"/><stop offset=".55" stop-color="#66727c" stop-opacity=".85"/><stop offset="1" stop-color="#97a1a9" stop-opacity=".2"/></linearGradient>'
     +'<linearGradient id="sc'+u+'" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="260"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="#f1f4f6" stop-opacity=".85"/><stop offset="1" stop-color="#f1f4f6" stop-opacity="0"/></linearGradient>'
     +'<linearGradient id="gs'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe4e8"/><stop offset="1" stop-color="#f4f6f8"/></linearGradient>'}
function g_peak(u){return ''
     +'<linearGradient id="ik'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c5863"/><stop offset=".55" stop-color="#7a858f" stop-opacity=".6"/><stop offset="1" stop-color="#a7b0b8" stop-opacity="0"/></linearGradient>'
     +'<linearGradient id="sn'+u+'" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="190"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".5" stop-color="#f1f4f6" stop-opacity=".8"/><stop offset="1" stop-color="#f1f4f6" stop-opacity="0"/></linearGradient>'}
function g_zhi(u){return '<radialGradient id="mg'+u+'" gradientUnits="userSpaceOnUse" cx="118" cy="74" r="90"><stop offset="0" stop-color="#fbf1cf" stop-opacity=".9"/><stop offset="1" stop-color="#fbf1cf" stop-opacity="0"/></radialGradient>'}
/* ---------- 共用定义：滤镜、渐变、图形部件 ---------- */
var DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
+'<filter id="fSoft" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>'
+'<filter id="fInk" x="-4%" y="-8%" width="108%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.03" numOctaves="3" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.1 1.32" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter>'
+'<filter id="fCloud" x="-12%" y="-50%" width="124%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.035" numOctaves="3" seed="11" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="30" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="4"/></filter>'
+'<symbol id="syPrint" viewBox="-6 -10 12 20"><path d="M0-9C3.4-9 4.6-4.6 4 0C3.4 4.4 2.6 9 0 9C-2.6 9-3.4 4.4-4 0C-4.6-4.6-3.4-9 0-9Z"/></symbol>'
+'<symbol id="syHut" viewBox="0 0 290 190" overflow="visible">'
  +'<path d="M24 92Q140 26 256 92L242 104Q140 50 38 104Z" fill="#665a48"/>'
  +'<path d="M6 96C42 74 80 44 140 32C200 44 238 74 274 96C258 104 248 108 234 108C198 86 176 78 140 76C104 78 82 86 46 108C32 108 22 104 6 96Z" fill="#8a7a5c"/>'
  +'<path d="M26 98L50 70M56 102L78 60M88 94L104 48M118 88L128 40M152 88L146 40M182 92L166 48M214 100L194 60M244 98L222 70" stroke="#62533c" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>'
  +'<path d="M98 42Q140 22 182 42" stroke="#54462f" stroke-width="7" fill="none" stroke-linecap="round"/>'
  +'<rect x="48" y="104" width="184" height="78" fill="#dcd3c1"/>'
  +'<path d="M48 104H232M48 182H232M48 104V182M232 104V182" stroke="#76684f" stroke-width="3"/>'
  +'<rect x="122" y="128" width="40" height="54" fill="#4a3f32"/>'
  +'<rect class="win" x="68" y="122" width="36" height="28" fill="#f2c56a"/><path d="M68 122h36v28H68zM86 122v28M68 136h36" stroke="#76684f" stroke-width="2" fill="none"/>'
  +'<rect x="182" y="122" width="32" height="28" fill="#e9c47a" opacity=".9"/><path d="M182 122h32v28h-32zM198 122v28" stroke="#76684f" stroke-width="2" fill="none"/>'
  +'<path d="M262 24V186" stroke="#54462f" stroke-width="4.5" stroke-linecap="round"/><path d="M262 32H292" stroke="#54462f" stroke-width="3.5"/>'
  +'<path d="M268 34H290V92L279 85L268 92Z" fill="#a8473a"/>'
+'</symbol>'
+'<symbol id="syBridge" viewBox="0 0 340 100" overflow="visible">'
  +'<path d="M34 46V98M86 38V98M254 38V98M306 46V98" stroke="#55442f" stroke-width="7" stroke-linecap="round"/>'
  +'<path d="M0 48Q170 18 340 48L340 60Q170 30 0 60Z" fill="#87704f"/>'
  +(function(){var s='',x,t,y;for(x=22;x<340;x+=24){t=x/340;y=48-60*t*(1-t);s+='M'+x+' '+n1(y+1)+'V'+n1(y+11)}return '<path d="'+s+'" stroke="#5f4c36" stroke-width="2" opacity=".75"/>'})()
+'</symbol>'
+'<symbol id="syHutFrost" viewBox="0 0 290 190" overflow="visible"><path d="M6 96C42 74 80 44 140 32C200 44 238 74 274 96C258 104 248 108 234 108C198 86 176 78 140 76C104 78 82 86 46 108C32 108 22 104 6 96Z" fill="#f4f8fb" opacity=".8"/><path d="M98 42Q140 22 182 42" stroke="#fbfdfe" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M48 104H232" stroke="#f4f8fb" stroke-width="4"/></symbol>'
+'<symbol id="syBridgeFrost" viewBox="0 0 340 100" overflow="visible"><path d="M0 48Q170 18 340 48L340 55Q170 25 0 55Z" fill="#f3f7fa"/></symbol>'
+'<symbol id="syGate" viewBox="0 0 230 200" overflow="visible">'
  +'<path d="M8 198L30 106H200L222 198Z" fill="#6a6158"/>'
  +'<path d="M20 172H210M24 146H206M28 124H202" stroke="#564d45" stroke-width="2.2" opacity=".6"/>'
  +'<path d="M92 198V156Q115 126 138 156V198Z" fill="#26211e"/>'
  +'<rect x="56" y="68" width="118" height="40" fill="#72563f"/><path d="M64 68V108M90 68V108M115 68V108M140 68V108M166 68V108" stroke="#4a372a" stroke-width="3"/>'
  +'<path d="M20 72Q42 68 58 54L172 54Q188 68 210 72Q188 64 170 42L60 42Q42 64 20 72Z" fill="#322e2a"/>'
  +'<path d="M60 42Q115 26 170 42" stroke="#322e2a" stroke-width="7" fill="none"/>'
  +'<path d="M24 70Q44 64 60 52Q115 36 170 52Q186 64 206 70Q186 62 168 48Q115 38 62 48Q46 62 24 70Z" fill="#f6f8fa"/>'
  +'<path d="M58 44Q115 28 172 44Q115 34 58 44Z" fill="#fbfcfd"/>'
  +'<path d="M28 108H202L196 100H34Z" fill="#f3f5f7"/>'
  +'<path d="M115 28V8" stroke="#322e2a" stroke-width="3"/><path d="M115 8L134 13L115 19Z" fill="#a8473a"/>'
+'</symbol>'
+'<symbol id="syRider" viewBox="0 0 180 160" overflow="visible">'
  +'<path d="M52 70C38 76 34 94 38 118" stroke="#26292c" stroke-width="6" fill="none" stroke-linecap="round"/>'
  +'<path d="M66 96L60 140M76 98L80 140M120 96L124 140M112 98L108 140" stroke="#26292c" stroke-width="6.5" stroke-linecap="round"/>'
  +'<path d="M50 80C48 62 64 54 92 54C114 54 128 60 132 72C136 84 128 96 110 98L68 98C56 98 50 92 50 80Z" fill="#26292c"/>'
  +'<path d="M120 64C130 54 142 56 148 66C154 76 160 90 164 102C166 110 160 114 154 110C148 102 142 94 134 88C126 82 120 78 116 74Z" fill="#26292c"/>'
  +'<path d="M142 58L148 46L151 60Z" fill="#26292c"/>'
  +'<path d="M80 64C78 42 88 30 100 30C112 30 118 42 116 60C122 70 122 86 112 94L82 94C72 86 72 72 80 64Z" fill="#a9592a"/>'
  +'<path d="M100 36C106 48 106 72 100 92" stroke="#6e3010" stroke-width="3" fill="none" opacity=".55"/>'
  +'<path d="M112 48C120 56 126 62 134 66" stroke="#a9592a" stroke-width="7" stroke-linecap="round" fill="none"/>'
  +'<circle cx="100" cy="21" r="9.5" fill="#e6d4ba"/>'
  +'<path d="M89 19C89 8 111 8 111 19Z" fill="#1f1f1f"/><path d="M90 14C96 9 104 9 110 14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'
  +'<path d="M96 27L100 35L104 27Z" fill="#333"/>'
  +'<path d="M84 46C90 42 96 41 100 42" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9"/>'
+'</symbol>'
+'<symbol id="syRooster" viewBox="0 0 100 100" overflow="visible">'
  +'<path d="M30 58C16 50 10 34 18 20C22 34 28 42 38 46Z" fill="#2c2c2c"/><path d="M34 62C18 62 8 50 8 40C16 50 26 54 40 54Z" fill="#3a3a3a"/>'
  +'<path d="M32 56C30 42 42 34 56 36C62 26 70 22 76 26C80 28 82 32 80 36L89 38L80 42C80 52 74 62 62 66C52 72 40 70 32 56Z" fill="#2f2f2f"/>'
  +'<path d="M70 24C70 18 74 16 76 20C78 15 82 17 80 24Z" fill="#bd3428"/><path d="M80 42C82 48 78 50 76 46Z" fill="#bd3428"/>'
  +'<circle cx="75" cy="30" r="1.7" fill="#f0e6d0"/>'
  +'<path d="M52 68L50 86M60 68L62 86M44 86H54M58 86H68" stroke="#2f2f2f" stroke-width="3" stroke-linecap="round"/>'
+'</symbol>'
+'<symbol id="syPine" viewBox="0 0 60 120" overflow="visible">'
  +'<path d="M30 120V96" stroke="#3b342e" stroke-width="5"/>'
  +'<path d="M30 6L50 42H40L56 70H44L60 98H0L16 70H4L20 42H10Z" fill="#3f4a46"/>'
  +'<path d="M30 6L40 24L33 22L30 28L26 21L20 24ZM20 42L30 36L40 42L36 46L30 42L24 47ZM16 70L30 62L44 70L38 74L30 70L22 75ZM4 98L30 88L56 98L46 101L30 96L14 101Z" fill="#f6f8fa"/>'
+'</symbol>'
+g_scroll('S')+g_dawn('D')+g_pass('P')+g_zhi('Z')+g_peak('K')
+'</defs></svg>';
/* ---------- 插画 ---------- */
var ART={
  /* 封面长卷：左边商山的拂晓与寒霜，右边蓝关的风雪 */
  scroll:function(){
    var u='S',r=rnd(5);
    var far=ridge(-40,1960,650,[[120,110,160],[420,190,180],[760,120,170],[1100,160,190],[1440,220,200],[1760,170,170]],11,26,4);
    var lm=ridge(-40,1000,800,[[30,300,105,1.4,1],[270,220,140],[530,160,150],[800,90,130]],23,20,6);
    var rm=ridge(900,1960,790,[[1050,150,110],[1300,350,150,1,1.3],[1610,300,140],[1880,250,120]],37,20,6);
    var ln=ridge(-40,800,905,[[70,150,150],[340,100,170],[660,50,140]],41,18,4);
    var rn=ridge(960,1960,900,[[1180,70,180],[1560,190,170],[1880,130,150]],53,18,4);
    var lb=[[712,782],[706,826],[684,872],[648,920],[624,968],[606,1024],[566,1092]],rb=[[728,782],[730,826],[748,872],[796,920],[834,968],[862,1024],[904,1092]];
    var road=[[870,912],[1000,896],[1150,862],[1300,834],[1460,806],[1600,786]];
    var bridgeTop=[[586,918],[640,909],[700,904],[760,904],[820,909],[868,918]];
    return '<svg data-gen focusable="false" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
     +'<rect width="1920" height="1080" fill="url(#wt'+u+')"/>'
     +'<rect width="1920" height="1080" fill="url(#wl'+u+')"/>'
     +'<rect width="1920" height="1080" fill="url(#wr'+u+')"/>'
     +'<circle cx="300" cy="230" r="180" fill="url(#mg'+u+')"/>'+crescent(300,230,42,'#f5e7bd')
     +'<path d="'+hill(far,1080)+'" fill="#9aa8b3" opacity=".55" filter="url(#fSoft)"/>'
     +'<path d="'+hill(lm,1080)+'" fill="url(#ik'+u+')" filter="url(#fInk)"/>'
     +'<path d="'+hill(rm,1080)+'" fill="url(#ir'+u+')" filter="url(#fInk)"/>'
     +'<path d="'+hill(rm,1080)+'" fill="url(#sc'+u+')"/>'
     +'<g filter="url(#fCloud)" opacity=".95"><ellipse cx="1180" cy="560" rx="260" ry="34" fill="#f6f7f8"/><ellipse cx="1480" cy="540" rx="300" ry="40" fill="#f3f5f6"/><ellipse cx="1800" cy="566" rx="240" ry="32" fill="#f6f7f8"/><ellipse cx="1400" cy="590" rx="420" ry="22" fill="#e2e6e9"/></g>'
     +'<rect y="600" width="1920" height="190" fill="url(#mi'+u+')"/>'
     +'<path d="'+hill(ln,1080)+'" fill="url(#ik'+u+')" opacity=".7"/>'
     +'<path d="'+hill(rn,1080)+'" fill="url(#sn'+u+')"/>'
     +'<path d="M-10 868C200 848 420 878 640 862C800 852 900 868 1000 878C1060 884 1120 884 1200 878V1090H-10Z" fill="url(#gl'+u+')"/>'
     +'<path d="M880 884C1200 862 1500 884 1930 852V1090H880Z" fill="url(#gs'+u+')"/>'
     +'<path d="M1240 940C1400 926 1560 934 1700 918M1100 1000C1300 984 1500 994 1760 972" stroke="#d5dce1" stroke-width="3" fill="none" stroke-linecap="round"/>'
     +'<path d="'+curve(road)+'" stroke="#cdc6b8" stroke-width="20" fill="none" stroke-linecap="round" opacity=".85"/>'
     +'<path d="'+curve(lb)+curve(rb.slice().reverse(),true)+'Z" fill="url(#rv'+u+')"/>'
     +'<path d="M708 836q8 4 16 0M688 882q14 6 28 0M660 944q20 7 40 0M640 996q24 8 48 0M612 1050q28 8 56 0" stroke="#e8eef2" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>'
     +'<use href="#syBridge" x="570" y="878" width="300" height="88"/>'
     +'<use href="#syBridgeFrost" x="570" y="878" width="300" height="88"/>'
     +prints(bridgeTop,7,.6,.6,3,0,0,'#7b8792','pp')
     +'<use href="#syHut" x="88" y="640" width="310" height="203"/>'
     +'<use href="#syHutFrost" x="88" y="640" width="310" height="203" opacity=".7"/>'
     +'<use href="#syRooster" x="214" y="604" width="46" height="46"/>'
     +'<g transform="translate(906 806) scale(.82)"><path d="M6 26L30 10L54 26Q30 30 6 26Z" fill="#33383d"/><path d="M20 28H40L46 80H14Z" fill="#4c5661"/><circle cx="16" cy="44" r="9" fill="#87704f"/><path d="M24 80L20 98M36 80L42 96" stroke="#33383d" stroke-width="4" stroke-linecap="round"/><path d="M44 40L54 98" stroke="#5f4c36" stroke-width="3"/></g>'
     +'<use href="#syPine" x="1470" y="712" width="40" height="80"/><use href="#syPine" x="1712" y="690" width="50" height="100"/><use href="#syPine" x="1772" y="716" width="38" height="76"/>'
     +'<use href="#syGate" x="1556" y="620" width="200" height="174"/>'
     +'<path d="M1500 806C1540 780 1600 774 1650 790C1690 776 1740 780 1770 800Z" fill="#fbfcfd"/>'
     +'<use href="#syRider" x="1320" y="690" width="170" height="151"/>'
     +sparkles(r,26,40,940,880,1060,5)
     +'</svg>'},

  /* 古道示意图：viewBox 1040×746，按原大显示，地名都不小于 42 */
  map:function(){
    var r=rnd(29),i,j,mt='',avoid=[[380,292],[560,382],[720,470],[190,168],[244,214],[520,300],[700,320],[880,690]];
    for(j=0;j<4;j++)for(i=0;i<12;i++){
      var x=70+i*66+(j%2)*33+(r()-.5)*20,y=268+j*44+i*13+(r()-.5)*14,h=22+r()*22,w=18+r()*12,bad=false;
      if(x>850)continue;
      avoid.forEach(function(a){if(Math.abs(a[0]-x)<60&&Math.abs(a[1]-y)<50)bad=true});
      if(bad)continue;
      mt+='<path d="M'+n1(x-w)+' '+n1(y)+'Q'+n1(x-w*.35)+' '+n1(y-h*.7)+' '+n1(x)+' '+n1(y-h)+'Q'+n1(x+w*.3)+' '+n1(y-h*.6)+' '+n1(x+w)+' '+n1(y)+'" fill="rgba(90,104,114,.12)" stroke="#6f7a83" stroke-width="2.4" stroke-linejoin="round"/>';
    }
    function city(x,y){return '<g transform="translate('+x+' '+y+')"><circle r="34" fill="#f0ece2" opacity=".9"/><rect x="-22" y="-12" width="44" height="28" fill="#ece5d6" stroke="#4a4540" stroke-width="3"/><path d="M-22-12v-7h8v7M-4-12v-7h8v7M14-12v-7h8v7" stroke="#4a4540" stroke-width="3" fill="#ece5d6"/><path d="M-6 16v-10h12v10" fill="#4a4540"/></g>'}
    function gate(x,y){return '<g transform="translate('+x+' '+y+')"><circle r="30" fill="#f0ece2" opacity=".9"/><rect x="-16" y="-10" width="32" height="24" fill="#ece5d6" stroke="#4a4540" stroke-width="3"/><path d="M-6 14v-8a6 6 0 0 1 12 0v8" fill="#4a4540"/><path d="M-22-10h44l-7-9h-30z" fill="#4a4540"/></g>'}
    function lab(x,y,t,sz,anc,col){return '<text x="'+x+'" y="'+y+'" font-size="'+(sz||44)+'" text-anchor="'+(anc||'start')+'" fill="'+(col||'#2f3338')+'" font-family="STKaiti,KaiTi,serif" paint-order="stroke" stroke="#f0ece2" stroke-width="9" stroke-linejoin="round">'+t+'</text>'}
    var han='M190 168C260 220 330 262 380 292C450 330 500 360 560 382C620 405 680 440 720 470C750 500 772 540 788 590';
    var wen='M244 214C300 250 340 284 372 304C440 344 494 372 552 396C612 420 672 456 712 484C780 522 860 550 930 562';
    return '<svg data-gen focusable="false" viewBox="0 0 1040 746" aria-hidden="true">'
     +'<path d="M20 112C180 92 330 128 500 106C640 88 780 112 1030 90" stroke="#a9bfcf" stroke-width="5" fill="none" stroke-linecap="round"/>'+lab(560,80,'渭水',42,'start','#5d7f98')
     +mt
     +'<text x="70" y="500" font-size="110" fill="rgba(70,80,88,.15)" font-family="STXingkai,STKaiti,KaiTi,serif" letter-spacing="30">秦岭</text>'
     +'<g class="sx" data-step="1" data-label="韩愈贬谪路线"><path class="rt" pathLength="1" d="'+han+'" stroke="#a9592a" stroke-width="9" fill="none" stroke-linecap="round"/>'
       +'<g class="late"><path d="M788 590C800 630 812 664 826 700" stroke="#a9592a" stroke-width="7" fill="none" stroke-dasharray="12 12" stroke-linecap="round"/><path d="M834 726L815 703L840 698Z" fill="#a9592a"/>'
       +lab(852,724,'往潮州',44,'start','#7d3a14')
       +'<g transform="translate(424 214)" stroke="#6b7780" stroke-width="3.6" stroke-linecap="round"><path d="M0-17V17M-15-8.5L15 8.5M-15 8.5L15-8.5"/></g>'+lab(450,230,'雪拥蓝关',42,'start','#7d3a14')+'</g></g>'
     +'<g class="sx" data-step="2" data-label="温庭筠行旅路线"><path class="rt" pathLength="1" d="'+wen+'" stroke="#3b6d98" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="1 1"/>'
       +'<g class="late">'+crescent(640,300,15,'#d4a23a',-20)+lab(666,314,'鸡声茅店月',42,'start','#214769')+'</g></g>'
     +city(190,168)+lab(122,128,'长安',46)
     +'<circle cx="244" cy="214" r="9" fill="#4a4540"/>'+lab(226,268,'杜陵',42,'end','#4a4540')
     +gate(380,292)+lab(312,354,'蓝关',46)
     +'<g transform="translate(560 382)"><circle r="32" fill="#f0ece2" opacity=".9"/><path d="M-24 14L-6-16L4-2L12-12L26 14Z" fill="#5f6b74"/><path d="M-6-16L-1-8L-10-6ZM12-12L16-5L8-4Z" fill="#fff"/></g>'+lab(496,450,'商山',46)
     +gate(720,470)+lab(662,534,'武关',46)
     +city(930,562)+lab(930,630,'襄阳',46,'middle')
     +'<g transform="translate(986 70)"><path d="M0 26V-20M0-28L-10-8H10Z" stroke="#4a4540" stroke-width="3" fill="#4a4540"/>'+lab(-21,74,'北',42,'start','#4a4540')+'</g>'
     +'</svg>'},

  /* 颔联：六个名词，一幅画 */
  dawn:function(){
    var u='D',r=rnd(91);
    var far=ridge(-20,1080,402,[[100,110,120],[330,165,150],[600,118,140],[860,172,160],[1040,120,120]],5,20,3);
    var near=ridge(-20,1080,442,[[40,62,120],[250,40,140],[700,72,150],[990,52,140]],9,20,3);
    var ground='M0 432C180 426 360 442 540 436C720 430 900 442 1060 434V640H0Z';
    var lb=[[690,434],[672,470],[640,510],[604,555],[566,600],[528,644]],rb=[[712,434],[734,470],[762,510],[792,555],[824,600],[858,644]];
    var path1=[[226,496],[300,500],[380,508],[460,514],[540,516],[586,512]],path2=[[842,510],[900,506],[960,500],[1040,494]];
    var deck=[[596,505],[640,499],[690,496],[740,496],[790,499],[826,505]];
    return '<svg data-gen focusable="false" viewBox="0 0 1060 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
     +'<rect width="1060" height="640" fill="url(#sk'+u+')"/>'
     +'<g fill="#e8eef5"><circle cx="120" cy="60" r="1.8" opacity=".8"/><circle cx="260" cy="110" r="1.4" opacity=".6"/><circle cx="420" cy="48" r="1.6" opacity=".7"/><circle cx="560" cy="96" r="1.2" opacity=".5"/><circle cx="690" cy="40" r="1.5" opacity=".6"/></g>'
     +'<g class="sx g-moon" data-step="3" data-label="月亮"><circle cx="880" cy="112" r="260" fill="url(#mg'+u+')"/>'+crescent(880,112,36,'#f6e9c2')+'</g>'
     +'<path d="'+hill(far,640)+'" fill="#4f667b" opacity=".92"/>'
     +'<path d="'+hill(near,640)+'" fill="#3b4f62"/>'
     +'<path d="'+ground+'" fill="url(#gr'+u+')"/>'
     +'<path d="'+curve(path1)+'" stroke="#7f8f9a" stroke-width="22" fill="none" stroke-linecap="round" opacity=".7"/><path d="'+curve(path2)+'" stroke="#7f8f9a" stroke-width="18" fill="none" stroke-linecap="round" opacity=".7"/>'
     +'<g class="sx g-frost" data-step="6" data-label="满地白霜"><path d="'+ground+'" fill="url(#fr'+u+')"/>'+sparkles(r,34,30,1040,452,630,6)+'</g>'
     +'<path d="'+curve(lb)+curve(rb.slice().reverse(),true)+'Z" fill="#3c556a"/>'
     +'<path d="M684 456h30M668 486h44M650 520h62M626 560h80M600 604h100" stroke="#8ea6b9" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>'
     +'<g class="sx g-moon" data-step="3" data-label="月光"><path d="M716 470h36M700 500h58M688 534h72M676 568h84" stroke="#f3e6bf" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>'
     +'<g class="sx g-steps" data-step="4" data-label="人迹">'+prints(path1,8,.62,.8,4,0,.18,'rgba(38,50,62,.72)')+prints(path2,4,.66,.58,3.5,1.85,.18,'rgba(38,50,62,.72)')+'</g>'
     +'<g class="sx g-bridge" data-step="5" data-label="板桥"><use href="#syBridge" x="575" y="470" width="260" height="76"/>'
       +'<use class="bf" href="#syBridgeFrost" x="575" y="470" width="260" height="76"/>'
       +'<g class="bp">'+prints(deck,6,.55,.55,3,1.45,.12,'rgba(38,50,62,.75)')+'</g></g>'
     +'<g class="sx g-hut" data-step="2" data-label="茅店"><use href="#syHut" x="40" y="250" width="326" height="214"/>'
       +'<use class="hf" href="#syHutFrost" x="40" y="250" width="326" height="214"/></g>'
     +'<g class="sx g-rooster" data-step="1" data-label="鸡声"><path d="M378 500V448M428 500V446M478 500V448M370 452H486M370 470H486M370 488H486" stroke="#4b3f31" stroke-width="5" stroke-linecap="round"/>'
       +'<use href="#syRooster" x="392" y="372" width="90" height="90"/>'
       +'<g class="crow" fill="none" stroke="#f3e6bf" stroke-width="4" stroke-linecap="round"><path d="M482 398Q492 409 482 420"/><path d="M494 390Q510 409 494 428"/><path d="M506 382Q528 409 506 436"/></g></g>'
     +'</svg>'},

  /* 颈联：回望秦岭，前望蓝关 */
  pass:function(){
    var u='P';
    var far=ridge(-20,1680,255,[[120,90,120],[380,140,140],[640,110,140],[980,150,160],[1300,120,150],[1560,160,150]],21,22,3);
    var lm=ridge(-20,940,330,[[50,175,90,1,1.4],[330,235,120,1.2,1],[580,190,120],[830,120,110]],31,18,5);
    var cl=ridge(1110,1420,345,[[1250,250,90,1.6,1.3],[1350,170,60]],43,12,4);
    var cr2=ridge(1540,1690,345,[[1640,280,80,1.4,1.6]],47,12,4);
    return '<svg data-gen focusable="false" viewBox="0 0 1660 410" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
     +'<rect width="1660" height="410" fill="url(#sk'+u+')"/>'
     +'<path d="'+hill(far,410)+'" fill="#8e98a1" opacity=".85" filter="url(#fSoft)"/>'
     +'<path d="M128 262V246h16v-8h10v8h36v-12h14v12h36v-8h10v8h30v16Z" fill="#6f7a84"/>'
     +'<text x="196" y="222" font-size="44" text-anchor="middle" fill="#4d565f" font-family="STKaiti,KaiTi,serif">长安</text>'
     +'<path d="'+hill(lm,410)+'" fill="url(#ik'+u+')" filter="url(#fInk)"/>'
     +'<path d="'+hill(lm,410)+'" fill="url(#sc'+u+')"/>'
     +'<text x="470" y="318" font-size="52" fill="rgba(255,255,255,.6)" font-family="STXingkai,STKaiti,KaiTi,serif" letter-spacing="20">秦岭</text>'
     +'<g class="sx" data-step="1" data-label="云横秦岭"><g class="cloud" filter="url(#fCloud)"><ellipse cx="170" cy="214" rx="210" ry="46" fill="#f2f4f5"/><ellipse cx="430" cy="186" rx="240" ry="54" fill="#eef1f3"/><ellipse cx="600" cy="222" rx="130" ry="36" fill="#f2f4f5"/><ellipse cx="320" cy="252" rx="300" ry="30" fill="#dde2e6"/><ellipse cx="560" cy="156" rx="130" ry="30" fill="#f6f7f8"/><ellipse cx="80" cy="170" rx="140" ry="30" fill="#eef1f3"/></g></g>'
     +'<path d="M0 330C260 318 520 340 780 330C1040 320 1300 338 1660 320V410H0Z" fill="url(#gs'+u+')"/>'
     +'<path d="M480 410C680 380 860 362 1000 352C1150 342 1300 334 1440 324" stroke="#cfd5da" stroke-width="22" fill="none" stroke-linecap="round"/>'
     +'<path d="'+hill(cl,410)+'" fill="url(#ik'+u+')" filter="url(#fInk)"/><path d="'+hill(cl,410)+'" fill="url(#sc'+u+')"/>'
     +'<path d="'+hill(cr2,410)+'" fill="url(#ik'+u+')" filter="url(#fInk)"/><path d="'+hill(cr2,410)+'" fill="url(#sc'+u+')"/>'
     +'<use href="#syPine" x="1170" y="262" width="36" height="72"/><use href="#syPine" x="1214" y="276" width="30" height="60"/><use href="#syPine" x="1584" y="246" width="40" height="80"/>'
     +'<use href="#syGate" x="1358" y="152" width="200" height="174"/>'
     +'<text x="1458" y="134" font-size="46" text-anchor="middle" fill="#2f3338" font-family="STKaiti,KaiTi,serif" paint-order="stroke" stroke="#e6eaed" stroke-width="6">蓝关</text>'
     +'<g class="sx" data-step="2" data-label="雪拥蓝关"><g class="drift"><path d="M930 410C990 366 1060 352 1120 368C1180 346 1250 332 1330 338C1380 320 1450 318 1520 332C1580 320 1630 324 1660 332V410Z" fill="#f8fafb"/><path d="M1000 380C1060 366 1110 368 1150 378M1240 360C1300 350 1350 352 1390 360M1450 344C1500 338 1550 340 1590 348" stroke="#c9d1d7" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M1446 330C1452 300 1486 294 1500 314C1506 300 1520 304 1522 330Z" fill="#f8fafb"/></g></g>'
     +'<use href="#syRider" x="742" y="198" width="180" height="160"/>'
     +'</svg>'},

  /* 角饰：枳花与残月 */
  zhi:function(){
    var u='Z',r=rnd(17),i,s='';
    var main=[[452,-8],[404,22],[350,56],[294,92],[236,130],[172,170],[110,212],[70,244]];
    var tw=[[[352,56],[340,30],[338,6]],[[236,130],[222,154],[220,180]],[[172,170],[150,158],[126,140]],[[294,92],[300,118],[316,140]]];
    
    s+='<circle cx="118" cy="74" r="90" fill="url(#mg'+u+')"/>'+crescent(118,74,30,'#ecd79f');
    s+='<path d="'+taper(main,11,3)+'" fill="#3a3531"/>';
    tw.forEach(function(t){s+='<path d="'+taper(t,5,2)+'" fill="#3a3531"/>'});
    for(i=1;i<main.length-1;i++){var a=main[i-1],b=main[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.sqrt(dx*dx+dy*dy),sd=i%2?1:-1,p=main[i];s+='<path d="M'+n1(p[0])+' '+n1(p[1])+'L'+n1(p[0]-dy/l*15*sd+dx/l*5)+' '+n1(p[1]+dx/l*15*sd+dy/l*5)+'" stroke="#3a3531" stroke-width="2.6" stroke-linecap="round"/>'}
    [[300,84,20,10],[256,112,17,40],[208,150,22,-14],[148,190,18,22],[338,10,15,30],[222,182,16,-30],[124,138,16,8],[92,222,19,-20],[318,142,14,12],[382,38,15,-6]].forEach(function(f){s+=flower(f[0],f[1],f[2],f[3])});
    [[270,96],[186,162],[352,30],[108,230]].forEach(function(b){s+='<circle cx="'+b[0]+'" cy="'+b[1]+'" r="5" fill="#f7f4ea" stroke="#cbc4b4" stroke-width="1.2"/>'});
    return '<svg data-gen focusable="false" viewBox="0 0 440 300" aria-hidden="true">'+s+'</svg>'},

  /* 角饰：雪山 */
  peak:function(){
    var u='K',r=rnd(61),i,s='';
    var m1=ridge(40,620,300,[[330,250,110,1,1.2],[470,190,80],[170,150,90]],61,14,4);
    var m2=ridge(150,620,300,[[430,150,90],[560,130,70]],67,14,3);
    for(i=0;i<22;i++){var x=20+r()*520,y=10+r()*270,rr=1.6+r()*2.6;s+='<circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+n1(rr+1)+'" fill="rgba(110,120,130,.28)"/><circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+n1(rr)+'" fill="#fff"/>'}
    return '<svg data-gen focusable="false" viewBox="0 0 560 300" aria-hidden="true">'
     +'<path d="'+hill(m2,300)+'" fill="url(#ik'+u+')" opacity=".55"/>'
     +'<path d="'+hill(m1,300)+'" fill="url(#ik'+u+')" filter="url(#fInk)"/>'
     +'<path d="'+hill(m1,300)+'" fill="url(#sn'+u+')"/>'+s+'</svg>'}
};
/* ---------- 飘雪（canvas 带 data-gen：保存时去掉，打开时重建） ---------- */
function still(){var d=document.documentElement;return d.classList.contains('reveal-all')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function makeSnow(host,dens){
  var cv=document.createElement('canvas');cv.className='snow-cv';cv.setAttribute('data-gen','');host.appendChild(cv);
  var ctx=cv.getContext('2d'),W=0,H=0,dpr=1,raf=0,run=false,fl=[],api;
  function size(){W=host.offsetWidth;H=host.offsetHeight;if(!W||!H)return;var sc=(host.getBoundingClientRect().width/W)||1;dpr=Math.min(2,(window.devicePixelRatio||1)*sc);cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr))}
  function spawn(f,any){f.x=Math.random()*(W+80)-40;f.y=any?Math.random()*H:-10-Math.random()*60;f.r=1+Math.random()*2.8;f.v=.45+f.r*.32+Math.random()*.35;f.ph=Math.random()*6.283;f.sw=.3+Math.random()*.8;f.a=.6+Math.random()*.4;return f}
  function draw(move){
    var want=Math.round(dens*(api.heavy?2.4:1)),sp=api.heavy?1.5:1,i,f;
    while(fl.length<want)fl.push(spawn({},true));
    if(fl.length>want)fl.length=want;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    for(i=0;i<fl.length;i++){
      f=fl[i];
      if(move){f.y+=f.v*sp;f.ph+=.021;f.x+=Math.sin(f.ph)*f.sw*.7+.22*sp}
      if(f.y>H+12||f.x>W+40){spawn(f,false);continue}
      ctx.globalAlpha=f.a*.42;ctx.fillStyle='#6e7882';ctx.beginPath();ctx.arc(f.x,f.y,f.r+.9,0,6.2832);ctx.fill();
      ctx.globalAlpha=f.a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.2832);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function loop(){if(!run)return;draw(true);raf=requestAnimationFrame(loop)}
  api={heavy:false,cv:cv,
    start:function(){size();if(still()){draw(false);return}if(run)return;run=true;raf=requestAnimationFrame(loop)},
    stop:function(){run=false;cancelAnimationFrame(raf)},
    resize:function(){size();if(still())draw(false)}};
  return api;
}
function snows(sl){return Array.prototype.slice.call(sl.querySelectorAll('[data-snow]'))}
var HOOK={
  init:function(sl){snows(sl).forEach(function(h){if(!h._snow||!h.contains(h._snow.cv))h._snow=makeSnow(h,+h.getAttribute('data-snow')||80)})},
  enter:function(sl){snows(sl).forEach(function(h){if(h._snow)h._snow.start()})},
  leave:function(sl){snows(sl).forEach(function(h){if(h._snow)h._snow.stop()})},
  update:function(sl){snows(sl).forEach(function(h){
    var k=h.getAttribute('data-snow-heavy');if(!h._snow||!k)return;
    h._snow.heavy=Array.prototype.some.call(sl.querySelectorAll('[data-step="'+k+'"]'),function(e){return e.classList.contains('is-on')});
  })}
};
window.addEventListener('resize',function(){Array.prototype.forEach.call(document.querySelectorAll('.slide.is-active [data-snow]'),function(h){if(h._snow)h._snow.resize()})});
/* ---------- 听铃铎：用声音合成一串驿铃声，不需要音频文件 ---------- */
var actx=null;
function unlockAudio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}}
function tone(f,t,peak,dur){var o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur+.05)}
function bell(){
  unlockAudio();if(!actx)return;
  try{
    var t0=actx.currentTime+.04,P=[[1,.3,2.4],[2.02,.1,1.5],[2.74,.15,1.3],[4.1,.07,.9],[5.43,.05,.7],[6.8,.03,.5]];
    [[0,1],[.46,.7],[1.02,.85],[1.62,.55],[2.3,.4]].forEach(function(h){var b=560*(1+(Math.random()-.5)*.012);P.forEach(function(p){tone(b*p[0],t0+h[0],p[1]*h[1]*.7,p[2])})});
  }catch(e){}
}
var ACT={bell:function(){bell()}};
