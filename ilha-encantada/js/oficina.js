// Oficina dos Responsáveis: acesso por ação adulta deliberada (segurar + conta),
// ajustes por criança e por área, revisão dos textos bíblicos, registro do que
// foi praticado (sem notas) e cópia de segurança do progresso.
import { el, icone, formatarData } from './util.js';
import * as estado from './estado.js';
import * as audio from './audio.js';
import { AREAS, NIVEIS } from './estado.js';
import { editorPerfil } from './telas.js';
import { avatarCanvas } from './arte/ilustracoes.js';

const vezes = n => (n === 1 ? '1 vez' : `${n} vezes`);

const $ = id => document.getElementById(id);

// Confirmação dentro do próprio botão (sem caixas do navegador):
// o 1º toque troca o texto por um aviso; o 2º toque, em até 5 s, executa.
function botaoConfirmado(texto, aviso, acao, classe = 'btn perigo') {
  const b = el('button', { class: classe, texto });
  let armado = null;
  b.addEventListener('click', () => {
    if (armado) { clearTimeout(armado); armado = null; b.textContent = texto; acao(); return; }
    b.textContent = aviso;
    armado = setTimeout(() => { armado = null; b.textContent = texto; }, 5000);
  });
  return b;
}

// ---------- Portão adulto ----------
export function abrirPortaoAdulto(app, { aoLiberar = null } = {}) {
  return new Promise(resolve => {
    const camada = $('camada-sobreposta');
    camada.hidden = false;
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    const entrada = el('input', { type: 'text', inputmode: 'numeric', 'aria-label': 'Resposta', readonly: true });
    const aviso = el('p', { class: 'aviso', hidden: true, texto: 'Resposta diferente. Tente de novo.' });
    const fechar = () => { camada.replaceChildren(); camada.hidden = true; resolve(); };
    const conferir = () => {
      if (Number(entrada.value) === a * b) {
        if (aoLiberar) { camada.replaceChildren(); camada.hidden = true; aoLiberar(); resolve(); }
        else abrirOficina(app, camada).then(fechar);
      } else { aviso.hidden = false; entrada.value = ''; }
    };
    const teclado = el('div', { class: 'teclado-num' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(t => el('button', {
      texto: String(t), onclick: () => {
        if (t === '⌫') entrada.value = entrada.value.slice(0, -1);
        else if (t === 'OK') conferir();
        else if (entrada.value.length < 3) entrada.value += t;
      },
    })));
    camada.replaceChildren(el('div', { class: 'painel oficina', estilo: { maxWidth: '560px', margin: 'auto' } }, [
      el('div', { class: 'portao' }, [
        el('div', { class: 'portao-pergunta' }, [
          el('h3', { texto: 'Área dos responsáveis' }),
          el('p', { texto: `Para continuar, quanto é ${a} × ${b}?` }),
          entrada, aviso,
          el('button', { class: 'btn', onclick: fechar }, ['Cancelar']),
        ]),
        teclado,
      ]),
    ]));
  });
}

// ---------- Oficina ----------
function abrirOficina(app, camada) {
  return new Promise(resolve => {
    const est = estado.obter();
    let perfilSel = app.perfil || est.perfis[0] || null;
    const conteudo = el('div', { class: 'oficina-conteudo' });
    const abas = [
      ['perfis', 'Exploradores'], ['ajustes', 'Dificuldade e controles'], ['audio', 'Voz e som'],
      ['biblia', 'Textos bíblicos'], ['pratica', 'O que praticou'], ['copia', 'Cópia de segurança'], ['sobre', 'Sobre'],
    ];
    const barra = el('div', { class: 'oficina-abas', role: 'tablist' });
    const mostrar = id => {
      barra.querySelectorAll('button').forEach(b => b.classList.toggle('ativa', b.dataset.aba === id));
      conteudo.replaceChildren();
      ({ perfis, ajustes, audio: abaAudio, biblia, pratica, copia, sobre })[id]();
      conteudo.scrollTop = 0;
    };
    for (const [id, nome] of abas) barra.append(el('button', { 'data-aba': id, role: 'tab', texto: nome, onclick: () => mostrar(id) }));
    const fechar = () => {
      camada.replaceChildren();
      if (app.perfil && !$('tela-mundo').hidden) app.aplicarAjustesPerfil();
      resolve();
    };
    camada.replaceChildren(el('div', { class: 'painel oficina' }, [
      el('div', { class: 'painel-topo' }, [
        el('button', { class: 'btn-redondo btn-topo fechar', 'aria-label': 'Fechar a oficina', onclick: fechar }, [icone('i-fechar')]),
        el('div', { class: 'titulo' }, ['Oficina dos Responsáveis', el('small', { texto: `Versão ${app.versao} · 5 ilhas` })]),
      ]),
      barra,
      el('div', { class: 'painel-corpo painel-rolavel' }, [conteudo]),
    ]));

    const seletorPerfil = aoMudar => {
      if (!est.perfis.length) return el('p', { texto: 'Nenhum explorador criado ainda.' });
      const sel = el('select', { 'aria-label': 'Explorador' }, est.perfis.map(p => el('option', { value: p.id, texto: p.apelido, selected: perfilSel && p.id === perfilSel.id })));
      sel.addEventListener('change', () => { perfilSel = est.perfis.find(p => p.id === sel.value); aoMudar(); });
      return el('div', { class: 'campo' }, [el('label', { texto: 'Explorador' }), sel]);
    };

    function perfis() {
      conteudo.append(el('h3', { texto: 'Exploradores' }));
      for (const p of est.perfis) {
        conteudo.append(el('div', { class: 'campo versiculo-revisao' }, [
          avatarCanvas(p.aparencia, 60, 66),
          el('div', { estilo: { flex: '1' } }, [el('strong', { texto: p.apelido }), el('div', { class: 'meta', texto: `Ponto de partida: ${p.idadeInicial} anos · criado em ${formatarData(p.criadoEm)}` })]),
          el('button', { class: 'btn', onclick: () => editar(p) }, ['Editar']),
          botaoConfirmado('Apagar', `Toque de novo para apagar ${p.apelido}`, () => {
            estado.removerPerfil(p.id);
            if (app.perfil && app.perfil.id === p.id) { fechar(); app.irParaInicio(); return; }
            mostrar('perfis');
          }),
        ]));
      }
      conteudo.append(el('button', { class: 'btn primario', onclick: () => editar(null) }, ['Novo explorador']));
      conteudo.append(el('p', { class: 'aviso info', texto: 'Use apelidos. O jogo não pede nome completo, fotos ou voz da criança, e nada disso é enviado a serviços externos.' }));
    }
    function editar(p) {
      // O editor usa a tela de início; ao terminar, volta para a oficina
      const telaMundoVisivel = !$('tela-mundo').hidden;
      camada.hidden = true;
      editorPerfil(app, p, salvo => {
        $('tela-inicio').hidden = true;
        camada.hidden = false;
        if (app.perfil && salvo.id === app.perfil.id) { app.cena.definirAparencia(salvo.aparencia); }
        if (!telaMundoVisivel && !app.perfil) { /* na tela inicial */ }
        mostrar('perfis');
      }, () => { $('tela-inicio').hidden = true; camada.hidden = false; mostrar('perfis'); });
    }

    function ajustes() {
      conteudo.append(seletorPerfil(() => mostrar('ajustes')));
      if (!perfilSel) return;
      const aj = perfilSel.ajustes;
      const linha = (rotulo, controle, nota) => el('div', {}, [el('div', { class: 'campo' }, [el('label', { texto: rotulo }), controle]), nota ? el('p', { class: 'nota', texto: nota }) : null]);
      const select = (valor, opcoes, aoMudar) => {
        const s = el('select', {}, opcoes.map(([v, t]) => el('option', { value: v, texto: t, selected: String(v) === String(valor) })));
        s.addEventListener('change', () => { aoMudar(s.value); estado.salvar(true); });
        return s;
      };
      conteudo.append(el('h3', { texto: 'Dificuldade por área' }));
      conteudo.append(el('p', { class: 'nota', texto: 'Cada área tem seu próprio nível. Uma criança pode avançar em números e precisar de mais apoio em leitura.' }));
      for (const [area, nome] of Object.entries(AREAS)) {
        conteudo.append(linha(nome, select(aj.dificuldade[area], Object.entries(NIVEIS), v => { aj.dificuldade[area] = Number(v); })));
      }
      conteudo.append(el('h3', { texto: 'Controles' }));
      conteudo.append(linha('Como andar', select(aj.controle, [['tocar', 'Tocar no chão (sugerido aos 4 e 5 anos)'], ['joystick', 'Joystick (sugerido aos 6 anos)']], v => { aj.controle = v; })));
      conteudo.append(linha('Lado do joystick', select(aj.ladoJoystick, [['esquerda', 'Esquerda'], ['direita', 'Direita']], v => { aj.ladoJoystick = v; }), 'O botão de ação fica do lado oposto. No computador, as setas do teclado também funcionam.'));
      conteudo.append(el('h3', { texto: 'Leitura' }));
      conteudo.append(linha('Ler as respostas em voz alta', select(aj.lerOpcoes !== false ? 'sim' : 'nao', [['sim', 'Sim: ainda não lê sozinho(a)'], ['nao', 'Não: já lê sozinho(a)']], v => { aj.lerOpcoes = v === 'sim'; }), 'Com “Sim”, o jogo lê a pergunta e depois cada resposta escrita. Nos dois casos, cada resposta tem um alto-falante para ouvir de novo. Na matéria Leitura o jogo não lê sozinho: a criança toca no alto-falante quando precisar.'));
      conteudo.append(linha('Palavras', select(aj.silabasSegmentadas ? 'sim' : 'nao', [['sim', 'Mostrar em pedacinhos primeiro (BO-LA)'], ['nao', 'Mostrar inteiras primeiro (BOLA)']], v => { aj.silabasSegmentadas = v === 'sim'; }), 'A criança sempre pode alternar entre as duas formas.'));
      conteudo.append(el('h3', { texto: 'Acessibilidade' }));
      conteudo.append(linha('Movimento e estímulos', select(aj.reduzirMovimento ? 'sim' : 'nao', [['nao', 'Normal (animações suaves)'], ['sim', 'Reduzir movimentos']], v => { aj.reduzirMovimento = v === 'sim'; })));
    }

    function abaAudio() {
      const pr = est.preferencias;
      const faixa = (rotulo, chave) => {
        const r = el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: pr[chave], 'aria-label': rotulo });
        r.addEventListener('input', () => { pr[chave] = Number(r.value); audio.configurar(pr); estado.salvar(); });
        return el('div', { class: 'campo' }, [el('label', { texto: rotulo }), r]);
      };
      conteudo.append(el('h3', { texto: 'Volumes separados' }), faixa('Voz', 'volumeVoz'), faixa('Música', 'volumeMusica'), faixa('Efeitos', 'volumeEfeitos'));
      const musica = el('select', {}, [el('option', { value: 'sim', texto: 'Ligada', selected: pr.musicaLigada }), el('option', { value: 'nao', texto: 'Desligada', selected: !pr.musicaLigada })]);
      musica.addEventListener('change', () => { pr.musicaLigada = musica.value === 'sim'; audio.configurar(pr); if (pr.musicaLigada) audio.iniciarMusica(); else audio.pararMusica(); estado.salvar(true); });
      const legendas = el('select', {}, [el('option', { value: 'nao', texto: 'Sem legendas', selected: !pr.legendas }), el('option', { value: 'sim', texto: 'Mostrar legenda das falas', selected: pr.legendas })]);
      legendas.addEventListener('change', () => { pr.legendas = legendas.value === 'sim'; audio.configurar(pr); estado.salvar(true); });
      conteudo.append(el('div', { class: 'campo' }, [el('label', { texto: 'Música' }), musica]), el('div', { class: 'campo' }, [el('label', { texto: 'Legendas' }), legendas]));
      conteudo.append(el('h3', { texto: 'Narrador' }));
      const narr = el('select', {}, [['pf_dora', 'Voz feminina (Kokoro “Dora”)'], ['pm_alex', 'Voz masculina (Kokoro “Alex”)']].map(([v, t]) => el('option', { value: v, texto: t, selected: pr.narrador === v })));
      narr.addEventListener('change', async () => { pr.narrador = narr.value; estado.salvar(true); await audio.carregarNarrador(pr.narrador); audio.falar('Que bom ver você de novo na ilha!'); });
      conteudo.append(el('div', { class: 'campo' }, [el('label', { texto: 'Voz' }), narr, el('button', { class: 'btn', onclick: () => audio.falar('Toque em cada laranja para colocar na cesta.') }, ['Ouvir exemplo'])]));
      conteudo.append(el('p', { class: 'nota', html: 'Compare as vozes, a voz do aparelho e a sua própria gravação na <a href="./teste-de-voz.html" target="_blank" rel="noopener">página de teste de voz</a>.' }));
      const av = est.avisos;
      conteudo.append(el('div', { class: av.vozReserva ? 'aviso' : 'aviso info' }, [
        av.vozReserva
          ? `A voz do aparelho (alternativa de emergência) foi usada ${vezes(av.vozReserva)}, a última em ${formatarData(av.ultimaVozReserva)}. Isso acontece quando um áudio pré-gravado falta ou não carrega. A qualidade e a pronúncia dessa voz variam conforme o aparelho.`
          : 'Todas as falas usadas até agora vieram dos áudios pré-gravados do jogo. A voz do aparelho só é usada em emergência.',
      ]));
      conteudo.append(el('h3', { texto: 'Usar sem internet' }));
      const megas = Object.values(audio.infoNarrador().pacotes || {}).reduce((s, p) => s + p.bytes, 0) / 1048576;
      const situacao = el('p', { class: 'nota', role: 'status', texto: `O jogo e as imagens ficam guardados neste aparelho na primeira abertura com internet. As falas vão sendo guardadas à medida que a criança usa cada parte do jogo. Antes de ficar sem internet, baixe todas pelo botão abaixo${megas ? ` (${Math.round(megas)} MB; prefira o Wi-Fi)` : ''}.` });
      const baixar = el('button', { class: 'btn primario', texto: 'Baixar todas as falas para uso sem internet' });
      baixar.addEventListener('click', async () => {
        if (!('caches' in window)) { situacao.textContent = 'Este navegador não permite guardar arquivos para uso sem internet.'; return; }
        baixar.disabled = true;
        try {
          const voz = est.preferencias.narrador;
          const manifesto = await (await fetch(`./audio/${voz}/manifesto.json`)).json();
          const cache = await caches.open('ilha-audio-v1');
          const partes = Object.values(manifesto.pacotes || {});
          let total = 0;
          for (const [i, info] of partes.entries()) {
            const url = `./audio/${voz}/${info.arquivo}`;
            if (!(await cache.match(url))) {
              situacao.textContent = `Baixando as falas: parte ${i + 1} de ${partes.length}…`;
              const r = await fetch(url);
              if (!r.ok) throw new Error(`${r.status} em ${url}`);
              await cache.put(url, r);
            }
            total += info.bytes;
          }
          situacao.textContent = `Pronto: ${Object.keys(manifesto.falas).length} falas (${Math.round(total / 1048576)} MB) guardadas neste aparelho para a voz escolhida.`;
        } catch { situacao.textContent = 'Não foi possível baixar tudo agora. Verifique a conexão e o espaço livre no aparelho e tente de novo: o que já foi baixado continua guardado.'; }
        baixar.disabled = false;
      });
      conteudo.append(situacao, baixar);
      conteudo.append(el('p', { class: 'nota', texto: 'No iPhone, se não houver som, confira o volume e a chave de silencioso.' }));
    }

    function biblia() { painelRevisaoBiblica(app, conteudo, { somenteUsados: false }); }

    function pratica() {
      conteudo.append(seletorPerfil(() => mostrar('pratica')));
      if (!perfilSel) return;
      const reg = [...perfilSel.progresso.registro].reverse();
      conteudo.append(el('p', { class: 'nota', texto: 'Registro do que a criança praticou, sem notas ou comparações. “Pistas” indica quantas ajudas foram oferecidas — é parte normal do aprendizado.' }));
      const porArea = {};
      for (const r of reg) porArea[r.area] = (porArea[r.area] || 0) + 1;
      conteudo.append(el('p', {}, Object.entries(AREAS).map(([a, nome]) => el('span', { class: 'estado aprovado', estilo: { marginRight: '8px' }, texto: `${nome}: ${porArea[a] || 0} ${porArea[a] === 1 ? 'atividade' : 'atividades'}` }))));
      const ouvidas = Object.entries(perfilSel.progresso.historias).filter(([id, v]) => v.vezes && app.conteudo.historias[id]).map(([id, v]) => `${app.conteudo.historias[id].titulo} (${vezes(v.vezes)})`);
      if (ouvidas.length) conteudo.append(el('p', { texto: `Histórias da Bíblia ouvidas, sem pontuação: ${ouvidas.join(', ')}.` }));
      if (!reg.length) { conteudo.append(el('p', { texto: 'Ainda não há atividades registradas.' })); return; }
      const tabela = el('table', {}, [el('tr', {}, ['Quando', 'Atividade', 'Área', 'Nível', 'Pistas', 'Tempo'].map(t => el('th', { texto: t })))]);
      for (const r of reg.slice(0, 80)) {
        tabela.append(el('tr', {}, [formatarData(r.quando), r.titulo, AREAS[r.area] || r.area, String(r.nivel), String(r.pistas), `${r.segundos || 0}s`].map(t => el('td', { texto: t }))));
      }
      conteudo.append(tabela);
    }

    function copia() {
      conteudo.append(el('h3', { texto: 'Exportar' }));
      conteudo.append(el('p', { texto: 'Baixa um arquivo com todos os exploradores, progresso, preferências e aprovações. Guarde-o para restaurar em outro aparelho ou navegador.' }));
      const textoCopia = el('textarea', { readonly: true, rows: 5, 'aria-label': 'Cópia do progresso em texto', hidden: true, estilo: { width: '100%', fontSize: '12px' } });
      conteudo.append(el('button', { class: 'btn primario', onclick: () => {
        const json = estado.exportarJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const a = el('a', { href: URL.createObjectURL(blob), download: `ilha-encantada-progresso-${new Date().toISOString().slice(0, 10)}.json` });
        document.body.append(a); a.click(); a.remove();
        // Se o navegador bloquear o download, o mesmo conteúdo fica aqui para copiar
        textoCopia.value = json; textoCopia.hidden = false;
      } }, ['Baixar cópia do progresso']));
      conteudo.append(el('p', { class: 'nota', texto: 'Se o arquivo não baixar, copie o texto que aparece abaixo e guarde num bloco de notas.' }), textoCopia);
      conteudo.append(el('h3', { texto: 'Importar' }));
      conteudo.append(el('p', { class: 'nota', texto: 'Importar substitui todo o progresso deste aparelho pelo do arquivo.' }));
      const arquivo = el('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'Arquivo de progresso' });
      const msg = el('p', { class: 'aviso', hidden: true });
      let textoImportar = null;
      const importar = botaoConfirmado('Importar o arquivo escolhido', 'Toque de novo para substituir o progresso', () => {
        try {
          estado.importarJSON(textoImportar);
          msg.className = 'aviso info'; msg.textContent = 'Progresso importado. O jogo vai voltar à tela inicial.'; msg.hidden = false;
          setTimeout(() => { fechar(); app.irParaInicio(); }, 1200);
        } catch (erro) { msg.className = 'aviso'; msg.textContent = erro.message; msg.hidden = false; }
      }, 'btn primario');
      importar.disabled = true;
      arquivo.addEventListener('change', async () => {
        textoImportar = arquivo.files[0] ? await arquivo.files[0].text() : null;
        importar.disabled = !textoImportar;
      });
      conteudo.append(arquivo, importar, msg);
      conteudo.append(el('h3', { texto: 'Armazenamento' }));
      conteudo.append(el('p', { class: estado.armazenamentoOk() ? 'aviso info' : 'aviso', texto: estado.armazenamentoOk()
        ? 'O progresso está sendo salvo neste navegador. Apagar os dados do site apaga o progresso: exporte uma cópia de vez em quando.'
        : 'Este navegador não está permitindo salvar (modo privado ou armazenamento bloqueado). O progresso será perdido ao fechar.' }));
      conteudo.append(botaoConfirmado('Apagar tudo deste aparelho', 'Toque de novo: apaga todos os exploradores', () => { estado.apagarTudo(); fechar(); app.irParaInicio(); }));
    }

    function sobre() {
      conteudo.append(el('h3', { texto: 'O que é este jogo' }));
      conteudo.append(el('p', { texto: `Cinco ilhas para explorar, ${Object.keys(AREAS).length} matérias em 3 níveis de dificuldade, ${Object.keys(app.conteudo.historias).length} histórias da Bíblia (com perguntas que mudam a cada vez) e narração gravada em duas vozes. Entre uma atividade e outra, a criança pode brincar com o boneco até 3 vezes (pular galho, colher amoras, pescar e outras); depois, o jogo a leva para uma atividade. As 3 brincadeiras voltam quando ela completa um grupo de 10 atividades ou uma missão do Pomar.` }));
      conteudo.append(el('h3', { texto: 'Privacidade' }));
      conteudo.append(el('p', { texto: 'Sem anúncios, compras, contas ou envio de dados. Não há inteligência artificial conversando com a criança. O progresso fica neste aparelho. A hospedagem do site pode registrar acessos técnicos (como qualquer site).' }));
      conteudo.append(el('h3', { texto: 'Limitações conhecidas' }));
      conteudo.append(el('ul', {}, [
        'Testado em navegador automatizado (Chromium) em tamanhos de celular e tablet; ainda precisa ser conferido em aparelhos reais Android e iPhone.',
        'A arte é toda desenhada em código, sem ilustrador profissional.',
        'As vozes atuais são sintéticas neurais gratuitas (Kokoro, licença Apache-2.0); avalie-as no aparelho real.',
        'Os versículos trazem a fonte e a data da conferência na aba “Textos bíblicos” e só aparecem para a criança depois da sua aprovação.',
        'As histórias da Bíblia são recontadas com palavras simples, com a passagem indicada na tela. Trechos pesados para a idade ficam de fora (por exemplo, o castigo dos acusadores de Daniel e a destruição de Jericó): conte essas partes quando achar que é hora.',
      ].map(t => el('li', { texto: t }))));
      conteudo.append(el('h3', { texto: 'Créditos e licenças' }));
      conteudo.append(el('ul', {}, [
        'Fontes Andika (SIL International) e Fredoka — SIL Open Font License 1.1.',
        'Narração gerada com o modelo Kokoro-82M (hexgrad), licença Apache-2.0; vozes “pf_dora” e “pm_alex”.',
        'Ilustrações, música e efeitos: produzidos no próprio projeto (código).',
        'Citações bíblicas: Almeida Corrigida Fiel (ACF), © 1994, 1995, 2007, 2011 Sociedade Bíblica Trinitariana do Brasil.',
      ].map(t => el('li', { texto: t }))));
    }

    mostrar(app.perfil ? 'ajustes' : 'perfis');
  });
}

// ---------- Revisão dos textos bíblicos ----------
export function painelRevisaoBiblica(app, alvo, { somenteUsados }) {
  const acervo = app.conteudo.acervo;
  const usados = new Set();
  for (const m of app.conteudo.pacote.missoes) if (m.praticar && m.praticar.versiculo) usados.add(m.praticar.versiculo);
  for (const h of Object.values(app.conteudo.historias)) for (const q of h.quadros) if (q.versiculo) usados.add(q.versiculo);
  for (const e of Object.values(app.conteudo.estacoes || {})) if (e.praticar && e.praticar.versiculo) usados.add(e.praticar.versiculo);
  alvo.append(el('p', { texto: 'Regra do jogo: nenhum texto bíblico aparece para a criança sem a sua aprovação. O texto é mostrado exatamente como está na tradução indicada; a explicação para a criança fica separada.' }));
  const trad = acervo.traducoes.ACF;
  alvo.append(el('p', { class: 'aviso', texto: `Tradução: ${trad.nome} (${trad.detentor}). ${trad.condicoes}` }));
  const ids = Object.keys(acervo.versiculos).filter(id => !somenteUsados || usados.has(id));
  ids.sort((a, b) => Number(usados.has(b)) - Number(usados.has(a)));
  for (const id of ids) {
    const v = acervo.versiculos[id];
    const aprovado = estado.versiculoAprovado(id);
    const estadoEl = el('span', { class: `estado ${!v.texto ? 'bloqueado' : aprovado ? 'aprovado' : 'pendente'}`, texto: !v.texto ? 'Texto ainda não conferido' : aprovado ? 'Aprovado' : 'Aguardando aprovação' });
    const caixa = el('div', { class: 'versiculo-revisao' }, [
      el('div', { class: 'campo', estilo: { margin: '0' } }, [el('strong', { texto: v.referencia }), estadoEl, usados.has(id) ? el('span', { class: 'estado aprovado', texto: 'Usado no jogo' }) : el('span', { class: 'meta', texto: 'Catálogo' })]),
      v.texto ? el('blockquote', { texto: `“${v.texto}”` }) : el('p', { class: 'meta', texto: 'Sem texto: a redação na tradução escolhida ainda não foi confirmada.' }),
      el('div', { class: 'meta', texto: `${v.abrangencia} · ${acervo.traducoes[v.traducao].nome} (${v.traducao}) · Contexto: ${v.contexto}` }),
      el('div', { class: 'meta', html: `Fonte: <a href="${v.fonte}" target="_blank" rel="noopener">${v.fonte}</a> · Conferência: ${v.conferencia.metodo} em ${v.conferencia.data}.${v.conferencia.pendente ? ` Pendente: ${v.conferencia.pendente}.` : ''}` }),
      v.alerta ? el('p', { class: 'aviso', texto: v.alerta }) : null,
    ]);
    if (v.texto) {
      const botao = el('button', { class: aprovado ? 'btn' : 'btn primario', texto: aprovado ? 'Retirar aprovação' : 'Aprovar este texto' });
      botao.addEventListener('click', () => {
        const novo = !estado.versiculoAprovado(id);
        estado.definirAprovacao(id, novo);
        estadoEl.className = `estado ${novo ? 'aprovado' : 'pendente'}`;
        estadoEl.textContent = novo ? 'Aprovado' : 'Aguardando aprovação';
        botao.className = novo ? 'btn' : 'btn primario';
        botao.textContent = novo ? 'Retirar aprovação' : 'Aprovar este texto';
      });
      caixa.append(el('div', { class: 'campo' }, [botao]));
    }
    alvo.append(caixa);
  }
  alvo.append(el('p', { class: 'nota', texto: trad.credito }));
}
