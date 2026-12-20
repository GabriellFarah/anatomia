// Uso: node verificar.mjs pagina.html
// Checa a estrutura e executa os blocos <pre data-run>, comparando com a saída escrita na página.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const html = readFileSync(process.argv[2], 'utf8').replace(/\r/g, '');
const texto = h => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&').replace(/^\n|\n$/g, '');
const norm = s => s.replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trim();
const exe = 'programa.exe';
// Para cada linguagem: extensão e tentativas; cada tentativa é uma sequência de comandos.
const cmds = {
  js: ['mjs', a => [[['node', a]]]],
  py: ['py', a => [[['python3', a]], [['python', a]], [['py', a]]]],
  rb: ['rb', a => [[['ruby', a]]]],
  php: ['php', a => [[['php', a]]]],
  sh: ['sh', a => [[['bash', a]]]],
  go: ['go', a => [[['go', 'run', a]]]],
  java: ['java', a => [[['java', a]]]],
  sql: ['sql', a => [[['node', '--no-warnings', fileURLToPath(new URL('./sql.mjs', import.meta.url)), a]]]],
  rs: ['rs', (a, d) => [[['rustc', a, '-o', exe], [join(d, exe)]]]],
};
let erros = 0, rodou = 0, pulou = 0;
const erro = m => { erros++; console.log('ERRO  ' + m); };

if (html.includes('<!-- CONTEUDO -->')) erro('o marcador CONTEUDO não foi substituído');
try {
  if (!JSON.parse(html.match(/id="config">([\s\S]*?)<\/script>/)[1]).keywords.length) erro('config.keywords está vazio');
} catch (e) { erro('config inválido: ' + e.message); }

// Imagens: toda cena embutida, com descrição; passos só citam cenas do próprio acervo
const imagens = [...html.matchAll(/<img data-cena="([^"]+)" src="([^"]{0,30})[^"]*"([^>]*)>/g)];
for (const [, id, src, resto] of imagens) {
  if (!src.startsWith('data:image/')) erro(`cena ${id} sem imagem: rode capturar.mjs`);
  if (!/alt="[^"]+"/.test(resto)) erro(`cena ${id} sem descrição (alt)`);
}
if (!imagens.length) erro('a página não tem nenhuma imagem de cena');
for (const m of html.matchAll(/<iframe data-projeto="([^"]+)" srcdoc=""/g)) erro(`projeto ${m[1]} não foi embutido: rode capturar.mjs`);
for (const m of html.matchAll(/<i class="pino" data-p="(\d+)" data-s="\w+">/g)) erro(`pino ${m[1]} sem posição`);
for (const b of html.split('<div class="passos">').slice(1)) {
  const acervo = (b.match(/<div class="acervo" hidden>[\s\S]*?<\/div>/) || [''])[0];
  for (const m of b.slice(0, b.indexOf('</script>')).matchAll(/"cena":"([^"]+)"/g)) if (!acervo.includes(`data-cena="${m[1]}"`)) erro(`passo usa a cena ${m[1]}, que não está no acervo`);
}

for (const bloco of html.split('<div class="dissecado">').slice(1)) {
  const b = bloco.slice(0, bloco.indexOf('</ol>'));
  for (const m of b.matchAll(/<i class="pino" data-p="(\d+)" data-s="(\w+)"/g)) if (!b.includes(`<li data-p="${m[1]}" data-s="${m[2]}"`)) erro(`pino ${m[1]} sem nota correspondente`);
  const pega = t => [...b.matchAll(new RegExp(`<${t} data-p="(\\d+)" data-s="(\\w+)"`, 'g'))].map(m => m[1] + ':' + m[2]);
  const cod = pega('b'), not = pega('li');
  for (const x of cod) if (!not.includes(x)) erro(`marcador ${x} sem nota correspondente`);
  for (const x of not) if (!cod.includes(x)) erro(`nota ${x} sem marcador correspondente`);
}

// Duas páginas, atalhos válidos e todo comando do código com explicação
for (const p of ['estrutura', 'pratica']) if (!html.includes(`<div class="pagina" id="${p}" data-titulo="`)) erro(`falta a página ${p}`);
const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
for (const m of html.matchAll(/ (?:href="#|data-jogo=")([^"]+)"/g)) if (!ids.has(m[1])) erro(`atalho para #${m[1]}, que não existe`);
const comandos = new Map();
for (const m of html.matchAll(/<article class="comando" id="[^"]+" data-cmd="([^"]+)"(?: data-casa="([^"]*)")?[^>]*>([\s\S]*?)<\/article>/g)) {
  const nome = texto(m[1]);
  if (comandos.has(nome)) erro(`comando ${nome} explicado duas vezes`);
  if (!m[3].includes('<p class="serve">')) erro(`comando ${nome} sem a frase "serve para"`);
  comandos.set(nome, texto(m[2] ?? m[1]).split(' ').filter(Boolean).map(t => t.replace(/\u00a0/g, ' ')));
}
for (const m of html.matchAll(/ data-cmds="([^"]+)"/g)) for (const n of texto(m[1]).split(' ').map(t => t.replace(/\u00a0/g, ' '))) if (!comandos.has(n)) erro(`data-cmds cita ${n}, que não tem explicação`);
const linhas = [...html.matchAll(/<li data-linhas="([^"]+)">(<pre data-inicio="\d+"><code>([\s\S]*?)<\/code><\/pre>)?([\s\S]*?)<\/li>/g)];
if (!linhas.length) erro('a página não tem a explicação linha a linha');
for (const m of linhas) { if (!m[2]) erro(`linhas ${m[1]} sem código: rode capturar.mjs`); if (!texto(m[4]).trim()) erro(`linhas ${m[1]} sem explicação`); }
try {
  const { keywords, comment } = JSON.parse(html.match(/id="config">([\s\S]*?)<\/script>/)[1]), casa = new Set([...comandos.values()].flat());
  let cod = linhas.map(m => texto(m[3] || '')).join('\n').replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g, '""');
  for (const c of comment) cod = cod.split('\n').map(l => l.split(c)[0]).join('\n');
  for (const k of keywords) if (!casa.has(k) && new RegExp(`(?<![\\w$.])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w$])`).test(cod)) erro(`o comando ${k} aparece no código e não foi explicado`);
  const soltos = new Set([...(cod.match(/[=<>!+\-*/&|]+/g) || []), ...[...cod.matchAll(/\.(\w+)\(/g)].map(m => m[1])].filter(t => !casa.has(t)));
  if (soltos.size) console.log('aviso sem explicação própria, confira se precisa: ' + [...soltos].join(' '));
} catch { /* config inválido já foi acusado */ }

// Controles de valores: o trecho precisa existir na função do projeto embutido
for (const bloco of html.split('<div class="mexer" data-mexe="').slice(1)) {
  const arq = bloco.slice(0, bloco.indexOf('"')), proj = (html.match(new RegExp(`<iframe data-projeto="${arq.replace(/\./g, '\\.')}" srcdoc="([^"]*)"`)) || [])[1];
  if (!proj) { erro(`controles de ${arq}, mas o projeto não está na página`); continue; }
  const cod = texto(proj.replace(/&lt;/g, '\u0001')).replace(/\u0001/g, '<');
  if (!cod.includes('e.data.mexer')) erro(`${arq} não recebe os valores: rode capturar.mjs`);
  for (const m of bloco.matchAll(/<div class="valor"([^>]*)>/g)) {
    const d = Object.fromEntries([...m[1].matchAll(/data-(\w+)="([^"]*)"/g)].map(x => [x[1], texto(x[2])])), quem = `valor ${d.trecho}`;
    const ini = cod.search(new RegExp(`^function ${d.funcao}\\(`, 'm')), corpo = ini < 0 ? '' : cod.slice(ini, cod.indexOf('\n}', ini));
    if (!corpo.includes(d.trecho)) erro(`${quem}: não está na função ${d.funcao} de ${arq}`);
    if (d.linha && !corpo.includes(d.linha)) erro(`${quem}: a linha mostrada não está na função ${d.funcao}`);
    if (d.trecho.split(d.valor).length !== 2 || !(d.linha || d.trecho).includes(d.valor)) erro(`${quem}: o número ${d.valor} precisa aparecer uma vez no trecho e na linha`);
    const [v, a, b, p] = [d.valor, d.min, d.max, d.passo].map(Number);
    if (!(a < b && v >= a && v <= b && p > 0) || Math.abs((v - a) / p - Math.round((v - a) / p)) > 1e-9) erro(`${quem}: o controle não consegue parar em ${d.valor}`);
  }
}

const rapida = (() => { try { return JSON.parse(html.match(/id="config">([\s\S]*?)<\/script>/)[1]).rapida; } catch { return null; } })();
// Níveis de leitura: cada linha explicada em todos, perguntas e missões iguais para todos
const NIVEIS = ['iniciante', 'programo', 'outra'], noNivel = (h, n) => h.replace(/<(\w+)\b[^>]* data-nivel="([^"]*)"[^>]*>[\s\S]*?<\/\1>/g, (t, _, ns) => ns.split(' ').includes(n) ? t : '');
for (const m of html.matchAll(/ data-nivel="([^"]*)"/g)) if (!m[1].split(' ').every(n => NIVEIS.includes(n))) erro(`data-nivel="${m[1]}" não existe: use iniciante, programo ou outra`);
if (/ data-nivel="| data-basico/.test(html.slice(html.indexOf('<div class="pagina"')))) {
  for (const m of linhas) for (const n of NIVEIS) if (!texto(noNivel(m[4], n)).trim()) erro(`linhas ${m[1]} sem explicação no nível ${n}`);
  if (/<(?:div class="checa"|article class="missao[^"]*")[^>]* data-nivel=/.test(html)) erro('perguntas e missões valem para todos os níveis: tire o data-nivel delas');
  for (const m of html.matchAll(/<section id="([^"]+)" data-nivel="([^"]+)"/g)) if (noNivel(html, 'iniciante').includes(`href="#${m[1]}"`)) erro(`um atalho visível ao iniciante leva a #${m[1]}, que ele não vê`);
  if (!/<section id="[^"]+" data-nivel="outra"/.test(html)) console.log('aviso sem a seção de comparação: o nível "Venho de outra linguagem" não aparece');
} else if (!rapida) console.log('aviso a página não tem níveis de leitura');

// Versão rápida: se crescer, deixa de ser rápida
if (rapida) {
  const n = linhas.reduce((s, m) => s + texto(m[3] || '').split('\n').filter(l => l.trim()).length, 0), cenas = new Set(imagens.map(m => m[1])).size, blocos = html.split('<article class="bloco"').length - 1;
  if (n > 30) erro(`versão rápida com ${n} linhas explicadas: o limite é 30`);
  if (cenas > 16) erro(`versão rápida com ${cenas} imagens diferentes: o limite é 16`);
  if (blocos > 4) erro(`versão rápida com ${blocos} blocos: o limite é 4`);
  if (/<section id="(?:ficha|pecas|traducao)"|<div class="mexer"| data-nivel="/.test(html)) erro('versão rápida com seção que só existe na completa (ficha, peças, comparação, controles ou níveis)');
}

// Perguntas dos blocos
const checas = [...html.matchAll(/<div class="checa"([^>]*)>([\s\S]*?)<\/ul>/g)], posicoes = new Set();
for (const [, attrs, corpo] of checas) {
  const id = (attrs.match(/ id="([\w-]+)"/) || [])[1], op = [...corpo.matchAll(/<li( data-certa)?>([\s\S]*?)<\/li>/g)], nome = `pergunta ${id || texto(corpo).trim().slice(0, 40)}`;
  if (!id) erro(`${nome} sem id: o progresso não seria guardado`);
  if (!/<h4>[\s\S]+?<\/h4>/.test(corpo)) erro(`${nome} sem enunciado em h4`);
  if (op.length < 2 || op.filter(o => o[1]).length !== 1) erro(`${nome}: precisa de duas opções ou mais, e só uma data-certa`);
  for (const o of op) if (!/^\s*[^\s<]|^\s*<code>/.test(o[2]) || !o[2].includes('<p>')) erro(`${nome}: toda opção começa pelo texto e termina com um p que a explica`);
  posicoes.add(op.findIndex(o => o[1]));
}
if (checas.length > 2 && posicoes.size === 1) erro('a resposta certa está sempre na mesma posição nas perguntas dos blocos');
const semChecar = html.split('<article class="bloco" id="').slice(1).filter(b => !b.split('</section>')[0].includes('<div class="checa"')).map(b => b.slice(0, b.indexOf('"')));
if (semChecar.length) console.log('aviso blocos sem pergunta no fim: ' + semChecar.join(' '));
const usados = [...html.matchAll(/<(?:div class="checa"|article class="missao[^"]*") id="([^"]+)"/g)].map(m => m[1]);
for (const id of new Set(usados)) if (usados.filter(x => x === id).length > 1) erro(`id ${id} repetido entre perguntas e missões`);

// Missões
const missoes = [...html.matchAll(/<article class="missao( escolha)?"([^>]*)>([\s\S]*?)<\/article>/g)];
if (!missoes.length) console.log('aviso a página não tem missões');
for (const [, escolha, attrs, corpo] of missoes) {
  const nome = texto((corpo.match(/<h3>([\s\S]*?)<\/h3>/) || [, 'sem título'])[1]);
  if (escolha) {
    const op = [...corpo.matchAll(/<li( data-certa)?>([\s\S]*?)<\/li>/g)];
    if (op.length < 2 || op.filter(o => o[1]).length !== 1) erro(`missão "${nome}": precisa de duas opções ou mais, e só uma data-certa`);
    for (const o of op) if (!/<pre[\s\S]*<p>/.test(o[2])) erro(`missão "${nome}": toda opção precisa de código e de explicação`);
    continue;
  }
  if (!/ data-desde="\d+"/.test(attrs)) erro(`missão "${nome}" sem o código: rode capturar.mjs`);
  if (!/<li [^>]*data-valor="[^"]+"[^>]*data-espera="[^"]+"/.test(corpo)) erro(`missão "${nome}" sem conferência`);
  if (!corpo.includes('<details class="solucao">')) erro(`missão "${nome}" sem solução`);
}
if (missoes.some(m => !m[1])) console.log('aviso rode também missoes.mjs, que faz cada missão num navegador');

// O que estudar depois: última seção, com comandos prontos
const depois = html.match(/<section id="depois"[^>]*>([\s\S]*?)<\/section>([\s\S]*)/);
if (!depois) console.log('aviso a página não diz o que estudar depois');
else {
  const itens = [...depois[1].matchAll(/<li data-comando="([^"]*)">([\s\S]*?)<\/li>/g)], pedidos = itens.map(i => texto(i[1]));
  if (itens.length < 2 || itens.length > 4) erro('o que estudar depois: use de duas a quatro sugestões');
  for (const [, c, corpo] of itens) { if (!/^\/anatomia \S/.test(c)) erro(`sugestão "${c}": o comando começa com /anatomia`); if (!/<h3>[\s\S]+<\/h3>\s*<p>/.test(corpo)) erro(`sugestão "${c}": falta o título ou o motivo`); }
  if (new Set(pedidos).size < pedidos.length) erro('o que estudar depois: há comandos repetidos');
  if (rapida && pedidos[0] !== rapida) erro(`versão rápida: a primeira sugestão é a completa, ${rapida}`);
  if (depois[2].includes('<section ')) erro('o que estudar depois precisa ser a última seção');
}

const blocos = [...html.matchAll(/<pre data-run="(\w+)"(?: data-out="([\w-]+)")?><code>([\s\S]*?)<\/code><\/pre>/g)]
  .map(m => ({ lang: m[1], out: m[2], code: texto(m[3]), pos: m.index, nome: m[2] || 'passo a passo' }));
const declarados = (html.match(/<pre [^>]*data-run=/g) || []).length;
if (declarados !== blocos.length) erro(`${declarados - blocos.length} bloco(s) data-run fora do formato esperado`);

for (const m of html.matchAll(/<div class="passos">\s*<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>\s*<script type="application\/json">([\s\S]*?)<\/script>/g)) {
  try {
    const passos = JSON.parse(m[2]), n = texto(m[1]).split('\n').length;
    passos.forEach((p, i) => {
      if (!(p.line >= 1 && p.line <= n)) erro(`passo ${i + 1}: linha ${p.line} não existe`);
      for (const f of p.frames || []) for (const v of Object.values(f.vars || {}))
        if (/^@/.test(v) && !(v.slice(1) in (p.heap || {}))) erro(`passo ${i + 1}: ${v} não está no heap`);
    });
    const b = blocos.find(b => b.pos > m.index && b.pos < m.index + m[0].length);
    if (b) b.esperado = (passos.at(-1).out || []).join('\n');
  } catch (e) { erro('passos com JSON inválido: ' + e.message); }
}

const dir = mkdtempSync(join(tmpdir(), 'anatomia-'));
const opt = { cwd: dir, encoding: 'utf8', timeout: 60000 };
const ausente = r => r.error?.code === 'ENOENT' || r.status === 9009 || r.status === 127; // 9009: atalho da Microsoft Store
try {
  for (const m of html.matchAll(/<script type="text\/plain" data-file="([^"]+)">([\s\S]*?)<\/script>/g))
    writeFileSync(join(dir, basename(m[1])), m[2].trim());
  for (const b of blocos) {
    if (b.out) {
      const s = html.match(new RegExp(`<pre class="saida" id="${b.out}">([\\s\\S]*?)</pre>`));
      if (!s) { erro(`saída ${b.out} não existe`); continue; }
      b.esperado = texto(s[1]);
    }
    if (!cmds[b.lang]) { erro('linguagem sem comando: ' + b.lang); continue; }
    const [ext, tentativas] = cmds[b.lang], arq = 'Main.' + ext;
    writeFileSync(join(dir, arq), b.code);
    let r;
    for (const seq of tentativas(arq, dir)) {
      for (const [c, ...args] of seq) { r = spawnSync(c, args, opt); if (r.status !== 0) break; }
      if (!ausente(r)) break;
    }
    if (ausente(r)) { pulou++; console.log(`PULOU ${b.nome}: runtime de ${b.lang} ausente`); continue; }
    rodou++;
    const real = norm((r.stdout || '') + (r.stderr || '')), esp = norm(b.esperado ?? '');
    if (real !== esp) erro(`${b.nome}\n--- na página\n${esp}\n--- real\n${real}`);
    else console.log('ok    ' + b.nome);
  }
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`\n${rodou} executados, ${pulou} pulados, ${erros} erros`);
process.exit(erros ? 1 : 0);
