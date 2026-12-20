// Uso: node comparar.mjs antes.html depois.html
// Confere se a revisão do texto mudou só a prosa: código, saídas, dados e estrutura têm de ser idênticos.
import { readFileSync } from 'node:fs';

const [antes, depois] = process.argv.slice(2, 4).map(a => readFileSync(a, 'utf8').replace(/\r/g, '').replace(/ (src|srcdoc)="[^"]*"/g, ' $1=""'));
const todos = (h, re) => [...h.matchAll(re)].map(m => m[0]);
const passos = h => [...h.matchAll(/<div class="passos">[\s\S]*?<script type="application\/json">([\s\S]*?)<\/script>/g)]
  .map(m => JSON.stringify(JSON.parse(m[1]).map(({ note, ...resto }) => resto)));
const corpo = h => h.slice(h.indexOf('<header class="abertura'), h.lastIndexOf('</section>'));
const inline = h => new Set(todos(corpo(h).replace(/<pre[\s\S]*?<\/pre>/g, ''), /<code>[\s\S]*?<\/code>/g));

const partes = {
  'blocos de código e saídas': h => todos(h, /<pre[\s\S]*?<\/pre>/g),
  'dados do passo a passo': passos,
  'arquivos de exemplo': h => todos(h, /<script type="text\/plain"[\s\S]*?<\/script>/g),
  'configuração': h => todos(h, /<script type="application\/json" id="config">[\s\S]*?<\/script>/g),
  'estrutura e atributos': h => todos(corpo(h).replace(/<pre[\s\S]*?<\/pre>/g, ''), /<(?:section|article|aside|details|li|b|i|iframe|figure|table|ol|ul|dl)\b[^>]*>|<div class="checa"[^>]*>|<\w+\b[^>]* data-nivel=[^>]*>/g),
};
let erros = 0;
for (const [nome, pega] of Object.entries(partes)) {
  const a = pega(antes), d = pega(depois), i = Array.from({ length: Math.max(a.length, d.length) }, (_, k) => k).find(k => a[k] !== d[k]);
  if (i === undefined) { console.log(`ok    ${nome} (${a.length})`); continue; }
  erros++; console.log(`ERRO  ${nome}, item ${i + 1}\n--- antes\n${a[i] ?? '(nada)'}\n--- depois\n${d[i] ?? '(nada)'}`);
}
const a = inline(antes), d = inline(depois);
for (const c of a) if (!d.has(c)) console.log('aviso termo sumiu do texto, confirme se foi de propósito: ' + c);
for (const c of d) if (!a.has(c)) console.log('aviso termo novo no texto, confirme se está certo: ' + c);
process.exit(erros ? 1 : 0);
