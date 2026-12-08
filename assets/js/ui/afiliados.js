// Links de afiliado e banners de anunciantes: ÚNICO lugar para trocar links, textos e HTML.
// Enquanto a lista de uma calculadora estiver vazia, nenhum bloco aparece (não há link quebrado nem espaço vazio).
//
// Exemplo (descomente e preencha depois de ser aprovado em um programa):
//   'decimo-terceiro': [{
//     titulo: 'Quer antecipar o 13º?',
//     texto: 'Compare opções de crédito com desconto em folha.',
//     botao: 'Ver opções',
//     url: 'https://seu-link-de-afiliado.exemplo/...',
//   }],
//
// Chaves aceitas: decimo-terceiro, ferias, rescisao, juros-compostos, financiamento, aposentadoria, me, importacao.
// Opcional: `html` renderiza código HTML bruto do anunciante (ex.: banner com imagem), mantendo o rótulo de publicidade.

export const AFILIADOS = {
  // Publicidade/afiliados desativados: não exibe banners nem links de anunciante nas páginas.
  'decimo-terceiro': [],
  'ferias': [],
  'rescisao': [],
  'juros-compostos': [],
  'financiamento': [],
  'aposentadoria': [],
  'me': [],
  'importacao': [],
};

import { el } from './render.js';

export function blocoAfiliado(calc) {
  const ofertas = (AFILIADOS[calc] || []).filter((o) => o && (o.url || o.html));
  if (!ofertas.length) return null;
  const o = ofertas[0];

  const filhos = [
    el('p', { class: 'rotulo' }, 'Publicidade. Podemos receber comissão se você contratar.'),
  ];

  if (o.html) {
    const div = document.createElement('div');
    div.innerHTML = o.html;
    filhos.push(div);
  }

  if (o.url) {
    if (o.titulo) filhos.push(el('h3', {}, o.titulo));
    if (o.texto) filhos.push(el('p', {}, o.texto));
    filhos.push(el('a', { class: 'btn', href: o.url, target: '_blank', rel: 'sponsored nofollow noopener' }, o.botao || 'Saiba mais'));
  }

  return el('aside', { class: 'afiliado', 'aria-label': 'Publicidade' }, ...filhos);
}
