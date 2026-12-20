// Coleção de anatomias prontas, na pasta Anatomias do usuário. Nada é apagado por este script.
// Uso: node colecao.mjs listar ["JavaScript"]
//      node colecao.mjs guardar pagina.html projeto-x/ --assunto "JavaScript" --tipo site --exemplo "Loja com carrinho" [--rapida] [--atualizar]
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, cpSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve, basename } from 'node:path';
import { parseArgs } from 'node:util';

const raiz = process.env.ANATOMIAS || join(homedir(), 'Anatomias');
const TIPOS = ['jogo', 'site', 'aplicacao'];
const sair = m => { console.error(m); process.exit(1); };
// "C", "C++" e "C#" não podem virar o mesmo nome
const chave = s => s.toLowerCase().replace(/\+/g, 'p').replace(/#/g, 'sharp').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

let args;
try {
  args = parseArgs({ allowPositionals: true, options: { assunto: { type: 'string' }, tipo: { type: 'string' }, exemplo: { type: 'string' }, atualizar: { type: 'boolean' }, rapida: { type: 'boolean' } } });
} catch (e) { sair(e.message); }
const { values: op, positionals: [acao, a, b] } = args;

if (acao === 'listar') {
  const itens = [];
  for (const d of existsSync(raiz) ? readdirSync(raiz, { withFileTypes: true }) : []) {
    const ficha = join(raiz, d.name, 'ficha.json');
    if (!d.isDirectory() || !existsSync(ficha)) continue;
    try {
      const f = JSON.parse(readFileSync(ficha, 'utf8')), pagina = join(raiz, d.name, f.pagina);
      if (existsSync(pagina) && (!a || chave(f.assunto) === chave(a))) itens.push({ ...f, pagina });
    } catch { console.error(`ficha ilegível, ignorada: ${ficha}`); }
  }
  itens.sort((x, y) => y.criada.localeCompare(x.criada));
  console.log(JSON.stringify(itens, null, 2));
} else if (acao === 'guardar') {
  if (!a || !b || !op.assunto || !op.exemplo || !TIPOS.includes(op.tipo)) sair(`Faltam dados. Informe página, pasta do projeto, --assunto, --exemplo e --tipo (${TIPOS.join(', ')}).`);
  const pagina = resolve(a), projeto = resolve(b);
  if (!existsSync(pagina) || !existsSync(projeto) || !statSync(projeto).isDirectory()) sair('Página ou pasta do projeto não encontrada.');
  const destino = join(raiz, `${chave(op.assunto)}-${chave(op.exemplo)}${op.rapida ? '-rapida' : ''}`), ficha = join(destino, 'ficha.json'), existe = existsSync(destino);
  if (existe && !op.atualizar) sair(`Já existe: ${destino}\nUse --atualizar se for a mesma anatomia corrigida, ou dê outro nome ao exemplo.`);
  if (existe && !existsSync(ficha)) sair(`${destino} existe, mas não é uma anatomia. Nada foi alterado.`);
  const criada = existe ? JSON.parse(readFileSync(ficha, 'utf8')).criada : new Date().toISOString();
  mkdirSync(destino, { recursive: true });
  // O nome da pasta identifica a anatomia: o progresso de uma não se mistura com o de outra
  writeFileSync(join(destino, basename(pagina)), readFileSync(pagina, 'utf8').replace(/(id="config">\s*)(\{[\s\S]*?\})(\s*<\/script>)/, (_, x, c, y) => x + JSON.stringify({ ...JSON.parse(c), id: basename(destino) }).replace(/</g, '\\u003c') + y));
  cpSync(projeto, join(destino, basename(projeto)), { recursive: true });
  // A ficha vem por último: se a cópia falhar no meio, a anatomia incompleta não aparece na lista
  writeFileSync(ficha, JSON.stringify({ assunto: op.assunto, tipo: op.tipo, exemplo: op.exemplo, ...(op.rapida && { rapida: true }), criada, pagina: basename(pagina) }, null, 2));
  console.log(join(destino, basename(pagina)));
} else sair('Uso: node colecao.mjs listar ["assunto"] | guardar pagina.html projeto/ --assunto … --tipo … --exemplo … [--rapida] [--atualizar]');
