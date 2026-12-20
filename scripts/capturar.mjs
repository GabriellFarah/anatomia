// Uso: node capturar.mjs projeto/cenas.json pagina.html   (Node 22 ou mais novo)
// Roda o projeto num navegador invisível, fotografa cada cena e embute as imagens na página.
// Também posiciona os pinos, embute o projeto jogável e confere se o código exibido é o código que rodou.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, basename, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { abrirAba } from './navegador.mjs';

const [cfgArq, pagina] = process.argv.slice(2).map(a => resolve(a));
if (!cfgArq || !pagina) { console.error('Uso: node capturar.mjs projeto/cenas.json pagina.html'); process.exit(1); }
const pasta = dirname(cfgArq), cfg = JSON.parse(readFileSync(cfgArq, 'utf8'));
let html = readFileSync(pagina, 'utf8').replace(/\r/g, ''), erros = 0;
const erro = m => { erros++; console.log('ERRO  ' + m); };
const doProjeto = n => { const p = resolve(pasta, n); if (!p.startsWith(pasta + sep)) throw new Error('arquivo fora do projeto: ' + n); return p; };
const escapar = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const texto = h => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();

const semRecuo = s => s.split('\n').map(l => l.trim()).join('\n');

// 1. Código exibido = código executado
for (const m of html.matchAll(/<pre data-de="([^"]+)"><code>([\s\S]*?)<\/code><\/pre>/g)) {
  const fonte = readFileSync(doProjeto(m[1]), 'utf8').replace(/\r/g, '');
  if (!semRecuo(fonte).includes(semRecuo(texto(m[2])))) erro(`o trecho "${texto(m[2]).split('\n')[0]}…" não está em ${m[1]}`);
}

// Explicação linha a linha: copia o código do arquivo e exige que todas as linhas apareçam, em ordem
const vistas = {};
html = html.replace(/(<ol class="linhas" data-fonte="([^"]+)">)([\s\S]*?)(<\/ol>)/g, (_, abre, arq, corpo, fecha) => {
  const fonte = readFileSync(doProjeto(arq), 'utf8').replace(/\r/g, '').split('\n'), v = vistas[arq] ??= { fonte, ate: 0 };
  return abre + corpo.replace(/<li data-linhas="(\d+)(?:-(\d+))?">(?:<pre data-inicio="\d+"><code>[\s\S]*?<\/code><\/pre>)?/g, (_, a, b) => {
    const de = Number(a), ate = Number(b || a);
    for (let n = v.ate + 1; n < de; n++) if (fonte[n - 1].trim()) erro(`${arq}: a linha ${n} ficou sem explicação`);
    if (de <= v.ate || ate > fonte.length) erro(`${arq}: linhas ${de}-${ate} repetidas, fora de ordem ou inexistentes`);
    v.ate = ate;
    return `<li data-linhas="${b ? a + '-' + b : a}"><pre data-inicio="${de}"><code>${escapar(fonte.slice(de - 1, ate).join('\n'))}</code></pre>`;
  }) + fecha;
});
for (const [arq, v] of Object.entries(vistas)) for (let n = v.ate + 1; n <= v.fonte.length; n++) if (v.fonte[n - 1].trim()) erro(`${arq}: a linha ${n} ficou sem explicação`);

// Missões: copia o trecho editável do arquivo e anota onde ele fica dentro da função
html = html.replace(/<article class="missao"([^>]*)>([\s\S]*?)<\/article>/g, (tudo, attrs, corpo) => {
  const d = Object.fromEntries([...attrs.matchAll(/data-(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
  if (!d.projeto) return tudo;
  const [de, ate = de] = d.linhas.split('-').map(Number), fonte = readFileSync(doProjeto(d.fonte), 'utf8').replace(/\r/g, '').split('\n');
  const ini = fonte.findIndex(l => new RegExp(`^(async )?function ${d.funcao}\\(`).test(l)) + 1, fim = ini + fonte.slice(ini - 1).findIndex(l => l.startsWith('}'));
  if (!ini || de < ini || ate > fim) { erro(`missão com linhas ${d.linhas}: elas não estão dentro da função ${d.funcao}`); return tudo; }
  const trecho = fonte.slice(de - 1, ate), recuo = Math.min(...trecho.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
  attrs = attrs.replace(/ data-(desde|quantas)="\d+"/g, '') + ` data-desde="${de - ini + 1}" data-quantas="${ate - de + 1}"`;
  corpo = corpo.replace(/<pre data-inicio="\d*"><code>[\s\S]*?<\/code><\/pre>/, () => `<pre data-inicio="${de}"><code>${escapar(trecho.map(l => l.slice(recuo)).join('\n'))}</code></pre>`);
  return `<article class="missao"${attrs}>${corpo}</article>`;
});

// 2. Captura
let aba;
try {
  aba = await abrirAba();
  const { cdp, avaliar, falhas } = aba;

  for (const c of cfg.cenas) {
    try {
      const arq = doProjeto(c.arquivo || c.pagina || cfg.pagina), w = c.largura || cfg.largura || 640, h = c.altura || cfg.altura || 480;
      let url = pathToFileURL(arq).href;
      if (/\.txt$/i.test(arq)) // Saída de terminal
        url = 'data:text/html;charset=utf-8,' + encodeURIComponent(`<body style="margin:0;background:#12181c;color:#dfe9ee;font:16px/1.6 Consolas,Menlo,monospace"><pre style="margin:0;padding:20px;white-space:pre-wrap">${escapar(readFileSync(arq, 'utf8'))}</pre>`);
      await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: false });
      await aba.ir(url);
      for (const s of c.scripts || []) await avaliar(readFileSync(doProjeto(s), 'utf8') + '\n;0');
      if (c.preparar) await avaliar(`(async () => { ${c.preparar} })()`);
      for (const [exp, quer] of Object.entries(c.conferir || {})) {
        let v = await avaliar(exp); if (typeof v === 'number') v = Math.round(v * 100) / 100;
        if (v !== quer) erro(`cena ${c.id}: ${exp} vale ${v}, mas a página conta com ${quer}`);
      }
      const [x, y, cw, ch] = c.recorte || [0, 0, w, h];
      // O navegador invisível às vezes devolve a tela duplicada, sem erro. Só vale a foto que se repetir.
      const foto = async () => (await cdp('Page.captureScreenshot', { format: 'webp', quality: 90, clip: { x, y, width: cw, height: ch, scale: c.recorte ? w / cw / 2 : 1 } })).data;
      const fotos = [await foto()]; let data;
      while (!data && fotos.length < 8) { const f = await foto(); if (fotos.includes(f)) data = f; else fotos.push(f); }
      if (!data) throw new Error('a tela muda a cada foto; pare a animação em preparar');
      if (fotos.length > 1) console.log(`aviso ${c.id}: ${fotos.length - 1} foto(s) diferente(s) descartada(s)`);
      if (falhas.length) throw new Error(falhas[0]);

      const alvo = new RegExp(`(<img data-cena="${c.id}" src=")[^"]*"`, 'g');
      if (!alvo.test(html)) { erro(`cena ${c.id}: nenhuma imagem da página a usa`); continue; }
      const selo = new RegExp(`<figure class="cena[^"]*" data-selo="[^"]+"><div class="palco"><img data-cena="${c.id}"`).test(html);
      if (Boolean(c.ilustracao) !== selo) erro(`cena ${c.id}: ilustração precisa de data-selo na figura, e captura real não pode ter`);
      html = html.replace(alvo, (_, a) => `${a}data:image/webp;base64,${data}"`);
      for (const [p, exp] of Object.entries(c.pinos || {})) {
        const [px, py] = await avaliar(exp.startsWith('#') ? `(() => { const r = document.querySelector(${JSON.stringify(exp)}).getBoundingClientRect(); return [r.right, r.top]; })()` : exp), pos = `left:${((px - x) / cw * 100).toFixed(1)}%;top:${((py - y) / ch * 100).toFixed(1)}%`;
        let achou = false;
        html = html.replace(new RegExp(`(<img data-cena="${c.id}"[^>]*>(?:\\s*<i class="pino"[^>]*></i>)*?\\s*<i class="pino" data-p="${p}" data-s="\\w+")(?: style="[^"]*")?>`), (_, a) => { achou = true; return `${a} style="${pos}">`; });
        if (!achou) erro(`cena ${c.id}: pino ${p} não está na página`);
      }
      console.log(`ok    ${c.id} (${Math.round(data.length * 0.75 / 1024)} KB)`);
    } catch (e) { erro(`cena ${c.id}: ${e.message.split('\n')[0]}`); }
  }
} catch (e) { erro(e.message); } finally { await aba?.fechar(); }

// 3. Projeto jogável, com os scripts locais embutidos
// Se a página tem controles de valores, o projeto recebe um ouvinte que troca números dentro das funções.
// Ele só aceita mensagens da página que o contém, e o projeto roda isolado (sandbox).
const ouvinte = `<script>(() => {
  const original = {}, atual = {};
  addEventListener("message", (e) => {
    if (e.source !== parent || !e.data || !e.data.mexer) return;
    const mudaram = [];
    for (const [nome, trocas] of Object.entries(e.data.mexer)) {
      original[nome] ??= atual[nome] = window[nome].toString();
      let codigo = original[nome];
      for (const [de, para] of trocas) codigo = codigo.split(de).join(para);
      if (codigo === atual[nome]) continue;
      (0, eval)(codigo); atual[nome] = codigo; mudaram.push(nome);
    }
    if (mudaram.length && window.aoMexer) aoMexer(mudaram);
  });
})();</script>`;
html = html.replace(/(<iframe data-projeto="([^"]+)" srcdoc=")[^"]*"/g, (_, a, arq) => {
  let doc = readFileSync(doProjeto(arq), 'utf8').replace(/<script src="([^":]+)"><\/script>/g, (_, s) => `<script>\n${readFileSync(doProjeto(s), 'utf8')}</script>`)
    .replace(/<link rel="stylesheet" href="([^":]+)">/g, (_, s) => `<style>\n${readFileSync(doProjeto(s), 'utf8')}</style>`);
  const solto = doc.match(/<(?:script|img|link|iframe|source)\b[^>]*\s(?:src|href)=["']?(?!data:|["'])[^\s>]*/i);
  if (solto) erro(`${arq}: ${solto[0]}… não foi embutido e não vai carregar na página`);
  if (html.includes(`data-mexe="${arq}"`)) doc = doc.replace('</body>', () => ouvinte + '\n</body>');
  return `${a}${escapar(doc)}"`;
});
writeFileSync(pagina, html);
console.log(`\n${basename(pagina)}: ${cfg.cenas.length} cenas, ${erros} erros, ${Math.round(html.length / 1024)} KB`);
process.exit(erros ? 1 : 0);
