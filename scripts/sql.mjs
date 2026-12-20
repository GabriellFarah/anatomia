// Uso: node --no-warnings sql.mjs consulta.sql
// Executa o arquivo num banco SQLite vazio, na memória, e imprime em tabela o resultado de cada SELECT.
// Se houver um base.sql na mesma pasta, ele roda antes, sem imprimir: é onde ficam as tabelas dos exemplos.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const { DatabaseSync } = await import('node:sqlite').catch(() => ({}));
if (!DatabaseSync) process.exit(127); // Node sem SQLite embutido: o verificador pula o bloco
const arq = process.argv[2], base = join(dirname(arq), 'base.sql'), db = new DatabaseSync(':memory:');

// Separa as instruções pelo ponto e vírgula, sem se enganar com textos e comentários. Não cobre CREATE TRIGGER.
const separar = s => (s.match(/(?:'(?:[^']|'')*'|"[^"]*"|--[^\n]*|\/\*[\s\S]*?\*\/|[^;])+/g) || []).filter(p => p.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, '').trim());
const mostrar = v => v === null ? 'NULL' : typeof v === 'number' && Number.isInteger(v) ? v + '.0' : String(v);
const largura = t => [...t].length;

if (existsSync(base)) db.exec(readFileSync(base, 'utf8'));
let primeira = true;
for (const sql of separar(readFileSync(arq, 'utf8'))) {
  try {
    const st = db.prepare(sql); st.setReadBigInts(true);
    const colunas = st.columns().map(c => c.name);
    if (!colunas.length) { st.run(); continue; }
    st.setReturnArrays(true);
    const linhas = st.all(), tab = [colunas, ...linhas.map(l => l.map(mostrar))];
    const lg = colunas.map((_, i) => Math.max(...tab.map(l => largura(l[i])))), num = colunas.map((_, i) => linhas.length > 0 && linhas.every(l => l[i] === null || typeof l[i] !== 'string'));
    const linha = l => l.map((v, i) => { const e = ' '.repeat(lg[i] - largura(v)); return num[i] ? e + v : v + e; }).join(' | ').trimEnd();
    if (!primeira) console.log('');
    primeira = false;
    console.log([linha(tab[0]), lg.map(n => '-'.repeat(n)).join('-+-'), ...tab.slice(1).map(linha), ...(linhas.length ? [] : ['(nenhuma linha)'])].join('\n'));
  } catch (e) { console.log('Erro: ' + e.message); process.exit(0); }
}
