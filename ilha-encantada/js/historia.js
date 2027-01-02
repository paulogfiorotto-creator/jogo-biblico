// Leitor de "História da Bíblia": quadros ilustrados e narrados.
// Separa visualmente a explicação para a criança do texto bíblico citado.
// O acesso nunca depende de estrelas ou de missões concluídas.
import { el, icone, esperar, porExtenso } from './util.js';
import * as audio from './audio.js';
import { versiculoAprovado, adicionarAoCaderno, salvar } from './estado.js';
import { cenaSVG } from './arte/cenas-biblicas.js';
import './arte/cenas-biblicas-2.js';
import './arte/cenas-biblicas-3.js';
import './arte/cenas-biblicas-4.js';
import { retratoSVG, rostoSVG } from './arte/retratos.js';
import { painel } from './atividades/motor.js';
import { opcaoNumero, comSom, falaDe, tremer, brilhar } from './atividades/comum.js';
import { arte, prepararArte } from './atividades/figuras.js';
import { escolherPerguntas, anotarPergunta } from './perguntas.js';

/** Desenho de uma resposta: personagem, expressão do rosto, cena (ou pedaço dela) ou figura das atividades. */
export function desenhoDaResposta(o) {
  if (o.retrato) return retratoSVG(o.retrato);
  if (o.rosto) return rostoSVG(o.rosto);
  if (o.cena) return cenaSVG(o.cena, o.recorte || null);
  return arte({ t: 'fig', k: o.fig });
}

// ---------- Primeiro a fala, depois o botão ----------
// Pedido da família: a criança só avança quando a fala termina. Até lá, o botão de seguir mostra ondinhas de
// som; tocar nele antes da hora só o faz tremer, sem cortar a voz.
const ondas = () => el('span', { class: 'ondas-fala', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]);
function segurar(botoes, sim) { for (const b of botoes) { b.classList.toggle('ouvindo', sim); b.setAttribute('aria-disabled', String(sim)); } }
const telaVisivel = () => (document.hidden ? new Promise(pronto => {
  const ver = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', ver); pronto(); } };
  document.addEventListener('visibilitychange', ver);
}) : Promise.resolve()).then(() => esperar(500));

export class LeitorHistoria {
  constructor({ camada, perfil, acervo, reduzir, falas = {} }) {
    this.camada = camada; this.perfil = perfil; this.acervo = acervo; this.reduzir = reduzir; this.falas = falas;
  }

  abrir(historia) {
    audio.prepararPacote(historia.id, { ja: true });
    // Detalhes extras aparecem conforme o nível de leitura (4 anos: só o essencial)
    const nivelLeitura = this.perfil.ajustes.dificuldade.leitura || 1;
    this.completa = historia;               // as perguntas apontam para a posição na lista completa de quadros
    this.jaOuviu = ((this.perfil.progresso.historias[historia.id] || {}).vezes || 0) > 0;
    prepararArte();                         // figuras das respostas: chegam enquanto a criança ouve
    historia = { ...historia, quadros: historia.quadros.filter(q => (q.minNivel || 1) <= nivelLeitura) };
    this.h = historia;
    this.pagina = 0;
    this.repetir = null;
    this.fechado = false;
    this.ouvidos = new Set();               // quadros já ouvidos até o fim desta vez: neles a criança anda à vontade
    this.vezDaFala = 0;
    return new Promise(resolve => {
      this.resolver = resolve;
      this.camada.replaceChildren();
      this.camada.hidden = false;
      const p = painel({
        selo: 'biblia', titulo: historia.titulo, subtitulo: `${historia.referencia}`,
        aoFechar: () => this.fechar('fechado'), aoOuvir: () => this.narrar(), classe: 'historia',
      });
      this.ilustracao = el('div', { class: 'historia-ilustracao' });
      this.texto = el('div', { class: 'historia-texto' });
      this.pontos = el('div', { class: 'pontos-pagina', 'aria-hidden': 'true' }, historia.quadros.map(() => el('i')));
      this.btnAntes = el('button', { class: 'btn-grande secundario', 'aria-label': 'Quadro anterior', onclick: () => this.ir(this.pagina - 1) }, [icone('i-seta-esq')]);
      this.btnDepois = this.botaoSeguir({ class: 'btn-grande biblia', 'aria-label': 'Próximo quadro' }, [icone('i-seta-dir')], () => this.ir(this.pagina + 1));
      this.corpo = el('div', { class: 'historia-corpo' }, [this.ilustracao, this.texto]);
      this.moldura = el('div', { class: 'painel-corpo' }, [this.corpo]);
      this.nav = el('div', { class: 'historia-nav' }, [this.btnAntes, this.pontos, this.btnDepois]);
      p.append(this.moldura, this.nav);
      this.painelEl = p;
      this.camada.append(p);
      this.aoMudarTela = () => (this.respostas && this.respostas.isConnected ? this.ajustarRespostas() : this.caberTexto());
      window.addEventListener('resize', this.aoMudarTela);
      this.ir(0, true);
    });
  }

  fechar(motivo) {
    if (this.fechado) return;
    this.fechado = true;
    audio.parar();
    window.removeEventListener('resize', this.aoMudarTela);
    if (this.painelEl && this.painelEl.desligar) this.painelEl.desligar();
    if (this.encerrarPergunta) this.encerrarPergunta();
    this.camada.replaceChildren();
    this.camada.hidden = true;
    this.resolver(motivo);
  }

  textoBiblico(id) {
    const v = this.acervo.versiculos[id];
    if (!v || !v.texto || !versiculoAprovado(id)) return null;
    return v;
  }

  /** Alguns textos terminam anunciando o versículo; sem a aprovação da família, entra a frase completa. */
  explicacaoDe(q, versiculo) { return !versiculo && q.explicacaoSemVersiculo || q.explicacao; }

  ir(i, primeira = false) {
    const h = this.h;
    if (i < 0) return;
    if (i >= h.quadros.length) { this.perguntas(); return; }
    this.pagina = i;
    const q = h.quadros[i];
    audio.parar();
    if (!primeira) audio.efeito('pagina');
    this.ilustracao.replaceChildren(cenaSVG(q.ilustracao));
    const v = q.versiculo ? this.textoBiblico(q.versiculo) : null;
    const filhos = [el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: 'A história' }), this.explicacaoDe(q, v)])];
    if (v) {
      filhos.push(el('blockquote', { class: 'texto-biblico' }, [
        el('span', { class: 'rotulo', texto: 'Texto bíblico' }),
        `“${v.texto}”`,
        el('cite', { texto: `${v.referencia} — ${this.acervo.traducoes[v.traducao].nome} (${v.traducao})` }),
      ]));
    }
    if (q.explicacaoDepois && v) filhos.push(el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: 'Para entender' }), q.explicacaoDepois]));
    if (i === h.quadros.length - 1 || v) filhos.push(el('p', { class: 'credito-biblia', texto: `Baseado em ${h.referencia}. ${v ? this.acervo.traducoes[v.traducao].credito : ''}` }));
    this.texto.replaceChildren(...filhos);
    this.caberTexto();
    [...this.pontos.children].forEach((p, k) => p.classList.toggle('atual', k === i));
    this.btnAntes.disabled = i === 0;
    this.narrar(primeira);
  }

  /** Texto comprido em tela pequena: a letra diminui um pouco, até caber sem precisar rolar. */
  caberTexto() {
    const t = this.texto;
    for (let letra = 1; ; letra -= 0.05) {
      t.style.setProperty('--letra', letra.toFixed(2));
      if (letra <= 0.7 || t.scrollHeight <= t.clientHeight + 1) return;
    }
  }

  /** Botão de seguir: enquanto a fala não termina, ele espera (ver segurar). */
  botaoSeguir(atributos, conteudo, aoTocar) {
    const b = el('button', { ...atributos, onclick: () => { if (!b.classList.contains('ouvindo')) aoTocar(); else if (!this.reduzir) tremer(b); } }, [...conteudo, ondas()]);
    return b;
  }

  /**
   * Fala a lista e só então abre os botões de seguir. Resolve com true se a fala chegou ao fim.
   * Se algo de fora corta a voz (a tela do aparelho apagou, chegou uma ligação), a fala recomeça sozinha quando
   * a tela volta; depois de três cortes, os botões abrem assim mesmo: a criança nunca fica presa.
   */
  async falarEAbrir(falas, botoes) {
    const vez = ++this.vezDaFala, vale = () => !this.fechado && vez === this.vezDaFala;
    segurar(botoes, true);
    for (let n = 0; n < 3 && await audio.falarEmSequencia(falas) === 'interrompido'; n++) {
      if (!vale()) return false;      // mudou de quadro, fechou ou pediu para ouvir de novo
      await telaVisivel();
      if (!vale()) return false;
    }
    if (!vale()) return false;
    segurar(botoes, false);
    return true;
  }

  /** Narra o quadro aberto. O botão de ouvir recomeça daqui, quantas vezes a criança quiser. */
  async narrar(comAbertura = false) {
    if (this.repetir) { this.repetir(); return; }   // perguntas e "Vamos praticar": repete o que está na tela
    const pagina = this.pagina, q = this.h.quadros[pagina];
    const v = q.versiculo ? this.textoBiblico(q.versiculo) : null;
    const falas = [];
    // Quem já ouviu esta história fica sabendo que as perguntas mudaram
    if (comAbertura) falas.push(this.h.abertura, this.jaOuviu ? this.falas['historia.deNovo'] : null);
    falas.push(this.explicacaoDe(q, v));
    if (v) falas.push(q.falaVersiculo);
    if (v && q.explicacaoDepois) falas.push(q.explicacaoDepois);
    segurar([this.btnDepois], false);
    if (!await this.falarEAbrir(falas, this.ouvidos.has(pagina) ? [] : [this.btnDepois])) return;
    this.ouvidos.add(pagina);
    // destaca o botão de seguir quando a narração termina
    if (!this.reduzir) this.btnDepois.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 900, iterations: 2 });
  }

  // ---------- Perguntas ----------
  // Mudam a cada vez (js/perguntas.js). Não valem ponto: quem erra vê a cena da história, ouve uma pista e tenta de novo.
  async perguntas() {
    this.vezDaFala++;
    audio.parar();
    this.btnAntes.hidden = true; this.btnDepois.hidden = true;     // antes da espera: dois toques seguidos não começam as perguntas em dobro
    await Promise.race([prepararArte(), esperar(8000)]);      // internet ruim: as perguntas vêm mesmo assim, e as figuras entram quando chegarem
    if (this.fechado) return;
    const pr = this.perfil.progresso, id = this.h.id;
    const feitas = pr.perguntasFeitas[id] = pr.perguntasFeitas[id] || [];
    const lista = escolherPerguntas(this.completa, this.perfil.ajustes.dificuldade, feitas, { falas: this.falas });
    this.nav.classList.add('so-pontos');
    this.pontos.replaceChildren(...lista.map(() => el('i')));
    for (const [i, q] of lista.entries()) {
      [...this.pontos.children].forEach((p, k) => p.classList.toggle('atual', k === i));
      anotarPergunta(feitas, q.id);
      salvar();
      await this.perguntar(q);
      if (this.fechado) break;
    }
    if (this.fechado) return;
    const reg = pr.historias[id] || { vezes: 0 };
    reg.vezes += 1; reg.ultima = new Date().toISOString();
    pr.historias[id] = reg;
    const nova = this.h.figurinha ? adicionarAoCaderno(this.perfil, this.h.figurinha) : false;
    salvar(true);
    this.praticar(nova);
  }

  /** Mostra uma pergunta e espera a resposta certa. */
  perguntar(q) {
    const contar = q.tipo === 'contar', comCena = contar && !q.semCena;
    const cena = q.quadro === null ? null : this.completa.quadros[q.quadro].ilustracao;
    // Contar: a cena fica ao lado. Nas outras, ela daria a resposta: só aparece como pista.
    this.corpo.classList.toggle('so-respostas', !comCena);
    if (comCena) this.ilustracao.replaceChildren(cenaSVG(cena));
    const nomeDe = o => (contar ? porExtenso(o.n) : o.nome);
    const respostas = this.respostas = el('div', { class: `respostas n${q.opcoes.length}${contar ? ' numeros' : ''}${q.tipo === 'ordem' ? ' cenas' : ''}`, 'data-pergunta': q.id });
    this.texto.replaceChildren(el('p', { class: 'explicacao pergunta' }, [el('span', { class: 'rotulo', texto: 'Vamos lembrar?' }), q.pergunta]), respostas);
    const ouvir = (o, peca) => audio.falarEmSequencia([falaDe(nomeDe(o), peca)]);
    return new Promise(resolve => {
      this.encerrarPergunta = () => { this.encerrarPergunta = null; this.fecharPista(); resolve(); };
      let acertou = false, erros = 0;
      const botoes = [], pecas = [];
      respostas.classList.add('ouvindo');        // as respostas esperam a pergunta ser lida até o fim
      const responder = async (o, b) => {
        if (acertou || b.classList.contains('tentou')) return;
        if (respostas.classList.contains('ouvindo')) { if (!this.reduzir) tremer(b); return; }
        if (o.certa) {
          acertou = true;
          respostas.classList.add('resolvido');
          b.classList.remove('destaque'); b.classList.add('certa');
          audio.efeito('acerto');
          if (!this.reduzir) brilhar(b);
          await audio.falar(q.acerto);
          await esperar(500);
          if (this.encerrarPergunta) this.encerrarPergunta();
          return;
        }
        erros++;
        b.classList.add('tentou');
        audio.efeito('tentar');
        if (!this.reduzir) tremer(b);
        if (cena && !comCena && !q.semCena) await this.mostrarPista(cena, q.pista);
        else await audio.falar(q.pista);
        // Segundo erro (ou só duas respostas): a certa fica acesa, e a criança toca nela para seguir
        if (!acertou && !this.fechado && (erros >= 2 || q.opcoes.length === 2)) botoes[q.opcoes.findIndex(x => x.certa)].classList.add('destaque');
      };
      for (const o of q.opcoes) {
        const b = contar ? opcaoNumero(o.n, () => responder(o, b))
          : el('button', { class: 'cartao resposta', 'aria-label': o.nome, onclick: () => responder(o, b) }, [el('span', { class: 'resposta-desenho' }, [desenhoDaResposta(o)]), el('span', { class: 'resposta-nome', texto: o.nome })]);
        botoes.push(b);
        pecas.push(comSom(b, nomeDe(o), peca => ouvir(o, peca)));
      }
      respostas.append(...pecas);
      this.ajustarRespostas();
      audio.preCarregar([q.pergunta, ...q.opcoes.map(nomeDe), q.acerto, q.pista]);
      const lerRespostas = this.perfil.ajustes.lerOpcoes !== false;   // quem ainda não lê ouve todas antes de escolher
      const pergunta = { texto: q.pergunta, durante: () => () => respostas.classList.remove('ouvindo') };
      this.repetir = () => { this.fecharPista(); return audio.falarEmSequencia([pergunta, ...(lerRespostas ? q.opcoes.map((o, i) => falaDe(nomeDe(o), pecas[i])) : [])]); };
      this.repetir();
    });
  }

  /** Pista: a cena da história aparece grande, com a voz. Some sozinha, ou com um toque. */
  async mostrarPista(cena, fala) {
    this.fecharPista();
    const pista = el('div', { class: 'pista-cena', onclick: () => this.fecharPista() }, [
      el('div', { class: 'pista-desenho' }, [cenaSVG(cena)]),
      el('div', { class: 'pista-lado' }, [el('p', { class: 'explicacao', texto: fala }), el('button', { class: 'btn-grande biblia' }, [icone('i-seta-esq'), 'Voltar às respostas'])]),
    ]);
    const fechada = new Promise(pronto => { this.fecharPista = () => { pista.remove(); this.fecharPista = () => {}; pronto(); }; });
    this.moldura.append(pista);
    await Promise.race([fechada, audio.falar(fala).then(() => esperar(3000))]);
    if (pista.isConnected) this.fecharPista();
  }
  fecharPista() { /* nenhuma pista aberta */ }

  /** Escolhe a arrumação em que as respostas ficam maiores, sem cortar e sem precisar rolar. */
  ajustarRespostas() {
    const r = this.respostas;
    if (!r || !r.isConnected) return;
    const numeros = r.classList.contains('numeros'), emPe = window.innerHeight > window.innerWidth;
    const nomes = [...r.querySelectorAll('.resposta-nome')];
    const nomesInteiros = () => nomes.every(n => n.scrollWidth <= n.clientWidth + 1);
    const cabe = (lado, aoLado) => {
      r.style.setProperty('--lado', `${lado}px`);
      return this.texto.scrollHeight <= this.texto.clientHeight + 1 && r.scrollWidth <= r.clientWidth + 1 && (!aoLado || nomesInteiros());
    };
    const arrumar = jeito => { r.classList.remove('coluna', 'deitadas', 'compactas'); if (jeito) r.classList.add(...jeito.split(' ')); };
    const maiorLado = (jeito, minimo) => {
      arrumar(jeito);
      const aoLado = jeito.includes('deitadas');   // desenho maior = menos espaço para o nome; embaixo é o contrário
      let sim = minimo, nao = numeros ? 210 : 300;
      if (!cabe(sim, aoLado)) return 0;
      if (cabe(nao, aoLado)) return nao;
      while (nao - sim > 3) { const meio = (sim + nao) >> 1; if (cabe(meio, aoLado)) sim = meio; else nao = meio; }
      return cabe(sim, aoLado) && nomesInteiros() ? sim : 0;
    };
    // lado a lado; uma embaixo da outra; ou, com a tela em pé, o nome ao lado do desenho
    const jeitos = numeros ? ['', 'coluna'] : emPe ? ['coluna', 'coluna deitadas'] : [''];
    let melhor = null, lado = 0;
    const testar = (jeito, minimo) => { const l = maiorLado(jeito, minimo); if (l > lado * 1.1) { melhor = jeito; lado = l; } };
    for (const j of jeitos) testar(j, 72);
    if (lado < 84) for (const j of jeitos) testar(`${j} compactas`.trim(), 54);   // telas bem pequenas
    arrumar(melhor === null ? jeitos[jeitos.length - 1] : melhor);
    r.style.setProperty('--lado', `${lado || 72}px`);
  }

  /** Fim da história: ideia para praticar e conversa em família. Os botões ficam na barra de baixo, sempre à vista. */
  praticar(novaFigurinha) {
    const pr = this.h.praticar;
    this.corpo.classList.remove('so-respostas');
    this.nav.classList.remove('so-pontos');
    this.nav.classList.add('final');
    this.corpo.classList.add('final');
    this.ilustracao.replaceChildren(cenaSVG(this.h.ilustracaoFinal || 'jo6-gracas'));
    const selo = el('div', {}, [el('span', { class: 'selo selo-praticar' }, [icone('i-coracao'), 'Vamos praticar'])]);
    const texto = (rotulo, fala) => el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: rotulo }), fala]);
    const sair = () => this.fechar('concluida');
    // Aqui também: primeiro ouvir, depois seguir. Ouvir de novo não fecha o que já abriu
    const narrarFinal = (falas, botoes) => {
      let ouviu = false;
      this.repetir = async () => { if (await this.falarEAbrir(falas, ouviu ? [] : botoes)) ouviu = true; };
      this.repetir();
    };
    const agradecer = () => {
      this.texto.replaceChildren(selo, texto('Momento de gratidão', pr.gratidao));
      this.caberTexto();
      const terminei = this.botaoSeguir({ class: 'btn-grande' }, [icone('i-certo'), 'Terminei'], sair);
      this.nav.replaceChildren(terminei);
      narrarFinal([pr.gratidao], [terminei]);
    };
    this.texto.replaceChildren(selo, texto('Para pensar', pr.explicacao), texto('Conversa em família', pr.conversa));
    if (novaFigurinha) this.texto.append(el('p', { class: 'explicacao', texto: 'Uma figurinha nova entrou no seu caderno de descobertas.' }));
    const botoes = [
      this.botaoSeguir({ class: 'btn-grande sol' }, [icone('i-coracao'), 'Momento de gratidão'], agradecer),
      this.botaoSeguir({ class: 'btn-grande biblia' }, [icone('i-ilha'), 'Voltar à ilha'], sair),
    ];
    this.nav.replaceChildren(...botoes);
    this.caberTexto();
    narrarFinal([pr.explicacao, pr.conversa, novaFigurinha ? 'Você ganhou uma figurinha nova no seu caderno de descobertas!' : null], botoes);
  }
}
