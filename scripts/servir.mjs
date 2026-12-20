// Uso: node servir.mjs pagina.html [--nao-abrir]
// Serve uma única página em localhost, abre o navegador padrão e gera o PDF no tema e no nível pedidos.
// O PDF usa o Edge, Chrome ou Chromium já instalado, em modo invisível. Nada sai da máquina.
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, basename } from 'node:path';
import { navegador } from './navegador.mjs';

const arquivo = process.argv[2] && resolve(process.argv[2]);
if (!arquivo || !existsSync(arquivo)) { console.error('Uso: node servir.mjs pagina.html [--nao-abrir]'); process.exit(1); }
const nome = basename(arquivo).replace(/\.html?$/i, '').replace(/[^\w-]/g, '-');
const espera = ms => new Promise(ok => setTimeout(ok, ms));

async function gerarPdf(tema, nivel) {
  const bin = navegador();
  if (!bin) throw new Error('Edge, Chrome ou Chromium não encontrado');
  const dir = mkdtempSync(join(tmpdir(), 'anatomia-pdf-')), saida = join(dir, 'pagina.pdf');
  const p = spawn(bin, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', `--user-data-dir=${join(dir, 'perfil')}`,
    '--no-pdf-header-footer', '--virtual-time-budget=3000', `--print-to-pdf=${saida}`, `http://127.0.0.1:${porta}/?tema=${tema}&nivel=${nivel}&pdf=1`], { stdio: 'ignore' });
  let falha; p.on('error', e => { falha = e; });
  try {
    // O navegador pode encerrar o processo inicial antes de gravar, então esperamos o arquivo estabilizar.
    let antes = -1;
    for (let i = 0; i < 150; i++) {
      await espera(300);
      if (falha) throw falha;
      const t = existsSync(saida) ? statSync(saida).size : 0;
      if (t > 0 && t === antes) return readFileSync(saida);
      antes = t;
    }
    throw new Error('o navegador demorou demais para gerar o PDF');
  } finally {
    p.kill(); await espera(300);
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* pasta temporária ainda em uso */ }
  }
}

let porta = 4173, semVisita = 0, fila = Promise.resolve();
const servidor = createServer(async (req, res) => {
  // Aceita só o próprio endereço local, para outros sites não lerem a página.
  if (![`localhost:${porta}`, `127.0.0.1:${porta}`].includes(req.headers.host)) { res.writeHead(403).end(); return; }
  if (req.method !== 'GET') { res.writeHead(405).end(); return; }
  semVisita = 0;
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/') {
    try { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(readFileSync(arquivo)); }
    catch { res.writeHead(404).end('A página foi movida ou apagada.'); }
  } else if (url.pathname === '/vivo') res.writeHead(204).end();
  else if (url.pathname === '/pdf') {
    const tema = url.searchParams.get('tema') === 'escuro' ? 'escuro' : 'claro';
    const nivel = ['programo', 'outra'].find(n => n === url.searchParams.get('nivel')) || 'iniciante';
    const tarefa = fila.then(() => gerarPdf(tema, nivel)); fila = tarefa.catch(() => {});
    try {
      const pdf = await tarefa;
      res.writeHead(200, { 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="${nome}-${tema}.pdf"`, 'cache-control': 'no-store' }).end(pdf);
    } catch (e) { console.error('PDF: ' + e.message); res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(e.message); }
  } else res.writeHead(404).end();
});

servidor.on('error', e => {
  if (e.code === 'EADDRINUSE' && porta < 4200) { porta++; servidor.listen(porta, '127.0.0.1'); }
  else { console.error(e.message); process.exit(1); }
});
servidor.on('listening', () => {
  const url = `http://localhost:${porta}/`;
  console.log(`Página: ${url}`);
  if (process.argv.includes('--nao-abrir')) return;
  const [c, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  const p = spawn(c, a, { stdio: 'ignore', detached: true, windowsHide: true });
  p.on('error', () => console.log('Abra o endereço acima no navegador.')); p.unref();
});
servidor.listen(porta, '127.0.0.1');

// A página avisa a cada minuto que está aberta. Sem avisos por 30 minutos, o servidor se encerra.
setInterval(() => { if (++semVisita > 30) process.exit(0); }, 60000);
