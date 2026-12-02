/* 从百草园到三味书屋 · 本课插画（DEFS 共用定义 + ART 名称 → SVG） */
var GLYPHS={"从":["M568 833 760 816C759 801 746 791 723 787 728 618 749 475 787 358 826 241 891 151 983 88L982 76C913 53 870-3 853-94 809-35 777 46 756 149 735 252 722 368 716 496 711 409 697 329 673 256 649 183 608 118 550 60 493 2 411-49 304-93L296-80C403 2 475 94 511 195 496 177 478 167 455 166 432 165 408 175 382 198 381 257 370 315 350 372 335 281 303 197 255 118 206 39 132-31 32-94L22-81C75-15 116 54 143 126 171 197 190 271 201 348 211 424 216 503 217 583 218 664 218 748 218 833L412 816C411 801 399 791 375 788 375 677 371 569 363 465 425 435 469 401 494 364 520 327 533 292 533 261 544 301 551 343 556 386 561 430 565 476 566 523 568 570 569 620 568 671 568 723 568 777 568 833Z",1000],"百":["M677 517H324V299H677V517M324 32H677V271H324V32M732 753 810 850 859 813C892 789 924 765 953 741 949 730 939 725 924 725H577C533 656 485 596 432 545H667L734 619 866 515C863 511 859 507 852 503 846 499 838 496 827 494V-43C824-48 809-56 782-66 755-77 728-82 702-82H677V4H324V-36C324-45 311-55 285-68 260-81 231-87 200-87H177V606L333 545H387C393 600 397 660 398 725H55L47 753H732Z",1000],"草":["M275 706H34L27 734H275V854L450 839C450 834 449 830 446 827 444 824 441 821 436 818 431 816 425 814 416 813V734H574V854L753 840C753 833 750 828 745 823 740 818 731 815 718 813V734H790L856 822 896 788C923 766 949 744 973 722 968 711 959 706 945 706H718V644C718 641 715 638 708 635 702 632 694 629 682 626 671 623 659 620 644 618 629 616 614 615 597 615H574V706H416V639C416 634 404 627 381 620 358 613 330 610 298 610H275V706M310 281H687V401H310V281M687 543H310V429H687V543M777 133 848 226 892 191C921 168 949 144 975 121 971 110 961 105 946 105H570V-62C569-66 559-72 538-81 518-90 489-95 452-95H425V105H35L27 133H425V253H310V226C310 219 297 210 272 199 247 188 219 182 190 182H170V628L318 571H677L739 637 864 543C863 541 861 539 859 537 857 536 855 534 852 532 849 530 845 528 841 527 838 526 834 525 829 524V244C827 238 813 230 787 220 761 210 736 205 712 205H687V253H570V133H777Z",1000],"园":["M717 599H277L269 627H556L624 712 666 680C694 658 721 636 746 615 742 604 732 599 717 599M215 18H781V455C776 446 767 442 753 442H633V429 244C633 233 637 228 646 229H661 677C684 229 690 232 695 239 704 255 717 288 734 338H744L748 235C761 228 770 221 773 212 777 204 779 194 779 183 779 160 769 143 749 130 728 117 694 111 645 111H600C573 111 552 114 539 120 526 127 517 138 513 152 510 168 508 187 508 212V442H476C472 355 451 280 411 219 372 157 307 109 215 75V18M781 745H215V90C269 137 304 189 319 248 334 307 340 371 337 442H237L229 470H591L659 558 701 525C729 503 756 481 781 459V745M836 845 962 744C955 735 942 728 922 723V-42C920-48 906-57 880-68 855-79 829-85 803-85H781V-10H215V-41C215-47 209-54 199-62 188-71 173-78 155-84 137-91 118-94 98-94H75V833L226 773H771L836 845Z",1000],"到":["M400 761 467 854 588 749C584 738 574 733 559 733H237L390 699C387 687 377 680 358 677 299 622 231 573 154 532 228 535 320 539 429 544 414 587 393 624 367 655L376 661C453 642 506 616 536 583 566 550 579 519 575 488 571 458 557 437 533 425 508 414 481 420 450 443 449 466 446 490 439 513 392 494 333 473 263 448L402 437C403 424 393 415 370 411V300H392L457 394 497 358C524 334 550 311 573 288 568 277 559 272 545 272H370V133C439 142 509 151 582 161L584 150C499 102 348 36 131-47 124-60 113-69 100-72L34 96C78 99 143 106 230 116V272H56L48 300H230V436C202 427 173 417 142 407 134 396 125 388 115 383L52 536 65 538C74 540 82 543 88 546 103 556 118 572 134 594 150 616 165 640 178 665 191 690 201 713 208 733H50L42 761H400M731 731V168C731 166 729 163 725 160 720 158 715 155 708 152 701 149 693 146 684 143 674 140 665 137 655 135 645 134 635 133 625 133H601V774L767 759C768 745 756 736 731 731M800 846 973 830C972 823 969 816 964 811 959 806 950 803 937 801V59C937 36 935 15 931-3 927-21 919-36 908-49 896-62 878-73 855-81 832-89 802-95 764-98 761-54 752-22 737-1 724 20 692 35 642 45V58L779 51C784 51 789 52 792 53 795 54 797 56 798 59 799 62 800 65 800 69V846Z",1000],"三":["M29 38H751L834 143 885 104C920 77 952 51 983 26 978 15 968 10 953 10H37L29 38M146 401H634L713 500 855 389C850 378 840 373 825 373H154L146 401M81 732H700L781 835 832 796C866 770 898 745 928 720 923 709 913 704 898 704H89L81 732Z",1000],"味":["M253 670H192V302H253V670M253 274H192V160C192 155 187 149 176 142 165 135 151 128 134 122 117 117 98 114 79 114H58V754L196 698H243L304 765 426 670C420 661 407 654 386 648V221C384 215 371 207 347 197 323 186 299 181 275 181H253V274M949 396H726C755 334 793 280 840 235 888 190 939 155 993 130L990 119C937 106 899 63 878-9 831 36 795 93 769 160 743 226 723 305 710 396V-52C710-57 697-64 672-74 647-85 620-90 591-90H561V171C477 82 365 12 224-40L216-30C293 22 358 85 409 160 460 235 498 313 523 396H398L390 424H561V606H406L398 634H561V846L747 828C748 814 735 805 710 800V634H760L831 733 874 695C903 671 931 646 956 622 951 611 942 606 928 606H710V424H780L851 523 978 412C974 401 964 396 949 396Z",1000],"书":["M659 809 665 815C728 818 779 813 819 802 859 791 889 776 910 757 930 738 942 719 945 698 949 677 947 659 938 642 928 625 914 614 895 607 876 601 853 603 828 613 784 692 728 757 659 809M524 597V376H628L645 597H524M844 445 968 342C961 333 948 326 928 323 924 225 916 151 905 101 894 52 875 18 849 1 838-7 826-14 813-19 800-24 784-28 767-31 750-34 729-35 706-35 709 8 702 40 685 61 666 82 633 98 587 109L588 119C653 115 695 113 715 113 722 113 728 114 732 115 737 116 741 118 744 121 753 129 761 152 766 190 772 228 776 281 779 348H524V-38C524-43 518-49 505-58 492-67 475-74 456-81 437-88 417-92 398-92H368V348H59L50 376H368V597H131L122 625H368V853L557 835C558 822 547 814 524 809V625H637L691 689 825 593C821 588 816 585 811 582 806 580 798 578 788 576L773 379 844 445Z",1000],"屋":["M291 600V514C291 460 288 403 283 342 292 343 304 346 319 350 343 361 367 378 392 401 417 425 438 449 455 472H303L295 500H760L811 563C801 562 792 561 784 561H760V600H291M760 756H291V628H760V756M791-25 857 67 898 32C926 9 952-14 976-37 973-48 963-53 948-53H212L204-25H514V113H286L278 141H514V251C470 240 423 229 373 218 364 204 354 195 343 190L283 340C275 261 252 183 215 107 179 32 116-35 28-93L20-87C58-28 86 35 104 102 121 169 132 238 137 308 142 378 144 446 144 513V840L312 784H750L811 851 940 755C934 746 921 739 900 733V588C897 583 879 577 847 570 879 546 914 519 952 488 948 477 938 472 923 472H642C571 420 490 376 400 339 495 341 611 344 748 348 718 383 687 412 655 436L662 443C751 443 816 431 857 406 899 381 922 354 927 322 932 291 924 267 903 249 882 232 854 230 819 244 807 269 791 295 772 320 709 301 629 279 532 256L687 243C686 237 684 232 679 227 674 223 666 220 654 217V141H729L794 222 835 191C862 170 889 150 914 129 909 118 900 113 886 113H654V-25H791Z",1000]};
/* ================= artwork (vector, drawn in code; regenerated on every load) ================= */
var INK='#2b2622';
var DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+
  '<linearGradient id="gSkyP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3ead6" stop-opacity="0"/><stop offset=".5" stop-color="#efe6d0"/><stop offset="1" stop-color="#e9dec4"/></linearGradient>'+
  '<linearGradient id="gSkyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3ece4"/><stop offset=".7" stop-color="#f1efe2"/><stop offset="1" stop-color="#f4eedf"/></linearGradient>'+
  '<linearGradient id="gMud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8aa80"/><stop offset="1" stop-color="#a7875f"/></linearGradient>'+
  '<linearGradient id="gMudC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ab82"/><stop offset=".75" stop-color="#b49168"/><stop offset="1" stop-color="#9c7b55"/></linearGradient>'+
  '<linearGradient id="gWhite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f4ea"/><stop offset=".78" stop-color="#ece5d6"/><stop offset="1" stop-color="#d5ccba"/></linearGradient>'+
  '<linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4d3cb"/><stop offset="1" stop-color="#88a59c"/></linearGradient>'+
  '<linearGradient id="gStone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#868a83"/><stop offset=".32" stop-color="#cdd0c8"/><stop offset=".58" stop-color="#a9ada5"/><stop offset="1" stop-color="#787c76"/></linearGradient>'+
  '<linearGradient id="gField" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c27a"/><stop offset="1" stop-color="#86a95c"/></linearGradient>'+
  '<linearGradient id="gSoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f6f4b"/><stop offset="1" stop-color="#6f5236"/></linearGradient>'+
  '<linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f331d"/><stop offset="1" stop-color="#3a2513"/></linearGradient>'+
  '<linearGradient id="gWoodL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5c34"/><stop offset="1" stop-color="#5e3c20"/></linearGradient>'+
  '<linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121c33"/><stop offset="1" stop-color="#2e4058"/></linearGradient>'+
  '<linearGradient id="gSnowSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9e1e4"/><stop offset="1" stop-color="#f1f3f0"/></linearGradient>'+
  '<linearGradient id="gSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbf8"/><stop offset="1" stop-color="#e8ecec"/></linearGradient>'+
  '<linearGradient id="gPaperS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e7cd"/><stop offset="1" stop-color="#e4d5b2"/></linearGradient>'+
  '<linearGradient id="gBerry" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ec6b6b"/><stop offset="1" stop-color="#b3262f"/></linearGradient>'+
  '<linearGradient id="gMul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93406f"/><stop offset="1" stop-color="#4a1937"/></linearGradient>'+
  '<linearGradient id="gBeam" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".42"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>'+
  '<linearGradient id="gRobe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5f7287"/><stop offset="1" stop-color="#3c4b5c"/></linearGradient>'+
  '<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1a8" stop-opacity=".95"/><stop offset=".4" stop-color="#ffe06a" stop-opacity=".5"/><stop offset="1" stop-color="#ffe06a" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="gMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6cf" stop-opacity=".55"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="gVig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>'+
  '<pattern id="pTile" width="11" height="40" patternUnits="userSpaceOnUse"><rect width="11" height="40" fill="#45484a"/><path d="M5.5 0V40" stroke="#2c2e30" stroke-width="3"/></pattern>'+
  '<pattern id="pHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0V9" stroke="#2b2622" stroke-width="1.5" opacity=".2"/></pattern>'+
  '<pattern id="pWeave" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#c99d5c"/><path d="M0 3H12M0 9H12" stroke="#a5793a" stroke-width="2"/><path d="M3 0V3M9 3V9M3 9V12" stroke="#e2c088" stroke-width="2"/></pattern>'+
  '<pattern id="pBrick" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#7b7a74"/><path d="M0 1H64M0 17H64M1 1V17M33 17V33" stroke="#5e5d58" stroke-width="2"/></pattern>'+
  '<pattern id="pPanel" width="150" height="40" patternUnits="userSpaceOnUse"><path d="M1 0V40M75 0V40" stroke="#2c1a0c" stroke-width="3" opacity=".55"/><path d="M5 0V40" stroke="#6b4a2c" stroke-width="1.5" opacity=".35"/></pattern>'+
  '<pattern id="pLattice" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 1.5H30M1.5 0V30" stroke="#3a2414" stroke-width="3"/><rect x="10" y="10" width="10" height="10" fill="none" stroke="#3a2414" stroke-width="2"/><path d="M1.5 15H10M20 15H30M15 1.5V10M15 20V30" stroke="#3a2414" stroke-width="2"/></pattern>'+
  '<filter id="fBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>'+
  '<filter id="fSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>'+
'</defs></svg>';

function svg(vb,inner,par,cls){return '<svg data-gen viewBox="'+vb+'" preserveAspectRatio="'+(par||'xMidYMid meet')+'"'+(cls?' class="'+cls+'"':'')+' aria-hidden="true" focusable="false">'+inner+'</svg>'}
function glyph(ch,x,y,s,fill,halo){
  var g=GLYPHS[ch];if(!g)return '';
  var tr=' transform="translate('+x.toFixed(1)+' '+(y+.88*s).toFixed(1)+') scale('+(s/1000).toFixed(4)+' '+(-s/1000).toFixed(4)+')"';
  return (halo?'<path class="halo"'+tr+' d="'+g[0]+'" fill="'+halo+'" stroke="'+halo+'" stroke-width="70" stroke-linejoin="round"/>':'')+'<path'+tr+' d="'+g[0]+'" fill="'+fill+'"/>';
}
function glyphs(str,x,y,s,gap,fill,halo){var o='',i;for(i=0;i<str.length;i++)o+=glyph(str[i],x+i*(s+gap),y,s,fill,halo);return o}
function tag(x,y,t,c){var w=t.length*50+46;return '<g><rect x="'+(x-w/2)+'" y="'+(y-52)+'" width="'+w+'" height="72" rx="16" fill="#fffaf0" fill-opacity=".95" stroke="'+c+'" stroke-width="3"/><text x="'+x+'" y="'+(y+2)+'" text-anchor="middle" font-family="KaiTi,STKaiti,serif" font-size="48" fill="'+c+'">'+t+'</text></g>'}
function sealSq(x,y,s,ch){return '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="'+(s*.08)+'" fill="#b8372b"/><rect x="'+(x+s*.06)+'" y="'+(y+s*.06)+'" width="'+(s*.88)+'" height="'+(s*.88)+'" rx="'+(s*.05)+'" fill="none" stroke="#fff4e8" stroke-width="'+(s*.025)+'" opacity=".85"/>'+glyph(ch,x+s*.15,y+s*.12,s*.7,'#fff4e8')}

/* small reusable bits */
function tuft(x,y,s,c){s=s||1;return '<path d="M'+x+' '+y+'q'+(-7*s)+' '+(-14*s)+' '+(-16*s)+' '+(-22*s)+'M'+x+' '+y+'q'+(-1*s)+' '+(-18*s)+' '+(-1*s)+' '+(-32*s)+'M'+x+' '+y+'q'+(6*s)+' '+(-12*s)+' '+(15*s)+' '+(-20*s)+'" stroke="'+(c||'#4f7d36')+'" stroke-width="'+(2.6*s).toFixed(1)+'" fill="none" stroke-linecap="round"/>'}
function crown(cx,cy,r,light,dark){
  var P=[[0,0,1],[-.56,.14,.72],[.56,.12,.74],[-.3,-.46,.64],[.33,-.43,.66],[0,.46,.6],[-.74,-.22,.5],[.74,-.2,.52],[-.05,-.72,.5]],o='<g>';
  o+='<g fill="'+dark+'">'+P.map(function(p){return '<circle cx="'+(cx+p[0]*r).toFixed(1)+'" cy="'+(cy+p[1]*r+r*.07).toFixed(1)+'" r="'+(p[2]*r*.6).toFixed(1)+'"/>'}).join('')+'</g>';
  o+='<g fill="'+light+'">'+P.map(function(p){return '<circle cx="'+(cx+p[0]*r-r*.04).toFixed(1)+'" cy="'+(cy+p[1]*r-r*.03).toFixed(1)+'" r="'+(p[2]*r*.52).toFixed(1)+'"/>'}).join('')+'</g>';
  o+='<g fill="none" stroke="'+dark+'" stroke-width="'+(r*.025).toFixed(1)+'" stroke-linecap="round" opacity=".55">'+P.slice(0,6).map(function(p){var x=cx+p[0]*r-r*.1,y=cy+p[1]*r-r*.08;return '<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'q'+(r*.08).toFixed(1)+' '+(-r*.06).toFixed(1)+' '+(r*.16).toFixed(1)+' 0"/>'}).join('')+'</g>';
  return o+'</g>';
}
function bird(x,y,s,rot,c){return '<g transform="translate('+x+' '+y+') rotate('+(rot||0)+') scale('+(s||1)+')"><path d="M-12 0Q-4-3 0-1Q6-3 12-1Q6 2 0 2Q-6 3-12 0Z" fill="'+(c||'#6b5640')+'"/><path d="M-2-1Q-14-14-22-12Q-12-6-4 1Z" fill="'+(c||'#6b5640')+'"/><path d="M2-1Q12-15 21-14Q12-6 4 1Z" fill="'+(c||'#7d6650')+'"/><circle cx="9" cy="-1" r="1.2" fill="#1e1a16"/></g>'}
function sparrow(x,y,s,flip){return '<g transform="translate('+x+' '+y+') scale('+(flip?-s:s)+' '+s+')"><path d="M-18 4C-12-8 4-12 14-6C20-2 22 4 18 8C10 14-8 14-18 4Z" fill="#8a6a48" stroke="'+INK+'" stroke-width="2"/><path d="M-6 -2C2 -6 10 -4 12 2C6 6-2 6-6-2Z" fill="#5a4330"/><circle cx="13" cy="-4" r="7" fill="#7d5d3f" stroke="'+INK+'" stroke-width="2"/><circle cx="15" cy="-5" r="1.6" fill="'+INK+'"/><path d="M19-3L25-1L19 0Z" fill="#3a2a1c"/><path d="M-18 4L-30 0L-26 8Z" fill="#5a4330" stroke="'+INK+'" stroke-width="1.6"/><path d="M-2 13V19M4 13V19" stroke="#6b4a2c" stroke-width="2"/><path d="M10 -1q4 2 8 0" stroke="#efe6d6" stroke-width="2" fill="none"/></g>'}

/* ---------- 百草园 garden scene, 1000×700 ---------- */
function gardenG(o){
  o=o||{};var s='';
  if(!o.noSky)s+='<rect width="1000" height="700" fill="url(#gSkyG)"/>'+
    '<g opacity=".55"><path d="M-10 336L40 300H250L300 336Z" fill="#8f938d"/><rect x="0" y="336" width="290" height="50" fill="#e7e2d6"/><path d="M560 330L600 304H770L810 330Z" fill="#8f938d"/><rect x="570" y="330" width="230" height="56" fill="#e7e2d6"/></g>';
  /* mud wall + field */
  s+='<path d="M0 392Q250 383 500 390T1000 386V462H0Z" fill="url(#gMud)"/>'+
     '<path d="M0 392Q250 383 500 390T1000 386" stroke="#8b6d4d" stroke-width="6" fill="none"/>'+
     '<path d="M118 398l8 18-6 15M330 396l-4 16 6 12M640 394l-6 20 9 16M880 392l5 14-4 12" stroke="#8b6d4d" stroke-width="2.4" fill="none"/>'+
     '<path d="M0 452Q500 432 1000 455V700H0Z" fill="url(#gField)"/>';
  for(var i=0;i<16;i++)s+=tuft(30+i*64,458+(i%3)*4,1,'#5d8a3c');
  /* weeds that only the grown-up sees */
  s+='<g class="weedy" fill="none" stroke-linecap="round">';
  for(i=0;i<26;i++){var wx=20+i*38+(i%4)*7,wy=560+(i%5)*26;s+='<path d="M'+wx+' '+wy+'q-10-34-24-58M'+wx+' '+wy+'q2-42-6-80M'+wx+' '+wy+'q12-30 26-50" stroke="#7d7a5a" stroke-width="4"/>'}
  s+='</g>';
  /* 皂荚树 */
  s+='<g class="g-tree"><path d="M688 545C696 470 682 400 698 330C704 300 692 262 698 232H716C720 270 712 300 722 336C736 400 724 470 738 545Z" fill="#5d4330" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M704 300C680 270 650 262 618 252M714 282C742 256 772 250 806 240M700 250C690 220 672 205 650 196" stroke="#5d4330" stroke-width="13" stroke-linecap="round" fill="none"/>'+
     crown(708,168,168,'#5e8f3f','#3a6427')+
     '<g stroke="#4a2f17" stroke-width="7" stroke-linecap="round" fill="none"><path d="M626 250q-8 28 2 58"/><path d="M660 262q-4 30 8 54"/><path d="M790 262q8 26 0 54"/><path d="M820 236q10 24 4 50"/></g></g>';
  /* 桑树 + 桑椹 */
  s+='<g class="g-mul"><path d="M424 545C428 482 418 432 430 382H443C449 432 441 482 447 545Z" fill="#6a4a33" stroke="'+INK+'" stroke-width="3"/>'+crown(434,318,112,'#78a650','#4e7d35')+
     '<g class="alive" fill="url(#gMul)" stroke="#2c0f20" stroke-width="1.5">';
  [[388,336],[428,362],[474,334],[452,298],[404,300],[482,374],[366,370],[440,396]].forEach(function(b){s+='<ellipse cx="'+b[0]+'" cy="'+b[1]+'" rx="7" ry="11"/><circle cx="'+(b[0]-2)+'" cy="'+(b[1]-4)+'" r="2" fill="#c27aa4" stroke="none"/>'});
  s+='</g></g>';
  /* 石井栏 */
  s+='<g class="g-well"><path d="M150 506V556Q215 580 280 556V506Z" fill="url(#gStone)" stroke="'+INK+'" stroke-width="3"/>'+
     '<ellipse cx="215" cy="506" rx="65" ry="17" fill="#cfd2ca" stroke="'+INK+'" stroke-width="3"/><ellipse cx="215" cy="507" rx="45" ry="10" fill="#38413f"/>'+
     '<path d="M164 516Q172 540 170 553" stroke="#f3f5ef" stroke-width="6" opacity=".75" fill="none" stroke-linecap="round"/><path d="M190 526V560M240 526V561" stroke="'+INK+'" stroke-width="1.6" opacity=".35"/></g>';
  /* 菜畦 */
  s+='<g class="g-veg"><path d="M-10 560Q380 540 780 566L820 700H-10Z" fill="url(#gSoil)"/>';
  for(i=0;i<5;i++){var y0=572+i*27,h=12+i*3;s+='<path d="M-10 '+y0+'Q390 '+(y0-18)+' '+(790+i*8)+' '+(y0+6)+'L'+(794+i*8)+' '+(y0+6+h)+'Q390 '+(y0-18+h)+' -10 '+(y0+h)+'Z" fill="'+(i%2?'#5f9440':'#6fa64b')+'"/>'}
  for(i=0;i<22;i++){var cx=20+i*34,cy=580+(i%5)*27;s+='<ellipse cx="'+cx+'" cy="'+(cy+4)+'" rx="'+(11+(i%5)*1.6)+'" ry="'+(6+(i%5))+'" fill="#3f6f2c" opacity=".55"/>'}
  s+='<g class="alive">';
  for(i=0;i<14;i++){var fx=360+i*26+(i%2)*9,fy=566+(i%4)*12;s+='<path d="M'+fx+' '+(fy+26)+'V'+fy+'" stroke="#4d7a30" stroke-width="2"/><circle cx="'+fx+'" cy="'+fy+'" r="7" fill="#f0c52e"/><circle cx="'+(fx-5)+'" cy="'+(fy+5)+'" r="5" fill="#f5d34c"/><circle cx="'+(fx+5)+'" cy="'+(fy+4)+'" r="5" fill="#e9b81f"/>'}
  s+='</g></g>';
  /* 鸣蝉 · 黄蜂 · 叫天子 */
  s+='<g class="alive g-cicada" transform="translate(724 338) rotate(-8)"><path d="M0-14C6-14 8-4 6 14C4 22-4 22-6 14C-8-4-6-14 0-14Z" fill="#4f5a2f" stroke="'+INK+'" stroke-width="2"/><path d="M-3-6C-16-2-20 16-14 28C-8 20-4 8-3-6ZM3-6C16-2 20 16 14 28C8 20 4 8 3-6Z" fill="#dfe8d9" fill-opacity=".7" stroke="'+INK+'" stroke-width="1.4"/><circle cx="-4" cy="-12" r="2.6" fill="'+INK+'"/><circle cx="4" cy="-12" r="2.6" fill="'+INK+'"/>'+
     '<path d="M22-6q8 8 0 16M30-12q14 14 0 28M38-18q20 20 0 40" stroke="'+INK+'" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/></g>';
  s+='<g class="alive g-bee" transform="translate(520 586)"><ellipse cx="0" cy="0" rx="17" ry="11" fill="#f2c230" stroke="'+INK+'" stroke-width="2.2"/><path d="M-6-10V10M4-10V10" stroke="'+INK+'" stroke-width="4"/><circle cx="18" cy="-1" r="7" fill="#3a2f1e"/><path d="M-4-10C-14-30-2-34 4-12M2-10C8-32 20-26 8-10" fill="#eef4f6" fill-opacity=".85" stroke="'+INK+'" stroke-width="1.6"/><path d="M-17 0L-24 2" stroke="'+INK+'" stroke-width="2.4"/></g>';
  s+='<g class="alive g-lark"><path d="M928 540C926 420 934 300 940 128" stroke="#8a6f4f" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round" fill="none" opacity=".7"/>'+
     '<g transform="translate(942 104) rotate(-80) scale(1.6)"><path d="M-14 0C-8-6 6-7 14-2C18 0 18 3 14 4C6 6-6 6-14 0Z" fill="#9b7b55" stroke="'+INK+'" stroke-width="1.4"/><path d="M-2-3C-10-18-22-20-26-16C-18-10-10-4-2 1Z" fill="#7a5d3e" stroke="'+INK+'" stroke-width="1.2"/><path d="M2-3C6-20 18-26 24-22C18-12 10-4 4 1Z" fill="#8d6e4c" stroke="'+INK+'" stroke-width="1.2"/><path d="M-14 0L-22-3L-20 3Z" fill="#6a4f33"/><path d="M14-1L19 0L14 1.5Z" fill="'+INK+'"/></g></g>';
  return s;
}
/* ---------- the walk: garden → stone bridge → study, 1920×700 ---------- */
function panoG(o){
  o=o||{};var s='<rect width="1920" height="700" fill="url(#gSkyP)"/>';
  s+='<g opacity=".55"><path d="M0 330C160 250 300 296 430 262C560 228 700 300 860 250C1010 204 1150 286 1300 246C1460 204 1620 270 1920 236V420H0Z" fill="#c5cbbc"/>'+
     '<path d="M0 372C200 320 380 360 560 330C760 296 900 362 1120 326C1320 294 1560 350 1920 318V430H0Z" fill="#b3bdaf"/></g>'+
     '<g fill="#fffaf0" opacity=".6" filter="url(#fBlur)"><ellipse cx="520" cy="150" rx="160" ry="26"/><ellipse cx="1340" cy="120" rx="190" ry="28"/><ellipse cx="980" cy="200" rx="120" ry="20"/></g>';
  s+='<g class="cv-birds">'+bird(1080,140,1.1,-8,'#5b4a3a')+bird(1120,118,.8,6,'#5b4a3a')+bird(1150,150,.7,-4,'#5b4a3a')+'</g>';
  s+='<g transform="translate(-16 142) scale(.8)">'+gardenG({noSky:true})+'</g>';
  /* river & bridge */
  s+='<path d="M930 455C960 455 1000 452 1030 455L1210 700H760Z" fill="url(#gWater)"/>'+
     '<path d="M760 700C820 620 880 560 930 455" stroke="#7e9a84" stroke-width="6" fill="none"/><path d="M1210 700C1130 600 1070 520 1030 455" stroke="#7e9a84" stroke-width="6" fill="none"/>'+
     '<g stroke="#eef4f0" stroke-width="2.4" opacity=".7" stroke-linecap="round"><path d="M900 610h60M1010 640h70M930 668h50M1050 590h40M990 560h30"/></g>'+
     '<path d="M932 548A50 50 0 0 0 1032 548Z" fill="#7d988f" opacity=".5"/>'+
     '<path d="M842 512Q982 430 1122 512V524H842Z" fill="#a9aca4" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M860 524V548H932A50 50 0 0 1 1032 548H1104V524Z" fill="url(#gStone)" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M937 548A45 45 0 0 1 1027 548" stroke="#5f625c" stroke-width="5" fill="none"/>'+
     '<g stroke="'+INK+'" stroke-width="2" opacity=".5"><path d="M880 524V548M906 524V540M1058 524V540M1084 524V548"/></g>'+
     '<path d="M852 506Q982 426 1112 506" stroke="'+INK+'" stroke-width="3" fill="none"/>'+
     '<g stroke="'+INK+'" stroke-width="3">'+[880,915,950,985,1020,1055,1090].map(function(x,i){var y=500-Math.sin((x-852)/260*Math.PI)*46;return '<path d="M'+x+' '+(y+6).toFixed(0)+'V'+(y-12).toFixed(0)+'"/>'}).join('')+'</g>'+
     '<path d="M880 488Q982 420 1086 488" stroke="'+INK+'" stroke-width="2.4" fill="none"/>';
  /* boat */
  s+='<g transform="translate(978 628)"><path d="M-70 8Q0 26 70 8L60 18Q0 34-60 18Z" fill="#4a3424" stroke="'+INK+'" stroke-width="2.4"/><path d="M-36 8C-34-16 6-18 10 8Z" fill="#22201e" stroke="'+INK+'" stroke-width="2"/><path d="M8 8C10-12 34-12 38 8Z" fill="#2b2826"/><path d="M-62 6L-82 -6" stroke="#4a3424" stroke-width="3"/></g>';
  /* willow */
  s+='<g><path d="M1170 560C1166 500 1176 450 1170 398" stroke="#5d4330" stroke-width="12" stroke-linecap="round" fill="none"/>'+crown(1172,370,64,'#9bbd6a','#6f9a4a')+
     '<g stroke="#7fa65a" stroke-width="2.4" fill="none" stroke-linecap="round">'+[1112,1126,1140,1156,1188,1204,1220,1234].map(function(x,i){return '<path d="M'+x+' '+(392+i%3*6)+'q'+(i%2?6:-6)+' 50 '+(i%2?2:-4)+' '+(96+i%4*14)+'"/>'}).join('')+'</g></g>';
  /* ground on the study side + path */
  s+='<path d="M1090 520Q1500 500 1920 520V700H1180Z" fill="#b9b08e"/><path d="M1104 524Q1220 560 1330 600" stroke="#cfc7a8" stroke-width="34" stroke-linecap="round" fill="none" opacity=".9"/>';
  /* 三味书屋: white walls, black tiles, horse-head gables */
  s+='<g><path d="M1700 330C1720 280 1760 250 1800 240" stroke="#3e2a1c" stroke-width="7" fill="none"/><path d="M1760 300C1790 270 1830 262 1866 266M1820 330C1840 300 1860 290 1890 290" stroke="#3e2a1c" stroke-width="5" fill="none"/>'+
     '<g fill="#f2c53d">'+[[1740,268],[1772,252],[1800,242],[1830,262],[1852,270],[1876,286],[1790,280],[1714,300],[1868,300],[1836,294]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6"/>'}).join('')+'</g></g>';
  s+='<path d="M1236 340H1890V604H1236Z" fill="url(#gWhite)" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M1214 345Q1250 322 1270 300H1860Q1880 322 1914 345Z" fill="url(#pTile)" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M1206 348H1922" stroke="#2c2e30" stroke-width="8" stroke-linecap="round"/>'+
     '<path d="M1214 345Q1206 340 1198 330M1914 345Q1922 340 1930 330" stroke="#2c2e30" stroke-width="6" fill="none" stroke-linecap="round"/>'+
     '<path d="M1196 604V300H1226V250H1256V214H1290V604Z" fill="url(#gWhite)" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M1188 302H1234M1218 252H1264M1248 216H1298" stroke="#2c2e30" stroke-width="9" stroke-linecap="round"/>';
  s+='<path d="M1306 604V452H1394V604Z" fill="#26201b" stroke="'+INK+'" stroke-width="3"/><path d="M1328 456V600M1350 456V600M1372 456V600" stroke="#45392e" stroke-width="3"/><path d="M1300 448H1400" stroke="#2c2e30" stroke-width="7"/>';
  s+='<rect x="1456" y="416" width="380" height="132" fill="#e9d9b2" stroke="#3a2414" stroke-width="6"/><rect x="1580" y="424" width="132" height="116" fill="#3e2a1a"/>'+
     '<rect x="1592" y="434" width="108" height="26" fill="#e3c76a"/><path d="M1602 447h88" stroke="#2b2622" stroke-width="3" stroke-dasharray="14 6"/><rect x="1626" y="468" width="40" height="64" fill="#efe3c3"/><path d="M1636 520c6-14 16-14 22 0" stroke="#8a5a32" stroke-width="3" fill="none"/>'+
     '<rect x="1462" y="422" width="112" height="120" fill="url(#pLattice)" opacity=".8"/><rect x="1718" y="422" width="112" height="120" fill="url(#pLattice)" opacity=".8"/>'+
     '<path d="M1236 590H1890V604H1236Z" fill="#cfc4ad" opacity=".7"/>';
  if(o.path)s+='<path d="M640 600C700 590 760 570 820 548C860 528 900 496 982 470C1060 496 1100 520 1180 556C1240 584 1290 600 1340 604" stroke="#b8372b" stroke-width="7" stroke-dasharray="2 20" stroke-linecap="round" fill="none"/>'+
     '<g fill="#b8372b"><circle cx="640" cy="600" r="10"/><path d="M1350 590l18 14-18 14Z"/></g>';
  return s;
}

/* ---------- 泥墙根 close-up, 1000×700 ---------- */
function wallbaseG(){
  var s='<rect width="1000" height="700" fill="url(#gMudC)"/>';
  s+='<g stroke="#9c7b55" stroke-width="2.5" opacity=".55" fill="none">';
  for(var i=0;i<14;i++)s+='<path d="M'+(i*80-20)+' '+(60+(i*53)%260)+'h'+(30+i%3*14)+'"/>';
  s+='</g><path d="M180 40l12 40-10 30 14 40M760 30l-8 36 12 26-6 30" stroke="#8a6a46" stroke-width="3" fill="none"/>';
  s+='<path d="M0 430Q500 400 1000 430V700H0Z" fill="#7a5d3e"/><path d="M0 430Q500 400 1000 430" stroke="#5f472f" stroke-width="5" fill="none"/>';
  for(i=0;i<18;i++)s+=tuft(20+i*58,470+(i%4)*48,1.3,'#5e8a3c');
  /* 何首乌藤 + 木莲藤 */
  s+='<g class="w-see"><path d="M260 470C230 380 300 330 260 250C230 190 290 120 270 30" stroke="#8a3b2e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M300 470C340 390 260 320 310 240C350 170 300 90 330 20" stroke="#4e7a31" stroke-width="6" fill="none" stroke-linecap="round"/>';
  [[240,400,-30],[290,330,20],[250,250,-20],[285,170,25],[262,96,-15]].forEach(function(p){s+='<path transform="translate('+p[0]+' '+p[1]+') rotate('+p[2]+')" d="M0 0C-26-6-34-30-18-38C-8-42-2-34 0-28C2-34 8-42 18-38C34-30 26-6 0 0Z" fill="#6f9e44" stroke="'+INK+'" stroke-width="2"/>'});
  [[320,420],[300,360],[335,300],[300,210],[328,140],[312,70]].forEach(function(p,j){s+='<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="13" ry="8" transform="rotate('+(j%2?30:-30)+' '+p[0]+' '+p[1]+')" fill="#4f8a3a" stroke="'+INK+'" stroke-width="1.6"/>'});
  s+='<g transform="translate(352 262)"><path d="M0-30C18-30 24 0 16 22C10 36-10 36-16 22C-24 0-18-30 0-30Z" fill="#8bb05a" stroke="'+INK+'" stroke-width="2.4"/><g fill="#5f8a36">'+[[-6,-12],[6,-6],[-4,6],[8,12],[0,22]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3"/>'}).join('')+'</g></g>';
  s+='<text x="380" y="248" font-family="KaiTi,STKaiti,serif" font-size="48" fill="'+INK+'">木莲</text><text x="36" y="150" font-family="KaiTi,STKaiti,serif" font-size="48" fill="'+INK+'">何首乌藤</text></g>';
  /* 何首乌 root */
  s+='<g class="w-see" transform="translate(150 590)"><ellipse cx="0" cy="-26" rx="22" ry="20" fill="#9a6a3c" stroke="'+INK+'" stroke-width="2.6"/><path d="M-26 -6C-30 30-20 60 0 62C20 60 30 30 26-6C18-14-18-14-26-6Z" fill="#8a5a30" stroke="'+INK+'" stroke-width="2.6"/><path d="M-24 4C-44 6-54 18-58 30M24 4C44 6 54 18 58 30M-10 58C-14 76-12 88-20 98M10 58C14 76 12 88 20 98" stroke="#8a5a30" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M0-46C2-60 10-70 22-76" stroke="#8a3b2e" stroke-width="4" fill="none"/><circle cx="-7" cy="-28" r="2.4" fill="'+INK+'"/><circle cx="7" cy="-28" r="2.4" fill="'+INK+'"/></g>'+
     '<text x="196" y="560" font-family="KaiTi,STKaiti,serif" font-size="48" fill="#f6efe2">何首乌根</text>';
  /* bricks + 蜈蚣 */
  s+='<g class="w-see"><g transform="translate(600 584)"><path d="M-30 6C-10-2 20-2 40 4" stroke="#7a2e1e" stroke-width="10" stroke-linecap="round" fill="none"/>'+
     '<g stroke="#5a1e12" stroke-width="2.4">'+[-24,-16,-8,0,8,16,24,32].map(function(x){return '<path d="M'+x+' 0l-4-10M'+x+' 6l-4 10"/>'}).join('')+'</g><circle cx="42" cy="4" r="7" fill="#3a1a10"/></g>'+
     '<path d="M520 610L640 600L650 640L530 650Z" fill="#9b5b46" stroke="'+INK+'" stroke-width="2.6"/><path d="M560 540L690 520L700 570L572 594Z" fill="#b06a52" stroke="'+INK+'" stroke-width="2.6" transform="rotate(-14 630 560)"/><path d="M680 640L790 632L796 668L688 676Z" fill="#8e5442" stroke="'+INK+'" stroke-width="2.6"/>'+
     '<text x="700" y="610" font-family="KaiTi,STKaiti,serif" font-size="48" fill="#f6efe2">蜈蚣</text></g>';
  /* 油蛉 · 蟋蟀 (sound) */
  s+='<g class="w-hear"><g transform="translate(450 478)"><ellipse cx="0" cy="0" rx="16" ry="8" fill="#5a4a2a" stroke="'+INK+'" stroke-width="2"/><circle cx="16" cy="-2" r="6" fill="#3a2e1a"/><path d="M18-6Q30-26 42-30M18-4Q34-18 48-18" stroke="'+INK+'" stroke-width="1.6" fill="none"/><path d="M-8 6l-6 10M2 7l0 12M10 6l6 10" stroke="'+INK+'" stroke-width="2"/></g>'+
     '<text x="402" y="440" font-family="KaiTi,STKaiti,serif" font-size="48" fill="'+INK+'">油蛉</text>'+
     '<g transform="translate(478 560)"><path d="M-30 4C-24-10 12-14 30-4C36 0 34 8 28 10C10 16-22 16-30 4Z" fill="#6b4a26" stroke="'+INK+'" stroke-width="2.2"/><circle cx="32" cy="0" r="8" fill="#4a3218" stroke="'+INK+'" stroke-width="2"/><path d="M36-6Q60-40 90-46M36-4Q66-28 96-28" stroke="'+INK+'" stroke-width="1.8" fill="none"/><path d="M-10 8L-40 34M0 10L-18 36M14 10L24 30" stroke="'+INK+'" stroke-width="2.6"/></g>'+
     '<text x="404" y="630" font-family="KaiTi,STKaiti,serif" font-size="48" fill="#f6efe2">蟋蟀</text>'+
     '<g fill="'+INK+'"><path d="M520 470v-28l16-4v28"  stroke="'+INK+'" stroke-width="3" fill="none"/><ellipse cx="516" cy="472" rx="6" ry="4.6"/><ellipse cx="532" cy="468" rx="6" ry="4.6"/><path d="M560 540v-30" stroke="'+INK+'" stroke-width="3"/><ellipse cx="555" cy="542" rx="7" ry="5"/></g></g>';
  /* 斑蝥 */
  s+='<g class="w-hear w-touch"><g transform="translate(800 470) rotate(-10)"><ellipse cx="0" cy="0" rx="26" ry="13" fill="#1e1a17" stroke="'+INK+'" stroke-width="2"/><path d="M-12-12V12M2-13V13" stroke="#e8a21c" stroke-width="7"/><circle cx="26" cy="0" r="8" fill="#b23a1f" stroke="'+INK+'" stroke-width="2"/><path d="M-10 10l-6 12M4 12l2 12M14 10l8 10" stroke="'+INK+'" stroke-width="2.4"/></g>'+
     '<g fill="#f2ede0" opacity=".9"><circle cx="756" cy="470" r="14"/><circle cx="738" cy="460" r="10"/><circle cx="744" cy="482" r="9"/></g><text x="700" y="430" font-family="KaiTi,STKaiti,serif" font-size="52" fill="#b8372b">啪！</text>'+
     '<text x="742" y="530" font-family="KaiTi,STKaiti,serif" font-size="48" fill="#f6efe2">斑蝥</text></g>';
  /* 覆盆子 */
  s+='<g class="w-see w-taste"><path d="M900 690C890 600 880 520 900 420M930 690C940 600 960 520 950 430M960 690C980 620 990 560 1000 500" stroke="#7a3a2a" stroke-width="5" fill="none"/>'+
     '<g stroke="#5a2318" stroke-width="2">'+[[898,560],[902,500],[945,560],[952,490],[984,600]].map(function(p){return '<path d="M'+p[0]+' '+p[1]+'l8-6M'+(p[0]-2)+' '+(p[1]+20)+'l-8-5"/>'}).join('')+'</g>';
  [[872,440,-20],[930,470,15],[980,520,-10],[905,600,20],[958,610,-25]].forEach(function(p){s+='<path transform="translate('+p[0]+' '+p[1]+') rotate('+p[2]+')" d="M0 0C-20-10-26-34-8-40C2-30 6-14 0 0ZM0 0C20-10 26-34 8-40C-2-30-6-14 0 0Z" fill="#6f9e44" stroke="'+INK+'" stroke-width="1.8"/>'});
  [[900,410],[948,430],[990,476],[880,520],[936,540],[976,580]].forEach(function(p){
    s+='<g transform="translate('+p[0]+' '+p[1]+')">';[[0,0],[-7,-5],[7,-5],[-8,5],[8,5],[0,-10],[0,10],[-3,0],[4,1]].forEach(function(q){s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="5.6" fill="url(#gBerry)" stroke="#7d1b22" stroke-width="1.1"/>'});s+='<circle cx="-3" cy="-6" r="2" fill="#fff" opacity=".7"/></g>';
  });
  s+='<text x="836" y="660" font-family="KaiTi,STKaiti,serif" font-size="48" fill="#f6efe2">覆盆子</text></g>';
  /* highlight rings (lit per step) */
  s+='<g class="w-rings" fill="none" stroke="#fff6c8" stroke-width="5" stroke-dasharray="10 8">'+
     '<ellipse class="r1" cx="480" cy="520" rx="110" ry="100"/><ellipse class="r1" cx="790" cy="470" rx="80" ry="56"/>'+
     '<ellipse class="r2" cx="290" cy="250" rx="110" ry="240"/><ellipse class="r2" cx="150" cy="600" rx="80" ry="96"/><ellipse class="r2" cx="935" cy="520" rx="90" ry="150"/><ellipse class="r2" cx="610" cy="600" rx="110" ry="60"/>'+
     '<ellipse class="r3" cx="800" cy="470" rx="70" ry="50"/><ellipse class="r3" cx="935" cy="560" rx="80" ry="120"/>'+
     '<ellipse class="r4" cx="940" cy="500" rx="90" ry="130"/></g>';
  return s;
}

/* ---------- 雪地捕鸟, 1000×580 ---------- */
function snowG(st){
  var s='<rect width="1000" height="580" fill="url(#gSnowSky)"/>';
  s+='<g opacity=".75"><path d="M0 250L40 226H300L340 250Z" fill="#6f7470"/><path d="M0 246L40 222H300L340 246" stroke="#fff" stroke-width="8"/><rect x="0" y="250" width="330" height="60" fill="#e9e7e0"/>'+
     '<path d="M560 240L600 214H900L940 240Z" fill="#6f7470"/><path d="M560 236L600 210H900L940 236" stroke="#fff" stroke-width="8"/><rect x="570" y="240" width="360" height="70" fill="#e9e7e0"/></g>';
  s+='<path d="M0 300Q500 280 1000 300V580H0Z" fill="url(#gSnow)"/><path d="M0 300Q500 280 1000 300" stroke="#d8dee0" stroke-width="3" fill="none"/>';
  s+='<g fill="none" stroke="#5b4636" stroke-linecap="round"><path d="M110 320C120 250 100 190 130 120" stroke-width="14"/><path d="M124 200C170 170 210 160 270 150M120 160C90 130 70 110 40 104M128 130C150 100 170 80 200 70" stroke-width="7"/></g>'+
     '<g fill="#fff"><path d="M190 154q40-14 80-6l-4 6q-40-6-76 6Z"/><path d="M40 100q20-6 40 4l-4 4q-18-8-36-2Z"/><path d="M150 96q24-20 50-26l2 6q-26 6-48 24Z"/></g>';
  var trapped=(st==='propped');
  s+='<g class="s-birds">'+sparrow(186,136,1.1)+sparrow(232,128,1)+'</g>';
  /* cleared patch */
  s+='<g class="s-patch"><ellipse cx="500" cy="452" rx="178" ry="56" fill="#f2f4f2" stroke="#cdd5d7" stroke-width="10"/><path d="M330 440q-20 10-6 24M672 440q20 10 6 24" stroke="#fff" stroke-width="14" stroke-linecap="round"/></g>';
  s+='<ellipse class="s-earth" cx="500" cy="452" rx="164" ry="48" fill="#8a6a48"/>';
  s+='<g class="s-grain" fill="#e2b75a">'+[[430,456],[452,446],[470,462],[492,450],[512,466],[530,452],[548,460],[468,440],[505,440],[540,444],[486,470]].map(function(p){return '<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="4" ry="2.6"/>'}).join('')+'</g>';
  /* the bird that hops down */
  s+='<g class="s-bird">'+sparrow(150,180,1)+'</g>';
  /* rope: slack and tight */
  s+='<path class="s-rope s-rope-slack" d="M566 402C640 470 760 470 866 413" stroke="#8a6a3e" stroke-width="4" fill="none"/>';
  s+='<path class="s-rope-tight" d="M640 470L866 413" stroke="#8a6a3e" stroke-width="4" fill="none"/>';
  /* stick + sieve */
  s+='<g class="s-trap"><g class="s-stick"><path d="M566 456L560 346" stroke="#6b4a2c" stroke-width="9" stroke-linecap="round"/></g>'+
     '<g class="s-sieve"><path d="M362 452A140 34 0 0 0 642 452A140 92 0 0 0 362 452Z" fill="url(#pWeave)" stroke="'+INK+'" stroke-width="3"/><ellipse cx="502" cy="452" rx="140" ry="22" fill="none" stroke="#8a5f2a" stroke-width="8"/><ellipse cx="502" cy="452" rx="140" ry="22" fill="none" stroke="'+INK+'" stroke-width="2.4"/></g></g>';
  /* the kid holding the rope */
  s+='<g class="s-kid">'+
     '<g transform="translate(910 340) scale(1.3)"><path d="M-30 64C-34 20-22-6 0-8C22-6 34 20 30 64Z" fill="#3f5c86" stroke="'+INK+'" stroke-width="2.6"/><path d="M-4-6V60" stroke="#2c4366" stroke-width="2"/><circle cx="0" cy="-26" r="20" fill="#f1cfa8" stroke="'+INK+'" stroke-width="2.4"/><path d="M-20-30C-18-50 18-50 20-30Z" fill="#2c2a28"/><circle cx="0" cy="-48" r="4" fill="#b8372b"/><circle cx="-7" cy="-24" r="2.2" fill="'+INK+'"/><circle cx="6" cy="-24" r="2.2" fill="'+INK+'"/><path d="M-5-14q5 4 10 0" stroke="'+INK+'" stroke-width="1.8" fill="none"/><path d="M-26 20Q-44 40-36 56" stroke="#3f5c86" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="-34" cy="56" r="7" fill="#f1cfa8" stroke="'+INK+'" stroke-width="2"/></g>'+
     '<path d="M818 474Q846 432 880 426Q930 398 978 416Q1004 440 1004 474Z" fill="#fbfbf8" stroke="#d6dddf" stroke-width="3"/><path d="M850 452q30-12 60-10M930 432q24-4 44 6" stroke="#e1e6e8" stroke-width="4" fill="none" stroke-linecap="round"/>'+
     '<path class="s-sight" d="M906 309Q760 290 560 420" stroke="#b8372b" stroke-width="3" stroke-dasharray="6 9" fill="none"/></g>';
  s+='<g class="s-puff" fill="#fff" opacity=".95"><circle cx="370" cy="462" r="14"/><circle cx="350" cy="452" r="9"/><circle cx="640" cy="462" r="14"/><circle cx="662" cy="452" r="9"/><circle cx="500" cy="480" r="10"/></g>';
  if(trapped)s+='';
  return s;
}

/* ---------- 美女蛇之夜, 700×520 ---------- */
function nightG(){
  var s='<rect width="700" height="520" fill="url(#gNight)"/>'+
    '<circle cx="560" cy="96" r="90" fill="url(#gMoon)"/><path d="M570 54A44 44 0 1 0 590 138A36 36 0 1 1 570 54Z" fill="#f6e7a6"/>'+
    '<g fill="#e9e3c4">'+[[90,70],[180,40],[300,90],[410,50],[640,200],[120,160],[460,150]].map(function(p,i){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i%2?1.6:2.4)+'"/>'}).join('')+'</g>';
  s+='<path d="M0 250H700V400H0Z" fill="#3c4656"/><path d="M-10 254L20 228H680L710 254Z" fill="#1d232d"/><path d="M-10 250H710" stroke="#11151b" stroke-width="10"/>'+
     '<g stroke="#2f3846" stroke-width="2"><path d="M80 270v120M240 270v120M400 270v120M560 270v120"/></g>';
  s+='<path d="M230 232C260 196 300 214 330 196C356 180 380 190 396 172C404 162 416 162 420 172" stroke="#3a4a2a" stroke-width="16" stroke-linecap="round" fill="none"/>'+
     '<path d="M230 232C260 196 300 214 330 196C356 180 380 190 396 172C404 162 416 162 420 172" stroke="#b23a2a" stroke-width="16" stroke-linecap="round" stroke-dasharray="14 16" fill="none"/>'+
     '<path d="M226 236C214 246 206 250 196 248" stroke="#3a4a2a" stroke-width="10" stroke-linecap="round" fill="none"/>';
  s+='<rect x="60" y="300" width="150" height="110" fill="#f2c96a" opacity=".85"/><path d="M60 355H210M135 300V410" stroke="#3a2a1a" stroke-width="5"/><rect x="60" y="300" width="150" height="110" fill="none" stroke="#2a1d12" stroke-width="7"/>'+
     '<path d="M210 352Q330 290 470 230" stroke="url(#gGlow)" stroke-width="22" stroke-linecap="round" fill="none" opacity=".9"/><path d="M210 352Q330 290 470 230" stroke="#fff3b0" stroke-width="4" stroke-linecap="round" fill="none"/>'+
     '<g transform="translate(190 360)"><rect x="-18" y="-10" width="36" height="22" rx="3" fill="#7a4a24" stroke="#2a1a0e" stroke-width="2.4"/><rect x="-18" y="-16" width="36" height="8" rx="2" fill="#93592b" stroke="#2a1a0e" stroke-width="2.4"/></g>'+
     '<circle cx="470" cy="230" r="30" fill="url(#gGlow)"/>';
  s+='<path d="M0 400H700V520H0Z" fill="#141a14"/>';
  for(var i=0;i<22;i++)s+=tuft(10+i*33,520,2+(i%3)*.4,'#1f2a1c');
  s+='<text x="350" y="320" font-family="KaiTi,STKaiti,serif" font-size="54" fill="#c9d3e6" opacity=".8">沙沙沙……</text>';
  return s;
}

/* ---------- 三味书屋 interior, 1920×1080 ---------- */
function vtext(str,x,y,size,fill,gap){var o='',i;for(i=0;i<str.length;i++)o+='<text x="'+x+'" y="'+(y+i*(size+(gap||8)))+'" text-anchor="middle" font-family="KaiTi,STKaiti,serif" font-size="'+size+'" fill="'+fill+'">'+str[i]+'</text>';return o}
function studyG(){
  var s='<rect width="1920" height="1080" fill="url(#gWood)"/><rect width="1920" height="1080" fill="url(#pPanel)"/>'+
    '<rect width="1920" height="96" fill="#2a190d"/><path d="M0 96H1920" stroke="#5a3a20" stroke-width="6"/><path d="M0 860H1920" stroke="#2a190d" stroke-width="14"/>';
  /* window with light */
  s+='<g><rect x="1470" y="190" width="350" height="520" fill="#f6ead0"/><rect x="1470" y="190" width="350" height="520" fill="url(#pLattice)"/><rect x="1470" y="190" width="350" height="520" fill="none" stroke="#2e1c0f" stroke-width="18"/><path d="M1645 190V710" stroke="#2e1c0f" stroke-width="12"/>'+
     '<path d="M1470 200L1820 200L1150 1080L560 1080Z" fill="url(#gBeam)"/></g>';
  /* plaque */
  s+='<g><rect x="690" y="120" width="540" height="140" rx="6" fill="#e9dbab" stroke="#3a2412" stroke-width="12"/><rect x="706" y="136" width="508" height="108" fill="none" stroke="#b9a06a" stroke-width="3"/>'+
     '<text x="960" y="222" text-anchor="middle" font-family="KaiTi,STKaiti,serif" font-size="88" letter-spacing="30" fill="#24170c">屋書味三</text>'+
     '<rect x="716" y="200" width="20" height="24" fill="#b8372b"/></g>';
  /* hanging painting: deer under an old tree */
  s+='<g><rect x="812" y="296" width="296" height="480" fill="#cdbb92"/><rect x="800" y="284" width="320" height="18" rx="9" fill="#3a2412"/><rect x="800" y="770" width="320" height="20" rx="10" fill="#3a2412"/>'+
     '<rect x="838" y="324" width="244" height="424" fill="url(#gPaperS)"/>'+
     '<path d="M860 744C872 660 850 600 890 540C920 494 900 450 930 400C950 370 990 360 1010 330" stroke="#3b3129" stroke-width="14" stroke-linecap="round" fill="none"/>'+
     '<path d="M900 520C940 500 980 504 1020 480M930 410C960 420 990 410 1030 390M890 600C860 580 852 560 848 540" stroke="#3b3129" stroke-width="6" stroke-linecap="round" fill="none"/>'+
     '<g fill="#5d6b4a" opacity=".55"><circle cx="1020" cy="470" r="22"/><circle cx="1040" cy="386" r="18"/><circle cx="1000" cy="340" r="16"/><circle cx="850" cy="530" r="14"/></g>'+
     '<g transform="translate(990 700)"><path d="M-62 14C-60-14-20-22 22-18C46-16 58-2 56 16C40 26-40 28-62 14Z" fill="#b8763e" stroke="#3b2a1a" stroke-width="2.6"/><path d="M34-14C40-34 44-46 52-54C60-60 70-56 70-48C70-40 60-36 54-34L46-12Z" fill="#b8763e" stroke="#3b2a1a" stroke-width="2.6"/><path d="M56-56C52-70 46-76 40-80M56-56C58-72 64-80 70-84M62-58C66-66 72-70 78-70" stroke="#5a3a1a" stroke-width="2.6" fill="none"/><circle cx="62" cy="-48" r="2" fill="#2b2622"/>'+
       '<g fill="#f3e6c8">'+[[-40,0],[-24,-8],[-8,2],[8,-8],[22,2],[-32,10],[0,12]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.4"/>'}).join('')+'</g><path d="M-50 22h30M10 22h30" stroke="#3b2a1a" stroke-width="3"/></g></g>';
  /* couplet */
  s+='<g><rect x="636" y="300" width="88" height="444" fill="#e7d6ad" stroke="#3a2412" stroke-width="6"/>'+vtext('太羹有味是诗书',680,352,50,'#24170c',10)+
     '<rect x="1196" y="300" width="88" height="444" fill="#e7d6ad" stroke="#3a2412" stroke-width="6"/>'+vtext('至乐无声唯孝悌',1240,352,50,'#24170c',10)+'</g>';
  /* floor + desk */
  s+='<rect y="900" width="1920" height="180" fill="url(#pBrick)" opacity=".75"/>'+
     '<g><path d="M520 830H1400L1430 870H490Z" fill="#5b3a20" stroke="#24150a" stroke-width="5"/><rect x="530" y="870" width="860" height="70" fill="#4a2d17" stroke="#24150a" stroke-width="5"/><rect x="580" y="884" width="300" height="42" fill="none" stroke="#7a5233" stroke-width="3"/><rect x="1040" y="884" width="300" height="42" fill="none" stroke="#7a5233" stroke-width="3"/>'+
     '<path d="M560 940V1080M1360 940V1080" stroke="#3a2412" stroke-width="30"/></g>'+
     '<g><rect x="600" y="782" width="180" height="20" fill="#3d5a7a" stroke="#1d2a3a" stroke-width="2.4"/><rect x="606" y="764" width="170" height="20" fill="#47668a" stroke="#1d2a3a" stroke-width="2.4"/><rect x="598" y="746" width="176" height="20" fill="#3d5a7a" stroke="#1d2a3a" stroke-width="2.4"/><rect x="740" y="750" width="20" height="50" fill="#efe6cf"/>'+
     '<rect x="900" y="792" width="120" height="34" rx="8" fill="#1f1d1b"/><ellipse cx="960" cy="804" rx="40" ry="8" fill="#3a3734"/><path d="M1060 790l120 30" stroke="#c99a5a" stroke-width="12" stroke-linecap="round"/><path d="M1060 790l120 30" stroke="#a87a3a" stroke-width="2" stroke-dasharray="10 10"/>'+
     '<path d="M1250 760V826M1270 756V826M1290 762V826" stroke="#6a4a2a" stroke-width="6"/><rect x="1236" y="800" width="72" height="28" rx="6" fill="#2f2c28"/><path d="M1250 756l-6-18M1270 752l2-18M1290 758l6-16" stroke="#1d1a17" stroke-width="5" stroke-linecap="round"/></g>';
  s+='<rect width="1920" height="1080" fill="url(#gVig)"/>';
  return s;
}

/* ---------- 先生读书 (head sways back), 520×700 ---------- */
function teacherG(){
  var s='<rect width="520" height="700" fill="none"/>'+
    '<g opacity=".18" fill="#5a3a20"><rect x="40" y="60" width="440" height="20"/><rect x="40" y="90" width="20" height="420"/><rect x="460" y="90" width="20" height="420"/></g>';
  s+='<path d="M120 700C110 560 150 430 262 404C374 430 414 560 404 700Z" fill="url(#gRobe)" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M262 404V700" stroke="#2f3b48" stroke-width="3"/><path d="M226 410L262 470L298 410" fill="none" stroke="#e8dfcc" stroke-width="10"/>';
  s+='<g transform="translate(262 560)"><path d="M-120 -40C-80-20-30-30 0-40C30-30 80-20 120-40L110 20C70 30 30 26 0 18C-30 26-70 30-110 20Z" fill="#efe4c9" stroke="'+INK+'" stroke-width="3"/><path d="M0-40V18" stroke="'+INK+'" stroke-width="2"/>'+
     '<g stroke="#8c7a5a" stroke-width="2" opacity=".7"><path d="M-96-20h70M-96-6h70M-96 8h60M26-20h70M26-6h70M26 8h60"/></g>'+
     '<path d="M-128-34C-150-10-150 20-120 34M128-34C150-10 150 20 120 34" stroke="#3c4b5c" stroke-width="26" stroke-linecap="round" fill="none"/>'+
     '<circle cx="-116" cy="18" r="16" fill="#e8c49a" stroke="'+INK+'" stroke-width="2.4"/><circle cx="116" cy="18" r="16" fill="#e8c49a" stroke="'+INK+'" stroke-width="2.4"/></g>';
  s+='<g class="tch-head"><path d="M244 338V408H280V338Z" fill="#e3bd92" stroke="'+INK+'" stroke-width="2.6"/>'+
     '<ellipse cx="262" cy="270" rx="70" ry="82" fill="#ecc89f" stroke="'+INK+'" stroke-width="3"/>'+
     '<path d="M192 250C192 196 222 176 262 176C302 176 332 196 332 250C318 222 296 212 262 212C228 212 206 222 192 250Z" fill="#2b2826" stroke="'+INK+'" stroke-width="2"/><circle cx="262" cy="178" r="8" fill="#b8372b"/>'+
     '<ellipse cx="190" cy="282" rx="10" ry="18" fill="#e3bd92" stroke="'+INK+'" stroke-width="2.4"/><ellipse cx="334" cy="282" rx="10" ry="18" fill="#e3bd92" stroke="'+INK+'" stroke-width="2.4"/>'+
     '<g fill="#fffdf6" fill-opacity=".35" stroke="'+INK+'" stroke-width="4"><circle cx="234" cy="274" r="21"/><circle cx="290" cy="274" r="21"/></g><path d="M255 272h14M213 270l-20-4M311 270l20-4" stroke="'+INK+'" stroke-width="3.4"/>'+
     '<path d="M226 276q8-6 16 0M282 276q8-6 16 0" stroke="'+INK+'" stroke-width="3" fill="none"/>'+
     '<path d="M224 252q12-8 22-2M278 250q12-6 22 2" stroke="#f3f0ea" stroke-width="5" fill="none" stroke-linecap="round"/>'+
     '<path d="M262 284q-6 18 0 22" stroke="#b98d62" stroke-width="3" fill="none"/>'+
     '<path d="M224 316C228 300 296 300 300 316C306 352 286 392 262 420C238 392 218 352 224 316Z" fill="#f4f1ea" stroke="#9a948a" stroke-width="2.4"/>'+
     '<path d="M236 316q26 12 52 0" stroke="#9a948a" stroke-width="3" fill="none"/><path d="M248 322q14 8 28 0" stroke="#5a3a2a" stroke-width="4" fill="none" stroke-linecap="round"/>'+
     '<g class="tch-notes" fill="none" stroke="#b8372b" stroke-width="3" stroke-linecap="round"><path d="M352 200q20-24 42-6M372 240q26-20 50 0M362 160q14-18 30-8"/></g></g>';
  return s;
}

/* ---------- small vignettes ---------- */
function plumG(){
  var s='<rect width="300" height="260" fill="#efe9de"/><rect width="300" height="260" fill="#dfe6e6" opacity=".5"/>'+
    '<path d="M10 240C70 200 120 190 160 140C190 104 240 90 300 70" stroke="#3a2a20" stroke-width="12" stroke-linecap="round" fill="none"/>'+
    '<path d="M150 150C150 110 170 80 160 40M200 112C222 130 246 150 280 150M90 196C80 170 60 160 40 150" stroke="#3a2a20" stroke-width="6" stroke-linecap="round" fill="none"/>'+
    '<g fill="#fff" opacity=".85"><path d="M140 136q30-10 50-30l4 6q-20 22-52 30Z"/><path d="M40 210q30-14 60-24l2 6q-30 10-58 24Z"/></g>';
  [[160,44],[168,80],[152,106],[214,124],[248,146],[270,148],[60,160],[44,152],[96,184],[230,96],[120,170],[186,128]].forEach(function(p,i){
    s+='<g transform="translate('+p[0]+' '+p[1]+') rotate('+(i*37)+')"><g fill="#f2c93d" stroke="#b98a12" stroke-width="1">';
    for(var k=0;k<5;k++)s+='<ellipse cx="0" cy="-7" rx="5" ry="7.5" transform="rotate('+(k*72)+')"/>';
    s+='</g><circle r="3.4" fill="#7a3b17"/></g>';
  });
  return s;
}
function cicadaG(){
  return '<rect width="300" height="260" fill="#e7e6d6"/><path d="M60 0C70 80 50 170 80 260H190C170 170 190 80 176 0Z" fill="#6e5a46"/><path d="M90 0C96 60 86 140 104 260M140 0C134 80 150 170 140 260" stroke="#544434" stroke-width="4" fill="none"/>'+
    '<g transform="translate(130 130) rotate(-6)"><path d="M0-56C24-56 34-30 30 0C28 34 16 54 0 58C-16 54-28 34-30 0C-34-30-24-56 0-56Z" fill="#c9923e" fill-opacity=".85" stroke="#6b4615" stroke-width="3"/><path d="M0-56V58" stroke="#7a521e" stroke-width="3" stroke-dasharray="4 6"/><g stroke="#8a5d22" stroke-width="2" fill="none"><path d="M-24-10h48M-26 6h52M-24 22h48M-18 38h36"/></g><circle cx="-12" cy="-44" r="7" fill="#a46d2a" stroke="#6b4615" stroke-width="2"/><circle cx="12" cy="-44" r="7" fill="#a46d2a" stroke="#6b4615" stroke-width="2"/>'+
    '<g stroke="#8a5d22" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-28-24C-46-30-54-44-56-58M28-24C46-30 54-44 56-58M-30 2C-50 2-58 14-62 28M30 2C50 2 58 14 62 28M-26 26C-40 40-42 54-40 66M26 26C40 40 42 54 40 66"/></g><path d="M0-36V-10" stroke="#3d2a10" stroke-width="5"/></g>';
}
function antG(){
  function ant(x,y,r,s){return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"><ellipse cx="-16" cy="0" rx="12" ry="9" fill="#1f1b18"/><ellipse cx="2" cy="0" rx="7" ry="5.5" fill="#1f1b18"/><circle cx="16" cy="0" r="7" fill="#1f1b18"/><path d="M20-4q10-10 16-8M20 4q10 10 16 8M-4-4l-6-14M2-4l4-14M6-4l12-12M-4 4l-6 14M2 4l4 14M6 4l12 12" stroke="#1f1b18" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>'}
  return '<rect width="300" height="260" fill="#d9c9a7"/><g fill="#c6b38d">'+[[30,40],[200,30],[260,200],[60,220],[150,120],[240,110]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(4+p[0]%5)+'"/>'}).join('')+'</g>'+
    '<g transform="translate(150 120)"><ellipse cx="0" cy="0" rx="26" ry="16" fill="#3a3f46" stroke="#1f1b18" stroke-width="2"/><circle cx="28" cy="-2" r="11" fill="#4b2a22"/><path d="M-6-10C-20-36 6-46 10-12M-2-12C14-40 36-30 12-10" fill="#dfe8ec" fill-opacity=".8" stroke="#1f1b18" stroke-width="1.6"/></g>'+
    ant(96,150,-20,1.1)+ant(206,166,200,1.1)+ant(150,196,-90,1)+ant(60,70,30,.9)+ant(250,60,150,.9);
}
function helmetG(){
  var s='<rect width="300" height="260" fill="#ece3cf"/>';
  s+='<path d="M60 260C56 210 70 170 96 160L100 100C102 86 122 86 124 100L126 150L134 84C136 70 156 70 158 84L158 150L170 92C172 78 192 80 192 94L188 160L210 120C216 108 234 114 230 128L210 200C200 240 190 260 190 260Z" fill="#efc9a4" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
  function cap(x,y,r,c){return '<g transform="translate('+x+' '+y+') rotate('+r+')"><path d="M-14 8C-14-10-8-20 0-22C8-20 14-10 14 8Z" fill="'+c+'" stroke="'+INK+'" stroke-width="2.2"/><path d="M-16 8H16" stroke="'+INK+'" stroke-width="3"/><path d="M0-22V-34" stroke="'+INK+'" stroke-width="2"/><path d="M0-34l10 4-10 4" fill="#b8372b"/></g>'}
  s+=cap(112,96,-6,'#e8d48a')+cap(146,80,0,'#c8d8e8')+cap(181,90,6,'#f0b8a8')+cap(222,120,22,'#d8e8b8');
  s+='<g font-family="KaiTi,STKaiti,serif" font-size="40" fill="#b8372b"><text x="20" y="56">锵锵！</text></g>';
  return s;
}
function traceG(){
  var s='<rect width="300" height="260" fill="#d7c6a0"/><path d="M30 30H270V236H30Z" fill="#efe4c8" stroke="#6a5434" stroke-width="3"/><path d="M150 30V236" stroke="#6a5434" stroke-width="2"/>'+
    '<g stroke="#6a5434" stroke-width="2" opacity=".6"><path d="M44 50h90M44 66h90M44 82h70M166 50h90M166 66h90"/></g>'+
    '<g transform="translate(206 160)" stroke="#5a3a2a" stroke-width="2.6" fill="none"><circle cx="0" cy="-48" r="13"/><path d="M-12-58l-6-12M12-58l6-12"/><path d="M0-35V20M0-20L-28-2M0-20L26-30L40-46M0 20L-18 56M0 20L18 56"/><path d="M40-46L50 30" stroke-width="3.6"/></g>'+
    '<path d="M120 20H290V246H120Z" fill="#fbf6e6" fill-opacity=".62" stroke="#a8946a" stroke-width="2"/>'+
    '<g transform="translate(206 160)" stroke="#2b2622" stroke-width="2.4" fill="none" stroke-dasharray="1 0"><circle cx="0" cy="-48" r="13"/><path d="M0-35V20M0-20L-28-2"/></g>'+
    '<g transform="translate(150 118) rotate(38)"><rect x="-6" y="-80" width="12" height="96" rx="3" fill="#7a4e2a"/><path d="M-6 16L0 34L6 16Z" fill="#1f1b18"/></g>'+
    '<text x="34" y="226" font-family="KaiTi,STKaiti,serif" font-size="40" fill="#6a5434">荆川纸</text>';
  return s;
}
function bowlRice(){
  return '<ellipse cx="150" cy="196" rx="120" ry="16" fill="#000" opacity=".08"/>'+
    '<path d="M70 104C70 96 230 96 230 104C222 108 78 108 70 104Z" fill="#fbf8f0"/><path d="M78 104C84 60 216 60 222 104Z" fill="#fbf9f2" stroke="'+INK+'" stroke-width="3"/>'+
    '<g fill="#e8e1cf">'+[[110,90],[130,78],[150,74],[170,80],[190,90],[120,100],[160,96],[140,88],[180,100],[200,100],[100,100]].map(function(p){return '<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="4" ry="2.4"/>'}).join('')+'</g>'+
    '<path d="M60 104H240C236 150 200 186 150 186C100 186 64 150 60 104Z" fill="#f7f4ec" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M70 124H230" stroke="#2f5d9a" stroke-width="6"/><path d="M90 146q12-10 24 0t24 0t24 0t24 0" stroke="#2f5d9a" stroke-width="3" fill="none"/>'+
    '<path d="M120 186H180V198H120Z" fill="#e6e0d2" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M196 40L262 112M206 34L270 104" stroke="#8a5a30" stroke-width="6" stroke-linecap="round"/>';
}
function bowlDish(){
  return '<ellipse cx="150" cy="190" rx="130" ry="18" fill="#000" opacity=".08"/>'+
    '<ellipse cx="140" cy="150" rx="122" ry="40" fill="#f7f4ec" stroke="'+INK+'" stroke-width="3"/><ellipse cx="140" cy="146" rx="96" ry="28" fill="#eadfc6" stroke="#2f5d9a" stroke-width="3"/>'+
    '<g transform="translate(140 144)"><path d="M-70 0C-50-24 30-26 56 0C30 24-50 22-70 0Z" fill="#c98a4a" stroke="'+INK+'" stroke-width="2.6"/><path d="M56 0L82-18V18Z" fill="#b8763e" stroke="'+INK+'" stroke-width="2.4"/><circle cx="-52" cy="-4" r="4" fill="'+INK+'"/><path d="M-30-12q6 12 0 24M-10-14q6 14 0 28M10-14q6 14 0 28" stroke="#8a5a2a" stroke-width="2.4" fill="none"/><path d="M-20-10l30 6M0-12l26 8" stroke="#5e9a40" stroke-width="4" stroke-linecap="round"/></g>'+
    '<g transform="translate(250 100)"><path d="M-22-20H22L16 14H-16Z" fill="#f7f4ec" stroke="'+INK+'" stroke-width="2.6"/><path d="M-20-12H20" stroke="#2f5d9a" stroke-width="3"/><path d="M-10 14H10V22H-10Z" fill="#e6e0d2" stroke="'+INK+'" stroke-width="2"/></g>';
}
function bowlSauce(){
  return '<ellipse cx="150" cy="194" rx="130" ry="16" fill="#000" opacity=".08"/>'+
    '<g transform="translate(96 120)"><path d="M-46-50C-46-64 46-64 46-50L54 40C54 60-54 60-54 40Z" fill="#8a5a36" stroke="'+INK+'" stroke-width="3"/><path d="M-30-62C-30-74 30-74 30-62Z" fill="#6a4226" stroke="'+INK+'" stroke-width="3"/><rect x="-26" y="-34" width="52" height="58" fill="#e8d9b8" stroke="'+INK+'" stroke-width="2"/><text x="0" y="8" text-anchor="middle" font-family="KaiTi,STKaiti,serif" font-size="34" fill="#b8372b">醋</text></g>'+
    '<g transform="translate(212 150)"><ellipse cx="0" cy="0" rx="58" ry="20" fill="#f7f4ec" stroke="'+INK+'" stroke-width="3"/><ellipse cx="0" cy="-2" rx="44" ry="13" fill="#5a2a14"/><ellipse cx="-10" cy="-6" rx="10" ry="3" fill="#8a4a2a"/><path d="M-50 4C-46 30 46 30 50 4" fill="#f7f4ec" stroke="'+INK+'" stroke-width="3"/><path d="M-46 12H46" stroke="#2f5d9a" stroke-width="3"/></g>'+
    '<text x="196" y="96" font-family="KaiTi,STKaiti,serif" font-size="34" fill="'+INK+'">酱</text>';
}
function guaiG(){
  return '<g transform="translate(120 130)"><path d="M-80 10C-80-30-40-46 0-44C40-46 80-30 80 10C80 40 40 54 0 52C-40 54-80 40-80 10Z" fill="#c8402c" stroke="'+INK+'" stroke-width="3"/>'+
    '<g stroke="'+INK+'" stroke-width="2.4" opacity=".5"><path d="M-40-36q-6 40 0 84M0-44v96M40-36q6 40 0 84"/></g>'+
    '<circle cx="-24" cy="-6" r="8" fill="#fff"/><circle cx="24" cy="-6" r="8" fill="#fff"/><circle cx="-22" cy="-5" r="4" fill="'+INK+'"/><circle cx="26" cy="-5" r="4" fill="'+INK+'"/><path d="M-14 22q14-10 28 0" stroke="'+INK+'" stroke-width="3" fill="none"/><path d="M-10 22v6M10 22v6" stroke="#fff" stroke-width="3"/>'+
    '<path d="M-60-30l-14-22M60-30l14-22M-80 20h-24M80 20h24M-70 40l-16 14M70 40l16 14" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/></g>'+
    '<text x="250" y="70" font-family="KaiTi,STKaiti,serif" font-size="44" fill="#b8372b">怪哉！怪哉！</text>'+
    '<g transform="translate(470 150)"><path d="M-40-40H40L30 20H-30Z" fill="#e8d9b8" stroke="'+INK+'" stroke-width="3"/><path d="M-36-30H36" stroke="#2f5d9a" stroke-width="4"/><path d="M-10 20V40H10V20M-24 40H24" stroke="'+INK+'" stroke-width="4"/><path d="M-54-74C-40-70-30-56-28-44" stroke="#9fb6c9" stroke-width="6" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/></g>'+
    '<path d="M330 160C360 150 390 152 410 158" stroke="#8a6a3e" stroke-width="3" stroke-dasharray="6 6" fill="none"/>';
}
function sealCard(name,dates,w,h){
  var s=Math.min(w,h)*.62,x=(w-s)/2,y=h*.16;
  var size=name.length>2?s*.36:s*.42,o='<rect width="'+w+'" height="'+h+'" fill="#efe2c6"/><rect x="10" y="10" width="'+(w-20)+'" height="'+(h-20)+'" fill="none" stroke="#c9b48a" stroke-width="2"/>'+
    '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="8" fill="#b8372b"/><rect x="'+(x+7)+'" y="'+(y+7)+'" width="'+(s-14)+'" height="'+(s-14)+'" rx="5" fill="none" stroke="#fff4e8" stroke-width="3" opacity=".85"/>';
  if(name.length<=2)o+=vtext(name,w/2,y+s*.47,size,'#fff4e8',4);
  else o+=vtext(name.slice(0,2),w/2+size*.55,y+s*.36,size,'#fff4e8',2)+vtext(name.slice(2),w/2-size*.55,y+s*.36,size,'#fff4e8',2);
  o+='<text x="'+(w/2)+'" y="'+(y+s+52)+'" text-anchor="middle" font-family="Bahnschrift,Segoe UI,sans-serif" font-size="36" fill="#5b5248">'+dates+'</text>';
  return o;
}
function arrow(up){
  return up?'<path d="M20 196V18" stroke="#b8372b" stroke-width="6" stroke-linecap="round"/><path d="M6 32L20 8L34 32Z" fill="#b8372b"/>'
    :'<path d="M20 4V182" stroke="#b8372b" stroke-width="6" stroke-linecap="round"/><path d="M6 168L20 192L34 168Z" fill="#b8372b"/>';
}
/* line icons, 64×64 */
var ICS={
  'ic-song':'<circle cx="32" cy="32" r="29" fill="#e4eed5"/><path d="M26 44V18l18-4v24" stroke="#2f5a1f" stroke-width="4" fill="none" stroke-linejoin="round"/><ellipse cx="21" cy="45" rx="6" ry="5" fill="#2f5a1f"/><ellipse cx="39" cy="40" rx="6" ry="5" fill="#2f5a1f"/>',
  'ic-tv':'<circle cx="32" cy="32" r="29" fill="#e4eed5"/><rect x="14" y="20" width="36" height="26" rx="4" stroke="#2f5a1f" stroke-width="4" fill="#fff"/><path d="M24 12l8 8 8-8M22 52h20" stroke="#2f5a1f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M28 28l9 5-9 5Z" fill="#b8372b"/>',
  'ic-game':'<circle cx="32" cy="32" r="29" fill="#e4eed5"/><path d="M16 26c2-6 30-6 32 0l4 14c1 6-6 8-9 3l-3-5H24l-3 5c-3 5-10 3-9-3Z" stroke="#2f5a1f" stroke-width="4" fill="#fff" stroke-linejoin="round"/><path d="M22 32h8M26 28v8" stroke="#2f5a1f" stroke-width="3.4" stroke-linecap="round"/><circle cx="40" cy="31" r="2.4" fill="#b8372b"/><circle cx="44" cy="35" r="2.4" fill="#b8372b"/>',
  'ic-place':'<circle cx="32" cy="32" r="29" fill="#e4eed5"/><path d="M32 52s-14-14-14-24a14 14 0 0 1 28 0c0 10-14 24-14 24Z" stroke="#2f5a1f" stroke-width="4" fill="#fff"/><circle cx="32" cy="28" r="5" fill="#b8372b"/>',
  'ic-quiet':'<circle cx="32" cy="32" r="29" fill="#fff" stroke="#d9cbb0" stroke-width="2"/><path d="M22 36q10 6 20 0" stroke="#5b5248" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="24" cy="26" r="2.6" fill="#5b5248"/><circle cx="40" cy="26" r="2.6" fill="#5b5248"/><path d="M14 14l36 36" stroke="#b8372b" stroke-width="4" stroke-linecap="round"/><path d="M46 14q6 4 6 10M50 10q8 6 8 16" stroke="#b8372b" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>',
  'ic-lips':'<circle cx="32" cy="32" r="29" fill="#fff" stroke="#d9cbb0" stroke-width="2"/><path d="M16 32q8-8 16-4q8-4 16 4q-8 10-16 10q-8 0-16-10Z" fill="#e8a2a0" stroke="#5b5248" stroke-width="3"/><path d="M16 32h32" stroke="#5b5248" stroke-width="3"/><path d="M14 14l36 36" stroke="#b8372b" stroke-width="4" stroke-linecap="round"/>',
  'ic-finger':'<circle cx="32" cy="32" r="29" fill="#fff" stroke="#d9cbb0" stroke-width="2"/><path d="M18 44h28M18 36h28M18 28h20" stroke="#c9b48a" stroke-width="3"/><path d="M28 50V24c0-4 6-4 6 0v10l8 2c4 1 4 6 3 9l-2 5Z" fill="#f1cfa8" stroke="#5b5248" stroke-width="3" stroke-linejoin="round"/><path d="M14 14l36 36" stroke="#b8372b" stroke-width="4" stroke-linecap="round"/>',
  'ic-back':'<circle cx="32" cy="32" r="29" fill="#fff" stroke="#d9cbb0" stroke-width="2"/><path d="M42 22H24a8 8 0 0 0 0 16h18" stroke="#5b5248" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M28 16l-6 6 6 6" stroke="#5b5248" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 14l36 36" stroke="#b8372b" stroke-width="4" stroke-linecap="round"/>'
};
function feelIcon(k){
  if(k==='lark')return '<circle cx="54" cy="54" r="54" fill="#e4eed5"/><path d="M54 98V60" stroke="#8a6f4f" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/><g transform="translate(56 40) rotate(-75) scale(1.7)"><path d="M-14 0C-8-6 6-7 14-2C18 0 18 3 14 4C6 6-6 6-14 0Z" fill="#9b7b55" stroke="'+INK+'" stroke-width="1.4"/><path d="M-2-3C-10-18-22-20-26-16C-18-10-10-4-2 1Z" fill="#7a5d3e" stroke="'+INK+'" stroke-width="1.2"/><path d="M2-3C6-20 18-26 24-22C18-12 10-4 4 1Z" fill="#8d6e4c" stroke="'+INK+'" stroke-width="1.2"/><path d="M14-1L19 0L14 1.5Z" fill="'+INK+'"/></g>';
  if(k==='cricket')return '<circle cx="54" cy="54" r="54" fill="#e4eed5"/><g transform="translate(50 62)"><path d="M-30 4C-24-10 12-14 30-4C36 0 34 8 28 10C10 16-22 16-30 4Z" fill="#6b4a26" stroke="'+INK+'" stroke-width="2.2"/><circle cx="32" cy="0" r="8" fill="#4a3218" stroke="'+INK+'" stroke-width="2"/><path d="M36-6Q50-30 62-36M36-4Q54-20 66-20" stroke="'+INK+'" stroke-width="1.8" fill="none"/><path d="M-10 8L-30 26M0 10L-12 28M14 10L22 26" stroke="'+INK+'" stroke-width="2.6"/></g><path d="M22 30v-14l12-3v14" stroke="#2f5a1f" stroke-width="3" fill="none"/><ellipse cx="19" cy="31" rx="4" ry="3" fill="#2f5a1f"/><ellipse cx="31" cy="28" rx="4" ry="3" fill="#2f5a1f"/>';
  if(k==='beetle')return '<circle cx="54" cy="54" r="54" fill="#e4eed5"/><g transform="translate(60 60) rotate(-12)"><ellipse cx="0" cy="0" rx="26" ry="13" fill="#1e1a17"/><path d="M-12-12V12M2-13V13" stroke="#e8a21c" stroke-width="7"/><circle cx="26" cy="0" r="8" fill="#b23a1f"/><path d="M-10 10l-6 12M4 12l2 12M14 10l8 10" stroke="'+INK+'" stroke-width="2.4"/></g><g fill="#fff" stroke="#c9c2b0" stroke-width="1.5"><circle cx="24" cy="58" r="9"/><circle cx="16" cy="48" r="6"/></g>';
  return '<circle cx="54" cy="54" r="54" fill="#e4eed5"/><path d="M30 30C40 20 60 22 64 36" stroke="#5e8a3c" stroke-width="4" fill="none"/>'+[[0,0],[-9,-7],[9,-7],[-11,7],[11,7],[0,-13],[0,13],[-4,0],[5,1]].map(function(q){return '<circle cx="'+(54+q[0]*1.4)+'" cy="'+(60+q[1]*1.4)+'" r="7.5" fill="url(#gBerry)" stroke="#7d1b22" stroke-width="1.4"/>'}).join('')+'<circle cx="48" cy="50" r="3" fill="#fff" opacity=".7"/>';
}

var ART={
  'pano':function(){return svg('0 0 1920 700',panoG(),'xMidYMid slice')},
  'pano-mini':function(){return svg('0 128 1920 470',panoG()+tag(150,548,'百草园','#2f5a1f')+tag(982,412,'石桥','#b8372b')+tag(1560,292,'三味书屋','#5e3a1b'),'xMidYMid slice')},
  'pano-path':function(){return svg('0 226 1920 420',panoG({path:true})+tag(500,600,'从这里出发','#2f5a1f')+tag(1560,300,'三味书屋','#5e3a1b'),'xMidYMid slice')},
  'title-main':function(){
    var y=34,s=158;
    return svg('0 0 1920 230',sealSq(110,y+44,96,'从')+'<g class="tg-g">'+glyphs('百草园',236,y,s,14,'currentColor','#f6efe1')+'</g>'+sealSq(912,y+44,96,'到')+'<g class="tg-w">'+glyphs('三味书屋',1150,y,s,14,'currentColor','#f6efe1')+'</g>','xMidYMid meet');
  },
  'title-l2':function(){var o='',i,str='三味书屋';for(i=0;i<str.length;i++)o+=glyph(str[i],10,10+i*156,140,'#26221d');return svg('0 0 160 640',o)},
  'garden':function(){return svg('0 0 1000 700',gardenG(),'xMidYMid slice')},
  'v-garden':function(){return svg('80 150 840 540',gardenG(),'xMidYMid slice')},
  'wallbase':function(){return svg('0 0 1000 700',wallbaseG(),'xMidYMid slice')},
  'snowtrap':function(){return svg('0 0 1000 580',snowG(),'xMidYMid slice','snowscene')},
  'v-snow':function(){return svg('300 170 690 460',snowG(),'xMidYMid slice','snowscene final')},
  'garden-eye':function(){return svg('0 110 1000 560',gardenG(),'xMidYMid slice')},
  'night':function(){return svg('0 0 700 520',nightG(),'xMidYMid slice')},
  'v-night':function(){return svg('0 60 700 440',nightG(),'xMidYMid slice')},
  'study':function(){return svg('0 0 1920 1080',studyG(),'xMidYMid slice')},
  'teacher':function(){return svg('0 120 520 600',teacherG(),'xMidYMid slice')},
  'v-plum':function(){return svg('0 0 300 260',plumG(),'xMidYMid slice')},
  'v-cicada':function(){return svg('0 0 300 260',cicadaG(),'xMidYMid slice')},
  'v-ant':function(){return svg('0 0 300 260',antG(),'xMidYMid slice')},
  'v-helmet':function(){return svg('0 0 300 260',helmetG(),'xMidYMid slice')},
  'v-trace':function(){return svg('0 0 300 260',traceG(),'xMidYMid slice')},
  'bowl-rice':function(){return svg('0 20 300 200',bowlRice())},
  'bowl-dish':function(){return svg('0 40 300 180',bowlDish())},
  'bowl-sauce':function(){return svg('0 20 300 200',bowlSauce())},
  'guaizai':function(){return svg('0 30 600 220',guaiG())},
  'seal-luxun':function(){return svg('0 0 210 270',sealCard('鲁迅','1881—1936',210,270),'xMidYMid slice')},
  'seal-shou':function(){return svg('0 0 230 300',sealCard('寿镜吾','1849—1930',230,300),'xMidYMid slice')},
  'arrow-up':function(){return svg('0 0 40 200',arrow(true))},
  'arrow-down':function(){return svg('0 0 40 200',arrow(false))},
  'ic-lark':function(){return svg('0 0 108 108',feelIcon('lark'))},
  'ic-cricket':function(){return svg('0 0 108 108',feelIcon('cricket'))},
  'ic-beetle':function(){return svg('0 0 108 108',feelIcon('beetle'))},
  'ic-berry':function(){return svg('0 0 108 108',feelIcon('berry'))}
};
Object.keys(ICS).forEach(function(k){ART[k]=function(){return svg('0 0 64 64',ICS[k])}});
