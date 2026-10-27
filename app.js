/* A Grande Jornada do Saber · versão 4.0 · 4, 5 e 6 anos · offline */
'use strict';
(()=>{
  const DATA=window.GAME_DATA;
  const days=DATA.days;
  const $=id=>document.getElementById(id);
  const KEY='jornada-criacao-v1'; // Chave mantida para preservar as estrelas da versão anterior.
  const DEFAULT={schema:3,active:'1',sound:true,profiles:{
    '1':{age:'4',completed:[],records:{}},
    '2':{age:'6',completed:[],records:{}},
    '3':{age:'5',completed:[],records:{}}
  }};
  let data,storageAvailable=true;
  try {
    const prev=JSON.parse(localStorage.getItem(KEY)||'null');
    data=structuredClone(DEFAULT);
    if(prev && prev.profiles){
      data.active=['1','2','3'].includes(prev.active)?prev.active:'1';
      data.sound=prev.sound!==false;
      for(const id of ['1','2','3']){
        const saved=prev.profiles[id]||{};
        data.profiles[id]={...data.profiles[id],...saved,
          completed:Array.isArray(saved.completed)?saved.completed.filter(n=>Number.isInteger(n)&&n>=1&&n<=7):[],
          records:saved.records&&typeof saved.records==='object'?saved.records:{}};
        // Um segundo explorador nunca usado antes recebe o novo nível de 6 anos.
        if(id==='2' && prev.schema!==2 && saved.age==='4' && !data.profiles[id].completed.length && !saved.records){
          data.profiles[id].age='6';
        }
        if(!['4','5','6'].includes(data.profiles[id].age))data.profiles[id].age=id==='1'?'4':id==='2'?'6':'5';
      }
    }
  } catch(e){data=structuredClone(DEFAULT);storageAvailable=false;}
  let view='home',dayId=1,phase='explore',found=0,walkerX=12,walkLock=false,exploreNotice='',magicPosition=null,answer=null,wrongPick=null,
    feedback='',mistakes=0,shownOptions=null,activeAudio=null,actx=null;
  const profile=()=>data.profiles[data.active];
  const completed=()=>profile().completed;
  const currentDay=()=>days[dayId-1];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){storageAvailable=false;}};
  const audioName=key=>key.replaceAll('.','_');
  const levelText=age=>age==='4'?'4 anos · primeiras letras':age==='5'?'5 anos · sílabas e contagem':'6 anos · sílabas e desafios';
  const resetQuestion=()=>{answer=null;wrongPick=null;feedback='';mistakes=0;shownOptions=null;};
  const currentQuestion=()=>{
    const d=currentDay();
    return phase==='letter'?d.literacy[profile().age]:
      phase==='quiz'?d.discovery[profile().age]:d.bonus6;
  };
  const currentChoices=()=>{
    if(!shownOptions){
      shownOptions=[...currentQuestion().options];
      for(let i=shownOptions.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [shownOptions[i],shownOptions[j]]=[shownOptions[j],shownOptions[i]];
      }
    }
    return shownOptions;
  };
  const questionAudio=()=>`d${dayId}.${phase==='letter'?'letter'+profile().age:phase==='quiz'?'quiz'+profile().age:'bonus6'}`;
  const hintAudio=()=>phase==='letter'?'hintLetter'+profile().age:`d${dayId}.${phase==='quiz'?'hint'+profile().age:'bonusHint6'}`;
  function stopVoice(){
    if(activeAudio){try{activeAudio.pause();activeAudio.currentTime=0;}catch(e){}activeAudio=null;}
    if('speechSynthesis' in window){try{speechSynthesis.cancel();}catch(e){}}
  }
  function narrate(key){
    if(!data.sound)return;
    const msg=DATA.narrations[key];if(!msg)return;
    stopVoice();
    try {
      if('speechSynthesis' in window){
        const pt=speechSynthesis.getVoices().find(v=>/^pt-BR/i.test(v.lang))||
          speechSynthesis.getVoices().find(v=>/^pt/i.test(v.lang));
        if(pt){const utter=new SpeechSynthesisUtterance(msg);utter.lang='pt-BR';utter.voice=pt;
          utter.rate=profile().age==='4'?.82:.9;utter.pitch=1.06;speechSynthesis.speak(utter);return;}
      }
    }catch(e){}
    try{activeAudio=new Audio('./audio/'+audioName(key)+'.mp3');activeAudio.play().catch(()=>{});}catch(e){}
  }
  function tone(type){
    if(!data.sound)return;
    try {
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      if(!actx)actx=new C();if(actx.state==='suspended')actx.resume();
      const now=actx.currentTime;
      (type==='good'?[523,659,784]:type==='win'?[523,659,784,1047]:[270,240]).forEach((f,i)=>{
        const osc=actx.createOscillator(),gain=actx.createGain();osc.type='sine';osc.frequency.value=f;
        gain.gain.setValueAtTime(.0001,now+i*.105);
        gain.gain.exponentialRampToValueAtTime(.13,now+i*.105+.014);
        gain.gain.exponentialRampToValueAtTime(.0001,now+i*.105+.16);
        osc.connect(gain).connect(actx.destination);osc.start(now+i*.105);osc.stop(now+i*.105+.17);
      });
    }catch(e){}
  }
  function updateChrome(){
    $('score').innerHTML=`⭐ <strong>${completed().length}</strong><span class="score-suffix">/ 7</span>`;
    $('soundBtn').textContent=data.sound?'🔊':'🔇';
    $('soundBtn').setAttribute('aria-label',data.sound?'Desligar som':'Ligar som');
  }
  function setScreen(html){$('screen').innerHTML=html;updateChrome();}
  function heroArt(){return `<div class="hero-picture">${window.createScene(3)}</div>`;}
  function renderHome(){
    stopVoice();view='home';
    const cards=['1','2','3'].map(id=>{
      const p=data.profiles[id],active=data.active===id;
      return `<button class="profile-choice v2-profile" data-profile="${id}" data-picked="${active}" aria-pressed="${active}">
        <span class="profile-avatar">${id==='1'?'🧒🏽':id==='2'?'👧🏻':'🧒🏻'}</span>
        <span><strong>Explorador ${id}</strong><small>${levelText(p.age)}</small><small>⭐ ${p.completed.length} de 7 dias</small></span>
        <span class="profile-check">${active?'✓':''}</span>
      </button>`;
    }).join('');
    setScreen(`<section class="hero"><div class="hero-copy"><div class="eyebrow">🌿 Uma aventura na Bíblia</div>
      <h1>A Grande<br><em>Jornada do Saber</em></h1>
      <p>Caminhe pelos <strong>sete dias da criação</strong>, toque nos desenhos, descubra surpresas e aprenda com desafios para sua idade!</p>
      <div class="pick-label">Quem vai explorar hoje?</div><div class="profiles v2-profiles">${cards}</div>
      <p class="save-note">${storageAvailable?'Cada explorador tem sua idade, suas perguntas e suas estrelas neste aparelho.':'Atenção: este navegador não está salvando o progresso.'}</p>
      <button class="main-button" id="startBtn">Começar minha aventura ✨</button>
      <button class="small-link" id="adjustLevelBtn" type="button">⚙️ Alterar idade do explorador selecionado</button>
      </div>${heroArt()}</section>`);
    document.querySelectorAll('[data-profile]').forEach(b=>b.onclick=()=>{
      data.active=b.dataset.profile;save();renderHome();
    });
    $('adjustLevelBtn').onclick=openSettings;
    $('startBtn').onclick=()=>{tone('good');renderMap();};
  }
  function mapCard(d){
    const done=completed().includes(d.id),unlocked=done||d.id===1||completed().includes(d.id-1);
    return `<button class="map-card ${unlocked&&!done?'active':''}" data-day="${d.id}" ${unlocked?'':'disabled'}
      aria-label="Dia ${d.id}: ${esc(d.title)}. ${done?'Concluído':unlocked?'Disponível':'Bloqueado'}">
      <div class="map-preview">${window.createScene(d.id)}${!unlocked?'<div class="map-lock" aria-hidden="true">🔒</div>':''}</div>
      <div class="map-info"><span class="day-num">Dia ${d.id} ${done?'⭐':''}</span>
        <strong>${esc(d.title)}</strong><span class="card-state">${done?'✓ Concluído':unlocked?'▶ Vamos explorar':'🔒 Termine o anterior'}</span>
      </div></button>`;
  }
  function renderMap(){
    stopVoice();view='map';
    setScreen(`<section class="map-view"><div class="section-head"><div>
      <div class="eyebrow" style="margin:0 0 4px">✦ A Floresta da Criação</div><h1>Escolha um dia para explorar</h1>
      <p>${esc(levelText(profile().age))}. Complete um dia para abrir o próximo.</p></div>
      <span class="round-pill">${completed().length} de 7 ⭐ · ${Object.keys(profile().discoveries||{}).length} ✨</span></div>
      <div class="map-grid">${days.map(mapCard).join('')}</div>
      <p class="map-bible">📖 Inspirado em Gênesis 1:1–31 e 2:1–3</p></section>`);
    document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>startDay(Number(b.dataset.day)));
  }
  function startDay(n){
    const d=days[n-1];
    if(!d||!(n===1||completed().includes(n)||completed().includes(n-1)))return;
    view='game';dayId=n;phase='explore';found=0;walkerX=12;walkLock=false;exploreNotice='';magicPosition=null;resetQuestion();renderGame();narrate(`d${n}.story`);
  }
  function dayHeader(d){
    const names={explore:'🔎 Explorar',letter:'🔤 Letras',quiz:'🧩 Descoberta',bonus:'🧠 Missão especial',complete:'⭐ Vitória'};
    return `<div class="stage-bar"><div class="stage-heading">
       <button class="sub-button" id="backMap" aria-label="Voltar ao mapa" style="padding:8px 10px;min-width:42px">←</button>
       <div><h1>Dia ${d.id} · ${esc(d.title)}</h1><p>${esc(d.subtitle)} <span class="verse">· ${esc(d.ref)}</span></p></div>
       </div><span class="round-pill">${names[phase]}</span></div>`;
  }
  function storyBox(d){return `<div class="story-blurb"><span class="story-icon">📖</span><p>${esc(d.story)}</p>
    <button id="readStory" type="button" aria-label="Ouvir a história novamente" title="Ouvir a história">🔊</button></div>`;}
  function progressDots(){
    const phases=profile().age==='6'?['explore','letter','quiz','bonus']:['explore','letter','quiz'];
    return `<div class="stepper" aria-label="Etapa ${phases.indexOf(phase)+1} de ${phases.length}">${phases.map(p=>`<span class="${phase===p?'on':''}"></span>`).join('')}</div>`;
  }
function sceneHtml(d,compact=false){
  if(phase!=='explore')return `<div class="scene ${compact?'compact':''}">${window.createScene(d.id)}</div>`;
  // Alvos transparentes sobre o próprio desenho. Sem mão, círculo ou marcador visível.
  const sizes={
    1:[[27,40],[27,41]],2:[[26,33],[28,36]],3:[[22,29],[22,47]],
    4:[[19,38],[19,40]],5:[[21,29],[20,32]],6:[[23,30],[22,45]],7:[[22,53],[25,29]]
  };
  const targets=d.objects.map((o,i)=>{
    if(i<found)return '';
    const [w,h]=sizes[d.id][i];
    return `<button type="button" class="object-target" style="left:${o.x}%;top:${o.y}%;width:${w}%;height:${h}%"
        data-item="${i}" aria-label="Explorar ${esc(o.name)}" title="${esc(o.name)}"></button>`;
  }).join('');
  const special=window.JourneyAdventure.secret(d.id);
  const discoveries=profile().discoveries||{};
  const foundSecret=Boolean(discoveries[d.id]);
  const secretTarget=`<button class="secret-target" type="button" data-secret="${d.id}"
    style="left:${special.x}%;top:${special.y}%" aria-label="Descobrir ${esc(special.name)}" title="${esc(special.name)}"></button>`;
  const sparkles=magicPosition?`<div class="scene-effect" style="left:${magicPosition.x}%;top:${magicPosition.y}%" aria-hidden="true">${window.JourneyAdventure.effect(d.id)}</div>`:'';
  const state=foundSecret?'with-secret':'';
  return `<div class="scene adventure-stage ${state}" id="adventureStage" aria-label="Cenário interativo: toque nos elementos para explorá-los">
    ${window.createScene(d.id)}${window.JourneyAdventure.trail(d.id)}
    ${targets}${secretTarget}
    <div class="walker" id="walker" style="left:${walkerX}%" aria-hidden="true">${window.JourneyAdventure.avatar(data.active)}</div>
    ${sparkles}
  </div>`;
}
function exploreArea(d){
  const done=found>=d.objects.length;
  const specialFound=Boolean((profile().discoveries||{})[d.id]);
  const text=exploreNotice|| (done?`Você encontrou ${d.objects.map(o=>o.name).join(' e ')}!`:
        `Encontre e toque: <strong>${esc(d.objects[found].name)}</strong> (${found+1} de ${d.objects.length})`);
  return `${sceneHtml(d)}
    <p class="walk-instruction">Toque em um lugar para caminhar. Toque nos desenhos para fazer descobertas.</p>
    <div class="caption-bar" aria-live="polite"><span class="narrator-face">🧭</span>
      <div class="caption-text">${text}</div>
      <button class="voice-mini" id="replayInstruction" aria-label="Ouvir instrução" title="Ouvir instrução">🔊</button>
      ${progressDots()}</div>
      <p class="secret-progress">${specialFound?'✨ Descoberta especial encontrada!':
        '🌿 Existe uma surpresa neste cenário. Experimente tocar em outros elementos!'}
      </p>
      ${done?'<div class="finish-buttons"><button class="main-button" id="nextFromExplore">Vamos brincar com as letras ➜</button></div>':''}`;
}
function speakDiscovery(day){
  const secret=window.JourneyAdventure.secret(day);
  if(!data.sound)return;
  stopVoice();
  const msg=`Você encontrou ${secret.name}! ${secret.fact}`;
  try{
    if('speechSynthesis' in window){
      const voices=speechSynthesis.getVoices();
      const voice=voices.find(v=>/^pt-BR/i.test(v.lang))||voices.find(v=>/^pt/i.test(v.lang));
      if(voice){const u=new SpeechSynthesisUtterance(msg);u.lang='pt-BR';u.voice=voice;u.rate=.83;speechSynthesis.speak(u);return;}
    }
  }catch(e){}
  try{activeAudio=new Audio(`./audio/secret_${day}.mp3`);activeAudio.play().catch(()=>{});}catch(e){}
}
function walkTo(x,done){
  if(walkLock||phase!=='explore')return;
  const target=Math.min(93,Math.max(7,x));
  const node=$('walker');
  if(!node){if(done)done();return;}
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delta=target-walkerX;
  const duration=reduced?0:Math.min(1900,Math.max(170,Math.abs(delta)*23));
  walkLock=true;node.classList.toggle('face-left',delta<0);
  node.classList.add('walking');
  node.style.transition=`left ${duration}ms linear`;
  requestAnimationFrame(()=>{node.style.left=`${target}%`;});
  walkerX=target;
  setTimeout(()=>{
    walkLock=false;
    node.classList.remove('walking');
    if(done)done();
  },duration+55);
}
function exploreSecret(){
  const s=window.JourneyAdventure.secret(dayId);
  const previous=Boolean((profile().discoveries||{})[dayId]);
  if(!profile().discoveries)profile().discoveries={};
  profile().discoveries[dayId]=true;
  exploreNotice=`✨ <strong>Descoberta:</strong> ${esc(s.fact)}`;
  magicPosition={x:s.x,y:s.y};
  save();renderGame();
  if(!previous)tone('win');else tone('good');
  speakDiscovery(dayId);
}
const syllableMap={
  'TERRA':'TER-RA','ÁRVORE':'ÁR-VO-RE','PEIXE':'PEI-XE','PEIXES':'PEI-XES',
  'LEÃO':'LE-ÃO','DESCANSO':'DES-CAN-SO','DESCANSOU':'DES-CAN-SOU',
  'ÁGUA':'Á-GUA','ÁGUAS':'Á-GUAS','LUA':'LU-A','NUVENS':'NU-VENS','NUVEM':'NU-VEM',
  'PESSOAS':'PES-SO-AS','PESSOA':'PES-SO-A','ANIMAIS':'A-NI-MAIS','TERRESTRES':'TER-RES-TRES',
  'FLORES':'FLO-RES','FLOR':'FLOR','QUARTO':'QUAR-TO','SEGUNDO':'SE-GUN-DO',
  'PRIMEIRO':'PRI-MEI-RO','TERCEIRO':'TER-CEI-RO','SÉTIMO':'SÉ-TI-MO',
  'CÉU':'CÉU','SOL':'SOL','LUZ':'LUZ','MAR':'MAR','DIA':'DI-A',
  'HOMEM':'HO-MEM','MULHER':'MU-LHER','ESTRELAS':'ES-TRE-LAS',
  'AVE':'A-VE','AVES':'A-VES','CRIOU':'CRI-OU',
  'ESCU-RIDÃO':'ES-CU-RI-DÃO','ESCURIDÃO':'ES-CU-RI-DÃO'
};
function visualText(raw){
  if(profile().age==='4')return esc(raw);
  // Divisão silábica visual, exclusivamente na leitura; valor original corrige a resposta.
  return esc(String(raw).replace(/[A-ZÀ-Ú]+/g, token=>syllableMap[token]||token));
}
  function questArea(d){
    const isLetter=phase==='letter',isBonus=phase==='bonus';
    const q=currentQuestion();
    const labels={letter:'DESAFIO DAS LETRAS',quiz:'DESAFIO DAS DESCOBERTAS',bonus:'MISSÃO ESPECIAL · 6 ANOS'};
    const math=q.math;
    const pictures=math?`<div class="math-visual">${window.createCountingScene(math)}</div>`:'';
    const hint=mistakes>=2?`<div class="hint-box" role="status">💡 ${esc(q.hint||'Ouça e tente mais uma vez.')}</div>`:'';
    return `<div class="quest-layout">${sceneHtml(d,true)}
      <section class="challenge age-${profile().age}" aria-label="${esc(labels[phase])}">
       <div class="challenge-top"><span class="challenge-label">${labels[phase]}</span>
       <button class="voice-mini" id="replayInstruction" aria-label="Ouvir pergunta" title="Ouvir pergunta">🔊</button></div>
       ${isLetter?`<div class="word-card">${profile().age==='4'?esc(d.word):esc(d.syllables)}</div>`:pictures}
       <p class="question">${esc(q.q)}</p>
       <div class="choices">${currentChoices().map((opt,i)=>`<button type="button" data-choice="${i}"
         class="choice ${answer===opt?'correct':wrongPick===opt?'wrong':''}"
         ${answer!==null?'disabled':''}>${visualText(opt)}</button>`).join('')}</div>
       <div class="feedback ${wrongPick!==null&&answer===null?'try':''}" aria-live="polite">${answer!==null?
         '🌟 Muito bem! Você conseguiu!':feedback?esc(feedback):'Toque na resposta que você escolher.'}</div>
       ${hint}
       ${answer===null&&mistakes>0?'<button class="hint-action" id="hearHint" type="button">🔊 Ouvir uma dica</button>':''}
       ${answer!==null?`<div class="finish-buttons"><button class="main-button" id="nextChallenge">
         ${phase==='letter'?'Próxima descoberta':phase==='quiz'&&profile().age==='6'?'Missão especial':isBonus?'Concluir o dia':'Concluir o dia'} ➜
       </button></div>`:''}
      </section></div>`;
  }
  function endArea(d){
    return `<div class="stage-finish"><div class="bigstar" aria-hidden="true">🌟</div>
      <h2>Dia ${d.id} concluído!</h2><p>Você explorou a criação de Deus e resolveu os desafios do seu nível.
      Sua estrela ficou guardada neste aparelho!</p>
      <div class="starline">${'⭐'.repeat(Math.min(7,completed().length))}</div>
      <div class="finish-buttons"><button class="sub-button" id="backToMap">🗺️ Ver mapa</button>
      <button class="main-button" id="nextDay">${d.id<7?'Conhecer o próximo dia ➜':'Ver todas as estrelas ✨'}</button></div></div>`;
  }
  function renderGame(){
    view='game';const d=currentDay();
    const main=phase==='explore'?exploreArea(d):['letter','quiz','bonus'].includes(phase)?questArea(d):endArea(d);
    setScreen(`<section class="game-view">${dayHeader(d)}${phase==='complete'?'':storyBox(d)}${main}</section>`);
    $('backMap').onclick=renderMap;
    if($('readStory'))$('readStory').onclick=()=>narrate(`d${d.id}.story`);
    if(phase==='explore'){
      document.querySelectorAll('[data-item]').forEach(b=>b.onclick=e=>{
        e.stopPropagation();if(walkLock)return;
        const idx=Number(b.dataset.item),o=d.objects[idx];
        if(idx!==found)return;
        walkTo(o.x,()=>interact(idx));
      });
      const special=document.querySelector('[data-secret]');
      if(special)special.onclick=e=>{e.stopPropagation();if(!walkLock){
        const s=window.JourneyAdventure.secret(dayId);
        walkTo(s.x,exploreSecret);
      }};
      const stage=$('adventureStage');
      if(stage)stage.addEventListener('click',e=>{
        if(e.target.closest('button')||walkLock)return;
        const rect=stage.getBoundingClientRect();
        walkTo(((e.clientX-rect.left)/rect.width)*100,()=>{});
      });
      $('replayInstruction').onclick=()=>narrate(`d${d.id}.find${Math.min(found,1)}`);
      if($('nextFromExplore'))$('nextFromExplore').onclick=()=>{
        phase='letter';resetQuestion();renderGame();narrate(questionAudio());
      };
    } else if(['letter','quiz','bonus'].includes(phase)){
      $('replayInstruction').onclick=()=>narrate(questionAudio());
      document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.choice)));
      if($('hearHint'))$('hearHint').onclick=()=>narrate(hintAudio());
      if($('nextChallenge'))$('nextChallenge').onclick=nextChallenge;
    } else {
      $('backToMap').onclick=renderMap;
      $('nextDay').onclick=()=>d.id===7?renderComplete():startDay(d.id+1);
    }
  }
  function interact(i){
    const d=currentDay();
    if(i!==found){tone('wrong');narrate(`d${d.id}.find${found}`);return;}
    found++;tone('good');feedback='';exploreNotice=`🌟 Você encontrou <strong>${esc(d.objects[i].name)}</strong>! ${esc(d.objects[i].phrase)}`;magicPosition={x:d.objects[i].x,y:d.objects[i].y};renderGame();narrate(`d${d.id}.found${i}`);
  }
  function recordAnswer(isFirst){
    const records=profile().records;
    const rec=records[dayId]||{answered:0,firstTry:0,errors:0};
    rec.answered++;
    if(isFirst)rec.firstTry++;
    rec.errors+=mistakes;
    records[dayId]=rec;
    save();
  }
  function choose(i){
    if(answer!==null)return;
    const q=currentQuestion(),choice=currentChoices()[i];if(choice===undefined)return;
    if(choice===q.correct){
      answer=choice;wrongPick=null;feedback='';recordAnswer(mistakes===0);
      tone('good');renderGame();narrate('correct');
    } else {
      mistakes++;wrongPick=choice;
      feedback=mistakes>=2?'Você consegue! Veja a dica abaixo.':'Quase! Vamos tentar outra resposta. 😊';
      tone('wrong');renderGame();narrate(mistakes>=2?hintAudio():'wrong');
    }
  }
  function nextChallenge(){
    if(phase==='letter')phase='quiz';
    else if(phase==='quiz'&&profile().age==='6')phase='bonus';
    else if(phase==='quiz'||phase==='bonus'){
      phase='complete';
      if(!completed().includes(dayId)){profile().completed.push(dayId);profile().completed.sort((a,b)=>a-b);save();}
      tone('win');
    }
    resetQuestion();renderGame();
    if(phase==='complete')narrate(`d${dayId}.end`);
    else narrate(questionAudio());
  }
  function renderComplete(){
    stopVoice();view='complete';
    setScreen(`<section class="complete-hero"><div class="starline">⭐ ⭐ ⭐ ⭐ ⭐ ⭐ ⭐</div>
      <h1>Parabéns, explorador!</h1><p>Você viajou pelos <strong>sete dias da criação</strong>,
      aprendeu e descobriu maravilhas feitas por Deus. A Bíblia diz que Ele viu que tudo o que havia feito era muito bom!</p>
      <p class="verse">Gênesis 1:31</p><div class="finish-buttons">
      <button class="sub-button" id="showMap">🗺️ Rever os dias</button>
      <button class="main-button" id="playFirst">🔁 Jogar de novo</button></div></section>`);
    $('showMap').onclick=renderMap;$('playFirst').onclick=()=>startDay(1);
    tone('win');narrate('all_done');
  }
  function settingsSummary(){
    return ['1','2','3'].map(id=>{
      const p=data.profiles[id];
      const played=Object.values(p.records||{});
      const answered=played.reduce((a,r)=>a+(r.answered||0),0);
      const firstTry=played.reduce((a,r)=>a+(r.firstTry||0),0);
      const secrets=Object.keys(p.discoveries||{}).filter(day=>p.discoveries[day]).length;
      return `<div class="summary-item"><strong>Explorador ${id} · ${p.age} anos</strong>
        <span>⭐ ${p.completed.length} de 7 dias · ✨ ${secrets} descobertas · ${answered} desafios respondidos${answered?` · ${firstTry} de primeira`:''}</span></div>`;
    }).join('');
  }
  function openSettings(){
    $('ageSelect').value=profile().age;
    $('currentProfileLabel').textContent=`Explorador ${data.active}`;
    $('parentSummary').innerHTML=settingsSummary();
    $('settingsDialog').showModal();
  }
  $('homeBtn').onclick=()=>view==='game'?renderMap():renderHome();
  $('soundBtn').onclick=()=>{
    data.sound=!data.sound;save();
    if(!data.sound)stopVoice();else{tone('good');narrate('audio_check');}
    updateChrome();
  };
  $('settingsBtn').onclick=openSettings;
  $('ageSelect').onchange=e=>{
    profile().age=e.target.value;save();$('parentSummary').innerHTML=settingsSummary();
    if(view==='game'&&['letter','quiz','bonus'].includes(phase)){
      if(phase==='bonus'&&profile().age!=='6')phase='quiz';
      resetQuestion();renderGame();
    }
    // Atualiza o cartão na volta para a tela inicial.
  };
  $('testVoice').onclick=()=>narrate('audio_check');
  $('resetBtn').onclick=()=>{
    if(window.confirm('Apagar as estrelas e os desafios deste explorador? O progresso do outro será mantido.')){
      profile().completed=[];profile().records={};profile().discoveries={};save();$('settingsDialog').close();stopVoice();renderHome();
    }
  };
  $('settingsDialog').addEventListener('close',()=>{
    if(view==='home')renderHome();else if(view==='map')renderMap();
  });
  renderHome();
  if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
    window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
  }
})();
