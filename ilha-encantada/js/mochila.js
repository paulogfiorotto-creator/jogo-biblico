// Mochila da criança: caderno de descobertas, histórias da Bíblia, mapa com atalhos
// e opção de recomeçar uma missão. Tudo por ícones grandes e narração.
import { el, icone } from './util.js';
import * as audio from './audio.js';
import * as estado from './estado.js';
import { painel } from './atividades/motor.js';
import { figurinhaSVG, FIGURINHAS } from './arte/ilustracoes.js';
import { pintarMiniMapa } from './arte/pintura.js';
import { cenaSVG } from './arte/cenas-biblicas.js';
import { desenharSprite } from './arte/objetos.js';

const $ = id => document.getElementById(id);

export function abrirMochila(app) {
  return new Promise(resolve => {
    const camada = $('camada-sobreposta');
    camada.hidden = false;
    const fechar = () => { audio.parar(); camada.replaceChildren(); resolve(); };
    const falas = app.falasSistema;

    const inicio = () => {
      const p = painel({ titulo: 'Mochila', aoFechar: fechar, aoOuvir: () => audio.falar(falas.mochila), classe: 'mochila' });
      const cartao = (classe, ic, texto, acao) => el('button', { class: `cartao-mochila ${classe}`, onclick: () => { audio.efeito('toque'); acao(); } }, [el('span', { class: 'cm-icone' }, [icone(ic)]), el('span', { class: 'cm-texto', texto })]);
      p.append(el('div', { class: 'painel-corpo painel-rolavel' }, [el('div', { class: 'mochila-grade' }, [
        cartao('caderno', 'i-caderno', 'Caderno de descobertas', caderno),
        cartao('biblia', 'i-livro', 'Histórias da Bíblia', historias),
        cartao('mapa', 'i-mapa', 'Mapa da ilha', mapa),
        cartao('desenhos', 'i-pincel', 'Meus desenhos', galeria),
        cartao('pequeno', 'i-recomecar', 'Recomeçar uma missão', recomecar),
        cartao('pequeno voltar', 'i-ilha', 'Voltar à ilha', fechar),
        cartao('pequeno', 'i-trocar', 'Trocar de explorador', () => { fechar(); app.salvarPosicao(true); audio.pararMusica(); app.irParaInicio(); }),
      ])]));
      camada.replaceChildren(p);
      audio.falar(falas.mochila);
    };

    const voltar = (titulo, classe = '') => painel({ titulo, aoFechar: inicio, aoOuvir: () => audio.repetirUltima(), classe: `mochila ${classe}` });

    const caderno = () => {
      const p = voltar('Caderno de descobertas');
      const tem = app.perfil.progresso.caderno;
      const grade = el('div', { class: 'figurinhas' }, Object.entries(FIGURINHAS).map(([id, nome]) => tem.includes(id)
        ? el('div', { class: 'figurinha' }, [figurinhaSVG(id), el('div', { texto: nome })])
        : el('div', { class: 'figurinha vazia', 'aria-label': 'figurinha ainda não descoberta' }, [el('div', { estilo: { height: '90px' } }), '?'])));
      // Estrelas das estações: um grupo de 10 atividades completo = uma estrela
      const est = app.conteudo.estacoes || {};
      const estrelas = el('div', { class: 'estacoes-progresso' }, Object.values(est).map(e => {
        const nivel = (app.perfil.ajustes.dificuldade || {})[e.materia] || 1;
        const pr = (app.perfil.progresso.estacoes || {})[`${e.materia}:${nivel}`];
        const feitos = pr ? pr.gruposFeitos.length : 0;
        return el('div', { class: 'estacao-linha' }, [el('span', { class: 'estacao-nome', texto: e.nome }),
          el('span', { class: 'estrelas-grupo', 'aria-label': `${feitos} de ${estado.GRUPOS_POR_NIVEL} grupos` }, Array.from({ length: estado.GRUPOS_POR_NIVEL }, (_, k) => el('span', { class: k < feitos ? 'cheia' : '', texto: '★' })))]);
      }));
      p.append(el('div', { class: 'painel-corpo painel-rolavel' }, [grade, el('h3', { class: 'titulo-secao', texto: 'Estações das ilhas' }), estrelas]));
      camada.replaceChildren(p);
      audio.falar(falas.caderno);
    };

    const galeria = () => {
      const p = voltar('Meus desenhos');
      const lista = app.perfil.progresso.galeria || [];
      const grade = lista.length
        ? el('div', { class: 'galeria' }, lista.map(d => el('figure', {}, [el('img', { src: d.imagem, alt: d.tema }), el('figcaption', { texto: d.tema })])))
        : el('p', { class: 'explicacao', texto: 'Ainda não há desenhos. Visite a Ilha das Artes!' });
      p.append(el('div', { class: 'painel-corpo painel-rolavel' }, [grade]));
      camada.replaceChildren(p);
      audio.falar(lista.length ? falas.galeria : falas.galeriaVazia);
    };

    // Histórias da Bíblia: sempre disponíveis, sem exigir estrelas ou missões
    const historias = () => {
      const p = voltar('Histórias da Bíblia', 'historias');
      const lista = Object.values(app.conteudo.historias).map(h => el('button', {
        class: 'cartao-historia', onclick: async () => { audio.parar(); camada.replaceChildren(); await app.abrirHistoria(h.id); resolve(); },
      }, [el('span', { class: 'ch-cena' }, [cenaSVG(h.quadros[0].ilustracao)]), el('span', { class: 'ch-titulo', texto: h.titulo }), el('small', { texto: h.referencia })]));
      p.append(el('div', { class: 'painel-corpo painel-rolavel' }, [el('div', { class: 'historias-grade' }, lista)]));
      camada.replaceChildren(p);
      audio.falar(falas.historias);
    };

    // Mapa com atalhos para lugares já descobertos
    const mapa = () => {
      const p = voltar('Mapa da ilha');
      const m = app.cena.mapa;
      const caixa = el('div', { class: 'mapa-mini' });
      const tela = el('canvas');
      // Cabe inteiro na tela, sem rolar
      const escala = Math.min((window.innerWidth - 60) / m.largura, (window.innerHeight - 110) / m.altura, 900 / m.largura);
      const largura = m.largura * escala;
      caixa.style.width = `${largura}px`; caixa.style.margin = '6px auto 16px';
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      tela.width = largura * dpr; tela.height = m.altura * escala * dpr;
      const c = tela.getContext('2d');
      c.scale(dpr, dpr);
      pintarMiniMapa(c, app.cena.terreno, escala);
      // Árvores, casas e barracas em miniatura, para a criança reconhecer os lugares
      for (const o of [...app.cena.objetos, ...app.cena.arvoresAssadas].sort((a, b) => a.y - b.y)) desenharSprite(c, o.tipo, o.variante, o.x * escala, o.y * escala, { escala: escala * (o.escala || 1) });
      const j = app.cena.jogador;
      c.fillStyle = '#ef8a6f'; c.strokeStyle = '#fff'; c.lineWidth = 3;
      c.beginPath(); c.arc(j.x * escala, j.y * escala, 9, 0, Math.PI * 2); c.fill(); c.stroke();
      caixa.append(tela);
      const vistas = app.perfil.progresso.regioesVistas;
      const lugares = m.id === 'trecho-pomar' ? [
        { regiao: 'cais', nome: 'Cais', x: 1181, y: 1600 },
        { regiao: 'pomar', nome: 'Pomar', x: 800, y: 820 },
        { regiao: 'lago', nome: 'Lago', x: 1500, y: 1010 },
        { regiao: 'praia', nome: 'Praia', x: 2050, y: 980 },
      ] : m.modo === 'mar' ? [] : [
        { nome: 'Cais', x: m.inicio.x, y: m.inicio.y },
        ...m.pontos.filter(pt => pt.estacao).map(pt => ({ nome: app.conteudo.estacoes[pt.estacao].nome, x: pt.x, y: pt.y + 60 })),
      ];
      for (const l of lugares) {
        if (l.regiao && !vistas.includes(l.regiao)) continue;
        const b = el('button', { class: 'marco', estilo: { left: `${(l.x / m.largura) * 100}%`, top: `${(l.y / m.altura) * 100}%` }, onclick: () => { app.irPara(l.x, l.y); fechar(); } }, [icone('i-ilha'), l.nome]);
        b.querySelector('svg').style.width = '22px';
        caixa.append(b);
      }
      // Ilhas já visitadas: atalho para navegar direto (o barco continua sendo o caminho normal)
      const visitadas = app.perfil.progresso.ilhasVisitadas || ['pomar'];
      const ilhas = el('div', { class: 'ilhas-atalho' }, (app.ILHAS || []).filter(i => visitadas.includes(i.id) && i.id !== app.ilhaAtual).map(i =>
        el('button', { class: 'btn-grande secundario', onclick: () => { fechar(); app.trocarIlha(i.id); } }, [icone('i-ilha'), i.nome])));
      p.append(el('div', { class: 'painel-corpo painel-rolavel' }, [caixa, ilhas.childElementCount ? el('h3', { class: 'titulo-secao', texto: 'Navegar até outra ilha' }) : null, ilhas]));
      camada.replaceChildren(p);
      audio.falar(falas.mapa);
    };

    const recomecar = () => {
      const p = voltar('Recomeçar uma missão');
      const lista = app.conteudo.pacote.missoes.map(mi => el('button', {
        class: 'cartao-mochila pequeno', onclick: ev => {
          estado.reiniciarMissao(app.perfil, mi.id);
          ev.currentTarget.classList.add('bloqueado');
          ev.currentTarget.querySelector('.cm-texto').textContent = 'Pronto! Vá até a missão para começar de novo.';
          audio.efeito('encaixe');
        },
      }, [el('span', { class: 'cm-icone' }, [icone('i-recomecar')]), el('span', { class: 'cm-texto' }, [mi.titulo, el('small', { texto: 'Toque para começar do início' })])]));
      p.append(el('div', { class: 'painel-corpo painel-rolavel' }, [el('div', { class: 'mochila-grade' }, lista)]));
      camada.replaceChildren(p);
    };

    inicio();
  });
}
