/* 本课插画（可选）。页面上写 <div class="art" data-art="名字"></div>，这里的 ART['名字'] 返回一段 SVG。
   svg() 生成的 <svg> 带 data-gen：保存课件时自动去掉、打开时重新画，文件里只存这份代码。
   颜色优先复用 currentColor 或本课对应主题的 CSS 变量；插画里的字也不小于 40px（按舞台上的实际大小算）。 */
function svg(vb,inner,par){return '<svg data-gen viewBox="'+vb+'" preserveAspectRatio="'+(par||'xMidYMid meet')+'" aria-hidden="true" focusable="false">'+inner+'</svg>'}
var ART={
  'hills':function(){return svg('0 0 1100 520',
    '<circle cx="860" cy="150" r="74" fill="currentColor" opacity=".2"/>'+
    '<path d="M0 520V380Q160 250 300 330T600 300Q760 200 900 290T1100 250V520Z" fill="currentColor" opacity=".16"/>'+
    '<path d="M0 520V440Q200 350 380 418T760 396Q930 336 1100 384V520Z" fill="currentColor" opacity=".28"/>','xMaxYMax meet')}
};
