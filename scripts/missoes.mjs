// Uso: node missoes.mjs pagina.html
// Faz cada missão como a pessoa faria: o código original não pode passar, e a solução da página tem de passar.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { abrirAba } from './navegador.mjs';

const pagina = process.argv[2] && resolve(process.argv[2]);
if (!pagina || !existsSync(pagina)) { console.error('Uso: node missoes.mjs pagina.html'); process.exit(1); }
let erros = 0, aba;
const erro = m => { erros++; console.log('ERRO  ' + m); };
try {
  aba = await abrirAba();
  await aba.ir(pathToFileURL(pagina).href + '#missoes');
  const total = await aba.avaliar("document.querySelectorAll('.missao[data-projeto]').length");
  for (let i = 0; i < total; i++) {
    const tentar = codigo => aba.avaliar(`(async () => {
      const m = document.querySelectorAll('.missao[data-projeto]')[${i}], b = m.querySelector('.controle button');
      ${codigo}
      b.click();
      for (let k = 0; k < 120 && !m.dataset.resultado; k++) await new Promise(r => setTimeout(r, 50));
      return { nome: m.querySelector('h3').textContent, r: m.dataset.resultado, fala: m.querySelector('.resultado').textContent, testes: [...m.querySelectorAll('.testes li')].map(t => t.dataset.r + ' ' + t.textContent) };
    })()`);
    const antes = await tentar('');
    if (antes.r !== 'falta') erro(`missão "${antes.nome}": o código original devia dar "ainda não", mas deu: ${antes.fala || 'nada'}`);
    const depois = await tentar("m.querySelector('.editor').value = [...m.querySelectorAll('.solucao .ln')].map(l => l.textContent).join('\\n');");
    if (depois.r !== 'ok') erro(`missão "${depois.nome}": a solução da página não passa. ${depois.fala} | ${depois.testes.join(' | ')}`);
    else console.log('ok    ' + depois.nome);
  }
  for (const f of aba.falhas) erro('a página falhou: ' + f.split('\n')[0]);
  console.log(`\n${total} missões, ${erros} erros`);
} catch (e) { erro(e.message); } finally { await aba?.fechar(); }
process.exit(erros ? 1 : 0);
