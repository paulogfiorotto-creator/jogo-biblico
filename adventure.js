/* Jornada do Saber 4.0 · interações e caminhada na trilha, sem bibliotecas externas. */
(function(){'use strict';
  const secrets={
    1:{x:53,y:55,name:'um raio de luz',fact:'Deus chamou a luz de dia. Gênesis 1:5.'},
    2:{x:55,y:77,name:'uma onda',fact:'Deus chamou a expansão de céu. Gênesis 1:8.'},
    3:{x:47,y:86,name:'uma flor',fact:'Deus fez a terra produzir plantas com sementes. Gênesis 1:11–12.'},
    4:{x:62,y:44,name:'uma estrela',fact:'Deus fez os luminares para marcar dias, anos e estações. Gênesis 1:14.'},
    5:{x:44,y:81,name:'um peixe',fact:'Deus abençoou os animais das águas e as aves. Gênesis 1:22.'},
    6:{x:51,y:78,name:'uma ovelha',fact:'Deus criou o ser humano à sua imagem. Gênesis 1:27.'},
    7:{x:57,y:85,name:'uma flor',fact:'Deus abençoou e santificou o sétimo dia. Gênesis 2:3.'}
  };
  function avatar(id){
    const colors={'1':['#4ea9e5','#7b4a2b','#d9a274'],'2':['#e8777a','#503227','#e7af85'],'3':['#f4b94d','#453532','#c88862']};
    const [shirt,hair,skin]=colors[id]||colors['1'];
    // Braços e pernas em grupos separados para simular passos reais.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 157" aria-hidden="true">
      <ellipse cx="50" cy="151" rx="29" ry="6" fill="#243a42" opacity=".25"/>
      <g class="avatar-leg left-leg"><path d="M40 109 L35 141" stroke="#4c5879" stroke-width="12" stroke-linecap="round"/><path d="M31 144 H45" stroke="#553e34" stroke-width="10" stroke-linecap="round"/></g>
      <g class="avatar-leg right-leg"><path d="M61 109 L66 141" stroke="#4c5879" stroke-width="12" stroke-linecap="round"/><path d="M57 144 H72" stroke="#553e34" stroke-width="10" stroke-linecap="round"/></g>
      <g class="avatar-arm left-arm"><path d="M33 78 L22 112" stroke="${skin}" stroke-width="12" stroke-linecap="round"/></g>
      <g class="avatar-arm right-arm"><path d="M67 78 L79 111" stroke="${skin}" stroke-width="12" stroke-linecap="round"/></g>
      <rect x="30" y="68" width="40" height="48" rx="15" fill="${shirt}" stroke="#314a6c" stroke-width="2"/>
      <rect x="35" y="108" width="30" height="13" rx="5" fill="#4c5879"/>
      <circle cx="50" cy="42" r="29" fill="${skin}" stroke="#835d4a" stroke-width="1.5"/>
      <path d="M21 35 Q18 8 48 9 Q76 7 80 35 L71 27 Q47 38 30 26Z" fill="${hair}"/>
      ${id==='2'?`<path d="M76 38 Q91 53 75 78" fill="none" stroke="${hair}" stroke-width="13" stroke-linecap="round"/>`:
        id==='3'?`<path d="M22 20 Q49 -2 77 19" fill="none" stroke="#6b865b" stroke-width="8"/>`:''}
      <circle cx="40" cy="43" r="3.4" fill="#263444"/><circle cx="59" cy="43" r="3.4" fill="#263444"/>
      <path d="M43 54 Q50 60 58 54" fill="none" stroke="#924d43" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M32 68 Q50 61 68 68" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
    </svg>`;
  }
  function trail(id){
    const water=id===2||id===5;
    const bg=water
      ? `<path d="M0 486 Q240 471 480 486 T960 486 L960 540 H0Z" fill="#987451" stroke="#6d5136" stroke-width="8"/>
         ${[75,235,395,555,715,875].map(x=>`<path d="M${x} 483 V540" stroke="#72533c" stroke-width="5" opacity=".75"/>`).join('')}
         <path d="M0 515 H960" stroke="#c49d6d" stroke-width="5"/>`
      : id===1||id===4
      ? `<path d="M0 516 Q300 452 555 509 Q780 481 960 515 V540 H0Z" fill="#b5a396" opacity=".65"/>`
      : `<path d="M0 519 Q250 456 480 508 Q735 465 960 521 V540 H0Z" fill="#dfcc9f" opacity=".85"/>
         <path d="M0 531 Q280 480 480 521 Q728 486 960 534" fill="none" stroke="#fff2ce" stroke-width="5" opacity=".6"/>`;
    return `<svg class="adventure-trail" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${bg}</svg>`;
  }
  function secret(day){return secrets[day]}
  function effect(day){
    const glow='<circle cx="50" cy="50" r="24" fill="#ffe9a3" opacity=".4"/>';
    const shapes={
      1:`${glow}<g stroke="#fff6c0" stroke-width="5" stroke-linecap="round"><path d="M50 2 V22 M50 78 V98 M2 50 H22 M78 50 H98 M16 16 L30 30 M70 70 L84 84 M84 16 L70 30 M30 70 L16 84"/></g>`,
      2:`<g fill="none" stroke="#efffff" stroke-width="7" stroke-linecap="round"><path d="M9 33 Q26 14 44 33 T82 33 M9 57 Q26 38 44 57 T82 57 M9 80 Q26 61 44 80 T82 80"/></g>`,
      3:`<path d="M51 92 Q51 59 46 35" fill="none" stroke="#34835b" stroke-width="8"/><path d="M47 72 Q19 67 18 43 Q49 38 47 72 M48 59 Q75 29 85 46 Q69 70 48 59" fill="#7bc66b"/><circle cx="45" cy="26" r="12" fill="#ffc96f"/>`,
      4:`<path d="M50 5 L60 37 L92 50 L60 61 L50 94 L39 61 L7 50 L39 37Z" fill="#fff6bc"/><circle cx="15" cy="17" r="5" fill="#fff"/><circle cx="84" cy="82" r="6" fill="#fff"/>`,
      5:`<g fill="none" stroke="#e5fcff" stroke-width="5"><circle cx="27" cy="76" r="9"/><circle cx="62" cy="51" r="13"/><circle cx="38" cy="24" r="6"/><circle cx="82" cy="81" r="5"/></g>`,
      6:`<g fill="#fff0ba"><circle cx="33" cy="35" r="9"/><circle cx="57" cy="24" r="8"/><circle cx="79" cy="37" r="9"/><path d="M48 46 Q68 41 77 68 Q81 83 66 84 L39 84 Q20 77 30 60Z"/></g>`,
      7:`<path d="M51 84 Q27 52 43 16 Q80 33 51 84Z" fill="#9dd389"/><path d="M45 32 L56 78" stroke="#4d8a57" stroke-width="4"/><path d="M69 58 Q80 44 89 38" stroke="#e4efb0" stroke-width="4" stroke-linecap="round"/>`
    };
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${shapes[day]||glow}</svg>`;
  }
  window.JourneyAdventure={avatar,trail,secret,effect};
})();
