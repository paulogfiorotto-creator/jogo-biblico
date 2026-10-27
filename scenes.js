/* Cenários vetoriais originais, desenhados para este jogo. Não dependem de imagens externas. */
(function(){
 const el=(tag,attr,body='')=>`<${tag} ${attr}>${body}</${tag}>`;
 const circle=(x,y,r,fill,ex='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${ex}/>`;
 const ellipse=(x,y,rx,ry,fill,ex='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${ex}/>`;
 const path=(d,fill,ex='')=>`<path d="${d}" fill="${fill}" ${ex}/>`;
 const rect=(x,y,w,h,r,fill,ex='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${ex}/>`;
 const star=(x,y,r,color='#fff2ac')=>path(`M${x} ${y-r} L${x+r*.23} ${y-r*.24} L${x+r} ${y} L${x+r*.23} ${y+r*.23} L${x} ${y+r} L${x-r*.23} ${y+r*.23} L${x-r} ${y} L${x-r*.23} ${y-r*.24}Z`,color);
 function sun(x,y,r=59){let rays='';for(let i=0;i<12;i++){const a=i*Math.PI/6;const x1=x+Math.cos(a)*(r+10),y1=y+Math.sin(a)*(r+10),x2=x+Math.cos(a)*(r+29),y2=y+Math.sin(a)*(r+29);rays+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffd456" stroke-width="10" stroke-linecap="round"/>`;}return `<g class="float">${rays}${circle(x,y,r,'#ffdc5d','stroke="#ffc245" stroke-width="7"')}${ellipse(x-15,y-8,5,6,'#966138')}${ellipse(x+15,y-8,5,6,'#966138')}${path(`M${x-13} ${y+12} Q${x} ${y+29} ${x+13} ${y+12}`,'none','stroke="#966138" stroke-width="4" stroke-linecap="round"')}</g>`;}
 function cloud(x,y,s=1){return `<g transform="translate(${x},${y}) scale(${s})"><g class="cloudfloat">${ellipse(0,13,76,26,'#ffffff')} ${circle(-40,-4,31,'#ffffff')}${circle(2,-20,43,'#ffffff')}${circle(43,-3,29,'#ffffff')}${ellipse(0,18,71,20,'#ffffff')}</g></g>`;}
 function tree(x,y,s=1,style=0){const top=style===0?'#5ea96c':'#4fba81';return `<g transform="translate(${x},${y}) scale(${s})">${ellipse(0,8,60,16,'#31664333')}${rect(-14,-125,28,132,8,'#986047')}${path('M-3 -54 L-28 -94 M4 -73 L31 -118','none','stroke="#986047" stroke-width="11" stroke-linecap="round"')}${circle(-43,-130,57,top)}${circle(34,-142,58,'#43a36c')}${circle(-2,-179,64,'#71c783')}${circle(-43,-167,37,'#88d48f')}${circle(40,-177,29,'#8dd79a')}${[[-42,-141],[-10,-192],[42,-157],[21,-106]].map(([a,b])=>circle(a,b,7,'#ef6b64')).join('')}</g>`;}
 function flower(x,y,c='#ffd75b',scale=1){return `<g transform="translate(${x},${y}) scale(${scale})">${path('M0 -3 L0 -37','none','stroke="#397c4e" stroke-width="5" stroke-linecap="round"')}${ellipse(-9,-13,15,6,'#64b779','transform="rotate(25 -9 -13)"')}${ellipse(8,-19,14,6,'#64b779','transform="rotate(-25 8 -19)"')}${Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return ellipse(Math.cos(a)*14,-49+Math.sin(a)*14,12,10,c);}).join('')}${circle(0,-49,12,'#bc7932')}</g>`;}
 function bird(x,y,s=1,col='#f8e9c4'){return `<g transform="translate(${x} ${y}) scale(${s})"><g class="wing-move">${ellipse(0,14,44,30,col)}${path('M-23 3 Q-70 -37 -75 -4 Q-52 23 -20 31',col)}${ellipse(32,-12,23,24,col)}${circle(39,-15,4,'#263e4e')}${path('M48 -8 L68 -1 L48 6Z','#edaf50')}${path('M-12 10 Q4 -1 12 22','none','stroke="#e1bb80" stroke-width="4"')}${path('M5 37 V51 M17 35 V49','none','stroke="#bb7844" stroke-width="3"')}</g></g>`;}
 function fish(x,y,s=1,col='#f7a052'){return `<g transform="translate(${x} ${y}) scale(${s})"><g class="fish-move">${path('M-48 0 L-91 -35 L-87 34Z',col)}${ellipse(0,0,59,37,col)}${path('M-3 -32 L22 -56 L34 -25Z','#ffcd75')}${path('M-2 31 L21 49 L33 25Z','#ffd58a')}${circle(28,-7,5,'#2f4962')}${circle(30,-9,1.5,'#ffffff')}${path('M35 15 Q48 23 56 13','none','stroke="#bb663c" stroke-width="3" stroke-linecap="round"')}${ellipse(-20,0,15,23,'#ffc781','opacity=".7"')}</g></g>`;}
 function lion(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})">${ellipse(0,10,90,22,'#39795833')}${ellipse(-10,-36,83,44,'#e7a34b')}${rect(-62,-33,21,46,10,'#e5a14c')}${rect(12,-33,21,46,10,'#e5a14c')}${path('M-80 -44 Q-118 -67 -123 -24','none','stroke="#bd752e" stroke-width="12" stroke-linecap="round"')}${circle(66,-75,69,'#a96534')}${circle(66,-78,51,'#eeb66c')}${circle(28,-118,16,'#a96534')}${circle(102,-121,16,'#a96534')}${circle(50,-85,5,'#334350')}${circle(87,-85,5,'#334350')}${ellipse(68,-54,23,17,'#fff0be')}${path('M61 -62 L76 -62 L69 -53Z','#965b43')}${path('M69 -53 Q61 -44 55 -53 M69 -53 Q80 -44 84 -53','none','stroke="#925a43" stroke-width="3" stroke-linecap="round"')}</g>`;}
 function sheep(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})">${ellipse(0,6,48,12,'#2e736644')}${[-33,-5,24,41].map(v=>rect(v,-13,10,32,5,'#6d574f')).join('')}${ellipse(-3,-35,57,38,'#fffaf2')}${[-44,-19,7,31].map(v=>circle(v,-56,24,'#fffdf7')).join('')}${ellipse(54,-41,27,24,'#7e635a')}${circle(63,-47,3,'#253a47')}${ellipse(38,-62,13,7,'#b99f92','transform="rotate(-28 38 -62)"')}</g>`;}
 function person(x,y,s=1,dress='#db6378',hair='#614135'){return `<g transform="translate(${x} ${y}) scale(${s})">${ellipse(0,12,26,8,'#42836d44')}${path('M-13 -61 L-17 -17 M13 -61 L17 -17','none','stroke="#694943" stroke-width="12" stroke-linecap="round"')}${path('M-22 -117 Q0 -127 22 -117 L24 -56 L-22 -56Z',dress)}${path('M-20 -106 L-36 -75 M20 -106 L36 -75','none','stroke="#cf926d" stroke-width="11" stroke-linecap="round"')}${circle(0,-148,28,'#dba780')}${path('M-25 -158 Q-18 -185 10 -179 Q36 -173 23 -152 Q5 -171 -25 -158',hair)}${circle(-10,-144,3,'#29394b')}${circle(10,-144,3,'#29394b')}${path('M-8 -132 Q0 -126 8 -132','none','stroke="#9a6555" stroke-width="2.5" stroke-linecap="round"')}</g>`;}
 function defs(){return `<defs>
<linearGradient id="daySky" x2="0" y2="1"><stop stop-color="#79c7ff"/><stop offset="1" stop-color="#d8f6ff"/></linearGradient>
<linearGradient id="twilight"><stop stop-color="#171d55"/><stop offset=".56" stop-color="#684f9b"/><stop offset="1" stop-color="#ffc185"/></linearGradient>
<linearGradient id="dawn"><stop stop-color="#111739"/><stop offset=".37" stop-color="#345488"/><stop offset=".74" stop-color="#e6a46b"/><stop offset="1" stop-color="#fff0ab"/></linearGradient>
<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#68d3e4"/><stop offset="1" stop-color="#2579b1"/></linearGradient>
<linearGradient id="nightDay"><stop stop-color="#26316a"/><stop offset=".48" stop-color="#625b98"/><stop offset=".52" stop-color="#acd9f6"/><stop offset="1" stop-color="#ffdda1"/></linearGradient>
<radialGradient id="bright"><stop stop-color="#ffffd7"/><stop offset=".34" stop-color="#fff7ab" stop-opacity=".95"/><stop offset="1" stop-color="#ffeeb2" stop-opacity="0"/></radialGradient>
<pattern id="stripes" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M0 80 L80 0" stroke="#ffffff" opacity=".05" stroke-width="4"/></pattern>
</defs>`;}
 const land=()=>path('M0 393 Q100 323 250 385 T495 369 Q640 296 960 375 V540 H0Z','#96d18a')+path('M0 464 Q270 370 468 455 T960 429 V540 H0Z','#5fb77c')+path('M0 507 Q185 455 356 501 T725 483 Q853 467 960 491 V540 H0Z','#459e75');
 function scene(n){let content='';
 if(n===1){content=rect(0,0,960,540,0,'url(#dawn)')+ellipse(726,236,280,280,'url(#bright)')+Array.from({length:10},(_,i)=>{const a=(i/10)*Math.PI*2;return path(`M700 230 L${700+Math.cos(a)*580} ${230+Math.sin(a)*570}`,'none','stroke="#fff3b3" stroke-width="9" stroke-linecap="round" opacity=".38"')}).join('')+path('M0 388 Q130 335 298 398 T665 403 Q800 361 960 402 V540 H0Z','#344e76')+path('M0 457 Q246 392 427 479 T960 450 V540 H0Z','#233b68')+ellipse(715,225,245,180,'url(#bright)')+rect(0,0,960,540,0,'url(#stripes)');}
 else if(n===2){content=rect(0,0,960,540,0,'url(#daySky)')+ellipse(570,390,620,73,'#b9ecff')+rect(0,315,960,225,0,'url(#sea)')+Array.from({length:9},(_,i)=>path(`M${-100+i*135} ${370+i%3*39} q60 -13 118 0`,'none','stroke="#dafaff" stroke-width="7" opacity=".43" stroke-linecap="round"')).join('')+cloud(223,141,1.25)+cloud(544,97,.8)+cloud(796,165,1) ;}
 else if(n===3){content=rect(0,0,960,540,0,'url(#daySky)')+cloud(162,85,.75)+cloud(786,115,.83)+path('M0 343 Q182 201 383 344 T737 334 Q852 306 960 347 V540 H0Z','#b6dfa0')+land()+path('M814 376 Q756 416 806 448 Q842 481 705 540 L922 540 Q895 481 867 446 Q848 417 911 393Z','#7dd9f0')+tree(683,439,1.20)+tree(898,414,.72)+ellipse(232,457,83,22,'#83c983')+ellipse(361,403,60,15,'#8cce8d')+[110,221,335,442].map((x,i)=>flower(x,475+(i%2)*12,'#ffdf5d',.76)).join('');}
 else if(n===4){content=rect(0,0,960,540,0,'url(#nightDay)')+ellipse(380,425,450,65,'#debcba')+path('M0 419 Q243 335 495 424 T960 412 V540 H0Z','#607596')+path('M0 469 Q213 409 435 488 Q684 405 960 474 V540 H0Z','#415a86')+sun(270,165,56)+path('M742 109 A66 66 0 1 0 816 206 A62 62 0 0 1 742 109Z','#fff6d4')+[[580,80],[873,77],[625,238],[881,269],[744,267]].map(([x,y],i)=>`<g class="twinkle">${star(x,y,i%2?14:18,'#fff5bd')}</g>`).join('')+circle(760,164,13,'#fff7d6','opacity=".5"');}
 else if(n===5){content=rect(0,0,960,540,0,'url(#daySky)')+sun(830,100,39)+cloud(230,110,.7)+cloud(661,130,.75)+rect(0,275,960,265,0,'url(#sea)')+path('M0 281 Q62 260 124 281 T248 281 T372 281 T496 281 T620 281 T744 281 T868 281 T992 281','none','stroke="#e9fcff" stroke-width="13"')+Array.from({length:9},(_,i)=>circle((i*111+32)%900,355+(i*59)%149,5+i%3*2,'#c3f5ff','opacity=".7"')).join('')+'<defs><clipPath id="seaBoundary"><rect x="0" y="281" width="960" height="259"/></clipPath></defs><g clip-path="url(#seaBoundary)">'+fish(255,388,.64,'#ffac4c')+fish(399,437,.47,'#ffbb66')+fish(153,468,.46,'#f9a75b')+'</g>'+bird(704,190,.77,'#fff1dc')+bird(814,228,.56,'#fceac4')+path('M20 540 Q80 475 130 540 M845 540 Q895 473 955 540','none','stroke="#2e8b8d" stroke-width="15"');}
 else if(n===6){content=rect(0,0,960,540,0,'url(#daySky)')+sun(818,90,47)+cloud(223,106,.9)+cloud(652,90,.63)+land()+tree(120,412,.7)+tree(924,427,.6)+sheep(478,429,.62)+sheep(603,447,.48)+lion(267,472,.86)+person(718,475,.83,'#ed795b','#593f39')+person(801,477,.80,'#70a0e0','#392f33')+[54,398,887].map((x,i)=>flower(x,494,'#ffdf74',.58)).join('');}
 else if(n===7){content=rect(0,0,960,540,0,'url(#daySky)')+ellipse(760,110,64,64,'#fff1ac')+cloud(462,112,.9)+cloud(846,98,.57)+path('M0 340 Q280 256 470 360 T960 350 V540 H0Z','#a5d98e')+land()+path('M692 323 Q645 380 698 418 Q759 460 650 540 L885 540 Q780 474 799 438 Q843 393 790 355Z','#6cbbe0')+path('M700 342 Q679 365 699 388','none','stroke="#def8fc" stroke-width="9" opacity=".6"')+tree(260,456,1.38)+tree(81,435,.65)+[454,548,878].map((x,i)=>flower(x,460+i%2*16,'#ffd35a',.7)).join('')+bird(643,216,.58,'#fff6e1')+path('M0 521 Q220 476 406 526 T960 508 V540 H0Z','#4ca47b');}
 return `<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustração do dia ${n} da criação" xmlns="http://www.w3.org/2000/svg">${defs()}${content}</svg>`;
 }
function countingScene(spec){
 const kind=spec.kind,base=spec.fixed,incoming=spec.arriving;
 const water=kind==='fish', ground=kind==='flower';
 const backdrop=water?'#a9e6ef':ground?'#dbf2ce':'#d5eeff';
 const positions=[];
 const total=base+incoming;
 const step=kind==='bird'?112:kind==='flower'?107:kind==='fish'?112:110;
 const xStart=(720-(total-1)*step)/2;
 let pictures='';
 for(let i=0;i<total;i++){
  const x=xStart+i*step,y=kind==='fish'?143+(i%2)*12:kind==='flower'?193:kind==='cloud'?125+(i%2)*6:133+(i%2)*10;
  let svg='';
  if(kind==='fish')svg=fish(x,y,.42,i%2?'#ffb85d':'#f29961');
  else if(kind==='bird')svg=bird(x,y,.43,'#fff1d8');
  else if(kind==='cloud')svg=cloud(x,y,.41);
  else svg=flower(x,y+12,['#ffd866','#ffadca','#ffc878'][i%3],.64);
  if(i>=base){
    // Três aves chegam juntas; peixes deslizam apenas sob a linha d'água.
    pictures+=`<g class="count-arrival" style="--delay:${(i-base)*.24}s">${svg}</g>`;
  } else pictures+=`<g class="count-fixed">${svg}</g>`;
 }
 const bg=water?`${rect(0,0,720,230,0,'#a8e8f6')}${rect(0,62,720,168,0,'#53b2da')}${path('M0 65 Q45 53 90 65 T180 65 T270 65 T360 65 T450 65 T540 65 T630 65 T720 65','none','stroke="#e5fcff" stroke-width="7"')}`:
   ground?`${rect(0,0,720,230,0,'#d7f3ff')}${rect(0,170,720,60,0,'#8cca82')}`:
   rect(0,0,720,230,0,backdrop);
 const clipped=water?`<defs><clipPath id="mathWaterClip"><rect x="0" y="67" width="720" height="162"/></clipPath></defs><g clip-path="url(#mathWaterClip)">${pictures}</g>`:pictures;
 const labels=incoming?`${base} + ${incoming} = ?`:`${base} ${kind==='fish'?'peixes':kind==='bird'?'aves':kind==='cloud'?'nuvens':'flores'}`;
 return `<svg class="math-scene math-${kind}" viewBox="0 0 720 230" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Ilustração: ${incoming?base+' objetos e mais '+incoming+' chegando':base+' objetos'}" xmlns="http://www.w3.org/2000/svg">${defs()}${bg}${clipped}<rect x="248" y="8" width="224" height="40" rx="20" fill="#ffffff" opacity=".92"/><text x="360" y="35" font-size="25" font-weight="900" fill="#245a77" text-anchor="middle">${labels}</text></svg>`;
}
window.createCountingScene=countingScene;
 window.createScene=scene;
})();
