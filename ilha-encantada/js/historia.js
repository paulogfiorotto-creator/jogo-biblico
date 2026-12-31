// Leitor de "História da Bíblia": quadros ilustrados e narrados.
// Separa visualmente a explicação para a criança do texto bíblico citado.
// O acesso nunca depende de estrelas ou de missões concluídas.
import { el, icone, esperar } from './util.js';
import * as audio from './audio.js';
import { versiculoAprovado, adicionarAoCaderno, salvar } from './estado.js';
import { cenaSVG } from './arte/cenas-biblicas.js';
import { painel } from './atividades/motor.js';
import { opcaoNumero } from './atividades/comum.js';

export class LeitorHistoria {
  constructor({ camada, perfil, acervo, reduzir }) {
    this.camada = camada; this.perfil = perfil; this.acervo = acervo; this.reduzir = reduzir;
  }

  abrir(historia) {
    audio.prepararPacote(historia.id);
    // Detalhes extras aparecem conforme o nível de leitura (4 anos: só o essencial)
    const nivelLeitura = this.perfil.ajustes.dificuldade.leitura || 1;
    this.quadrosTodos = historia.quadros;   // as perguntas apontam para o índice da lista completa
    historia = { ...historia, quadros: historia.quadros.filter(q => (q.minNivel || 1) <= nivelLeitura) };
    this.h = historia;
    this.pagina = 0;
    this.repetir = null;
    this.fechado = false;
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
      this.btnDepois = el('button', { class: 'btn-grande biblia', 'aria-label': 'Próximo quadro', onclick: () => this.ir(this.pagina + 1) }, [icone('i-seta-dir')]);
      const corpo = el('div', { class: 'painel-corpo' }, [el('div', { class: 'historia-corpo' }, [this.ilustracao, this.texto])]);
      const nav = el('div', { class: 'historia-nav' }, [this.btnAntes, this.pontos, this.btnDepois]);
      p.append(corpo, nav);
      this.painelEl = p;
      this.camada.append(p);
      this.ir(0, true);
    });
  }

  fechar(motivo) {
    if (this.fechado) return;
    this.fechado = true;
    audio.parar();
    if (this.painelEl && this.painelEl.desligar) this.painelEl.desligar();
    this.camada.replaceChildren();
    this.camada.hidden = true;
    this.resolver(motivo);
  }

  textoBiblico(id) {
    const v = this.acervo.versiculos[id];
    if (!v || !v.texto || !versiculoAprovado(id)) return null;
    return v;
  }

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
    const filhos = [el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: 'A história' }), q.explicacao])];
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
    [...this.pontos.children].forEach((p, k) => p.classList.toggle('atual', k === i));
    this.btnAntes.disabled = i === 0;
    this.narrar(primeira);
  }

  /** Narra o quadro aberto. O botão de ouvir recomeça daqui, quantas vezes a criança quiser. */
  async narrar(comAbertura = false) {
    if (this.repetir) { this.repetir(); return; }   // perguntas e "Vamos praticar": repete o que está na tela
    const q = this.h.quadros[this.pagina];
    const v = q.versiculo ? this.textoBiblico(q.versiculo) : null;
    const falas = [];
    if (comAbertura) falas.push(this.h.abertura);
    falas.push(q.explicacao);
    if (v) falas.push(q.falaVersiculo);
    if (v && q.explicacaoDepois) falas.push(q.explicacaoDepois);
    if (await audio.falarEmSequencia(falas) === 'interrompido' || this.fechado) return;
    // destaca o botão de seguir quando a narração termina
    if (!this.fechado && !this.reduzir) this.btnDepois.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 900, iterations: 2 });
  }

  // Perguntas de observação (sem pontuação; a ajuda mostra o desenho para contar)
  async perguntas() {
    audio.parar();
    const h = this.h;
    const nivel = this.perfil.ajustes.dificuldade.matematica || 1;
    const lista = h.perguntas[String(nivel)] || [];
    this.pontos.replaceChildren();
    this.btnAntes.hidden = true; this.btnDepois.hidden = true;
    for (const q of lista) {
      if (this.fechado) return;
      this.ilustracao.replaceChildren(cenaSVG((this.quadrosTodos[q.quadro] || h.quadros[0]).ilustracao));
      const opcoes = el('div', { class: 'opcoes' });
      this.texto.replaceChildren(el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: 'Vamos lembrar?' }), q.pergunta]), opcoes);
      await new Promise(resolve => {
        let feito = false, erros = 0;
        const botoes = q.opcoes.map(valor => opcaoNumero(valor, async (escolhido, b) => {
          if (feito || b.classList.contains('tentou')) return;
          if (escolhido === q.resposta) {
            feito = true; b.classList.add('certa'); audio.efeito('acerto');
            await audio.falar(q.acerto); await esperar(500); resolve();
          } else {
            erros++; b.classList.add('tentou'); audio.efeito('tentar');
            await audio.falar(q.pista);
            if (erros >= 2) botoes.find(x => Number(x.getAttribute('aria-label')) === q.resposta).classList.add('destaque');
          }
        }));
        opcoes.append(...botoes);
        this.repetir = () => audio.falar(q.pergunta);
        this.repetir();
      });
    }
    if (this.fechado) return;
    const reg = this.perfil.progresso.historias[h.id] || { vezes: 0 };
    reg.vezes += 1; reg.ultima = new Date().toISOString();
    this.perfil.progresso.historias[h.id] = reg;
    const nova = h.figurinha ? adicionarAoCaderno(this.perfil, h.figurinha) : false;
    salvar(true);
    this.praticar(nova);
  }

  praticar(novaFigurinha) {
    const pr = this.h.praticar;
    this.ilustracao.replaceChildren(cenaSVG(this.h.ilustracaoFinal || 'jo6-gracas'));
    const gratidao = el('div', { class: 'momento-gratidao', hidden: true }, [
      el('p', { class: 'explicacao', texto: pr.gratidao }),
      el('button', { class: 'btn-grande', onclick: () => this.fechar('concluida') }, [icone('i-certo'), 'Terminei']),
    ]);
    this.texto.replaceChildren(
      el('div', {}, [el('span', { class: 'selo selo-praticar' }, [icone('i-coracao'), 'Vamos praticar'])]),
      el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: 'Para pensar' }), pr.explicacao]),
      el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: 'Conversa em família' }), pr.conversa]),
      novaFigurinha ? el('p', { class: 'explicacao', texto: 'Uma figurinha nova entrou no seu caderno de descobertas.' }) : null,
      el('div', { class: 'rodape-atividade' }, [
        el('button', { class: 'btn-grande sol', onclick: () => { gratidao.hidden = false; this.repetir = () => audio.falar(pr.gratidao); this.repetir(); } }, [icone('i-coracao'), 'Momento de gratidão']),
        el('button', { class: 'btn-grande secundario', onclick: () => this.fechar('concluida') }, [icone('i-ilha'), 'Voltar à ilha']),
      ]),
      gratidao,
    );
    this.repetir = () => audio.falarEmSequencia([pr.explicacao, pr.conversa, novaFigurinha ? 'Você ganhou uma figurinha nova no seu caderno de descobertas!' : null]);
    this.repetir();
  }
}
