// Layout compartilhado: cabeçalho, rodapé, <head> com SEO e JSON-LD.

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function jsonld(obj) {
  // "<" escapado para impedir fechamento prematuro do <script>
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
}

export function pagina({ cfg, caminho, titulo, descricao, corpo, ld = [], menuAtual = '', calculadoras, tipoOG = 'website', noindex = false, dataPublicacao = '', dataModificacao = '' }) {
  const url = cfg.url.replace(/\/$/, '') + caminho;
  const siteCfg = {
    adsenseClient: cfg.adsenseClient || '',
    adsenseSlots: cfg.adsenseSlots || {},
    gaId: cfg.gaId || '',
  };
  // Meta tag de verificação do AdSense (o código vem do painel do Google).
  // Aceita o formato completo <meta name="adsense-..." content="..."> ou apenas o par nome/conteudo.
  let metaAdsense = '';
  if (cfg.adsenseVerification) {
    const bruto = String(cfg.adsenseVerification).trim();
    if (/^<meta/i.test(bruto)) metaAdsense = bruto;
    else {
      const m = bruto.match(/name=["']?([^"'\s]+)["']?.*?content=["']?([^"'\s]+)["']?/i);
      metaAdsense = m
        ? `<meta name="${esc(m[1])}" content="${esc(m[2])}">`
        : `<meta name="google-adsense-account" content="${esc(bruto)}">`;
    }
  }
  // Meta tag de verificação do Search Console (propriedade de prefixo de URL).
  // A propriedade de domínio (calcfinanceira.com.br) só pode ser verificada por
  // DNS; este caminho é o plano B quando o registro TXT não é possível.
  let metaSearchConsole = '';
  if (cfg.searchConsoleVerification) {
    const bruto = String(cfg.searchConsoleVerification).trim();
    const m = bruto.match(/name=["']?([^"'\s]+)["']?.*?content=["']?([^"'\s]+)["']?/i);
    metaSearchConsole = m
      ? `<meta name="${esc(m[1])}" content="${esc(m[2])}">`
      : `<meta name="google-site-verification" content="${esc(bruto)}">`;
  }
  // Snippet do AdSense no <head>.
  // O Google verifica o site lendo o HTML servido: a tag <script> precisa
  // estar no <head> como markup real, e nao dentro de uma string de JavaScript.
  // O snippet e assincrono, entao nao bloqueia a renderizacao. Os anuncios em
  // si so sao exibidos depois do consentimento de cookies (LGPD): quem decide
  // quando pedir o anuncio e o `assets/js/ui/anuncios.js`, que so insere os
  // elementos <ins class="adsbygoogle"> depois da escolha do visitante.
  function snippetAdsense(client) {
    if (!client) return '';
    const url = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    return `<script async src="${url}" crossorigin="anonymous"></script>`;
  }

  const gruposMenu = [
    { nome: 'Trabalhista', slugs: ['decimo-terceiro', 'ferias', 'rescisao'] },
    { nome: 'Finanças', slugs: ['juros-compostos', 'financiamento'] },
    { nome: 'Aposentadoria', slugs: ['aposentadoria', 'inss'] },
  ];
  const slugsAgrupados = new Set(gruposMenu.flatMap((grupo) => grupo.slugs));
  const linkMenu = (c) => `<a href="/${c.slug}/"${menuAtual === c.slug ? ' aria-current="page"' : ''}>${esc(c.nomeCurto)}</a>`;
  const menu = gruposMenu
    .map((grupo) => {
      const itens = grupo.slugs
        .map((slug) => calculadoras.find((c) => c.slug === slug))
        .filter(Boolean);
      const atual = itens.some((c) => c.slug === menuAtual);
      return `<details class="menu-grupo${atual ? ' menu-atual' : ''}"><summary>${esc(grupo.nome)}</summary><div class="menu-subitens">${itens.map(linkMenu).join('')}</div></details>`;
    })
    .join('') + calculadoras.filter((c) => !slugsAgrupados.has(c.slug)).map(linkMenu).join('');
  const nome = esc(cfg.nome);
  const [antes, ...resto] = cfg.nome.split(/(?<=Calc)/);
  const marca = resto.length ? `${esc(antes)}<span>${esc(resto.join(''))}</span>` : nome;

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${esc(url)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#0b7557">
<meta name="color-scheme" content="light">
<meta property="og:type" content="${tipoOG}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${nome}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(cfg.url.replace(/\/$/, '') + '/assets/img/og.png')}">
<meta property="og:image:alt" content="${esc(titulo)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${tipoOG === 'article' && dataPublicacao ? `<meta property="article:published_time" content="${esc(dataPublicacao)}">\n<meta property="article:modified_time" content="${esc(dataModificacao || dataPublicacao)}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(descricao)}">
<meta name="twitter:image" content="${esc(cfg.url.replace(/\/$/, '') + '/assets/img/og.png')}">
<meta name="twitter:image:alt" content="${esc(titulo)}">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<!-- AdSense desativado: não exibe nas páginas.
${metaAdsense}
-->
${metaSearchConsole}
<!-- AdSense desativado: não exibe nas páginas.
${snippetAdsense(cfg.adsenseClient)}
-->
<link rel="stylesheet" href="/assets/css/base.css">
${ld.map(jsonld).join('\n')}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="wrap topo-in">
    <a class="marca" href="/" aria-label="${nome}, página inicial">${marca}</a>
    <nav class="menu" aria-label="Navegação principal">${menu}<a href="/blog/"${menuAtual === 'blog' ? ' aria-current="page"' : ''}>Blog</a><a href="/glossario/"${menuAtual === 'glossario' ? ' aria-current="page"' : ''}>Glossário</a></nav>
  </div>
</header>
<main id="conteudo" class="wrap">
${corpo}
</main>
<footer class="rodape">
  <div class="wrap rodape-in">
    <nav aria-label="Institucional">
      <a href="/sobre/">Sobre</a>
      <a href="/contato/">Contato</a>
      <a href="/privacidade/">Privacidade</a>
      <a href="/termos/">Termos de uso</a>
      <a href="/aviso-legal/">Aviso legal</a>
      <button type="button" class="link" data-abrir-cookies hidden>Preferências de cookies</button>
    </nav>
    <!-- HelloSafe desativado: não exibe nas páginas.
    <p>Planejando uma viagem? Compare seguro viagem — <a href="https://www.awin1.com/cread.php?awinmid=128757&awinaffid=3132449&ued=https%3A%2F%2Fhellosafe.com.br%2Fseguro-viagem" rel="sponsored noopener" target="_blank">publicidade</a>.</p>
    -->
    <p>Economizar com consciência? Aproveite as +70 formas para economizar — <a href="https://go.hotmart.com/F108245511X?dp=1" rel="sponsored noopener" target="_blank">publicidade</a>.</p>
    <p>Os resultados são estimativas informativas e não substituem contador, advogado ou consultor financeiro. Este site pode receber comissão por indicações feitas por links de afiliados, sempre identificados como publicidade.</p>
    <p>© ${new Date().getFullYear()} ${nome}. Tabelas de INSS e IRRF vigentes em ${cfg._vigenciaBR}.</p>
  </div>
</footer>
<script type="application/json" id="site-config">${JSON.stringify(siteCfg).replace(/</g, '\\u003c')}</script>
<script type="module" src="/assets/js/ui/app.js"></script>
</body>
</html>
`;
}

export function campoHTML(c) {
  const id = `f-${c.name}`;
  const ajuda = c.ajuda ? `<span class="ajuda" id="ajuda-${c.name}">${esc(c.ajuda)}</span>` : '';
  const erro = `<span class="erro" id="erro-${c.name}" role="alert"></span>`;
  const largo = c.largo ? ' campo-largo' : '';
  const desc = c.ajuda ? ` aria-describedby="ajuda-${c.name}"` : '';
  if (c.tipo === 'calculado') {
    return `<div class="campo${largo}"><label for="${id}">${esc(c.rotulo)}</label><input type="text" inputmode="decimal" autocomplete="off" id="${id}" name="${c.name}" data-tipo="calculado" value="${esc(c.valor ?? '')}"${c.placeholder ? ` placeholder="${esc(c.placeholder)}"` : ''}${desc} readonly aria-readonly="true"><span class="erro" id="erro-${c.name}" role="alert"></span></div>`;
  }
  if (c.tipo === 'checkbox') {
    return `<div class="campo campo-check campo-largo"><input type="checkbox" id="${id}" name="${c.name}" data-tipo="checkbox"${c.valor ? ' checked' : ''}><div><label for="${id}">${esc(c.rotulo)}</label>${c.ajuda ? `<br>${ajuda}` : ''}</div></div>`;
  }
  let controle;
  if (c.tipo === 'select') {
    controle = `<select id="${id}" name="${c.name}" data-tipo="select"${desc}>${c.opcoes
      .map(([v, t]) => `<option value="${esc(v)}"${v === c.valor ? ' selected' : ''}>${esc(t)}</option>`)
      .join('')}</select>`;
  } else if (c.tipo === 'date') {
    controle = `<input type="date" id="${id}" name="${c.name}" data-tipo="date" value="${esc(c.valor ?? '')}"${desc}>`;
  } else {
    const modo = c.tipo === 'number' ? 'numeric' : 'decimal';
    controle = `<input type="text" inputmode="${modo}" autocomplete="off" id="${id}" name="${c.name}" data-tipo="${c.tipo}" value="${esc(c.valor ?? '')}"${c.placeholder ? ` placeholder="${esc(c.placeholder)}"` : ''}${desc}>`;
  }
  return `<div class="campo${largo}"><label for="${id}">${esc(c.rotulo)}</label>${controle}${ajuda}${erro}</div>`;
}
