// Localiza o Edge, Chrome ou Chromium já instalado. Usado pela captura de imagens e pelo PDF.
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function navegador() {
  const e = process.env, c = [];
  if (process.platform === 'win32') {
    for (const base of [e['ProgramFiles(x86)'], e.ProgramFiles, e.LOCALAPPDATA].filter(Boolean))
      c.push(join(base, 'Microsoft/Edge/Application/msedge.exe'), join(base, 'Google/Chrome/Application/chrome.exe'));
  } else if (process.platform === 'darwin') {
    c.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium');
  } else {
    for (const d of (e.PATH || '').split(':')) for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) c.push(join(d, n));
  }
  return c.find(existsSync);
}

const espera = ms => new Promise(ok => setTimeout(ok, ms));

// Abre uma aba num navegador invisível, com perfil temporário próprio
export async function abrirAba() {
  const bin = navegador();
  if (!bin) throw new Error('Edge, Chrome ou Chromium não encontrado');
  const perfil = mkdtempSync(join(tmpdir(), 'anatomia-aba-')), falhas = [];
  const proc = spawn(bin, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
  let ws, seq = 0, sessao, aoCarregar; const pend = new Map();
  const cdp = (method, params = {}) => new Promise((ok, no) => { const id = ++seq; pend.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId: sessao })); });
  const fechar = async () => {
    if (ws?.readyState === 1) cdp('Browser.close').catch(() => {});
    await espera(500); ws?.close(); proc.kill(); await espera(300);
    try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* ainda em uso */ }
  };
  try {
    const portaArq = join(perfil, 'DevToolsActivePort'); let linhas = [];
    for (let i = 0; i < 100 && linhas.length < 2; i++) { await espera(100); if (existsSync(portaArq)) linhas = readFileSync(portaArq, 'utf8').trim().split('\n'); }
    if (linhas.length < 2) throw new Error('o navegador não iniciou');
    ws = new WebSocket(`ws://127.0.0.1:${linhas[0].trim()}${linhas[1].trim()}`);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('sem conexão com o navegador')); });
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); }
      else if (m.method === 'Page.loadEventFired') aoCarregar?.();
      else if (m.method === 'Runtime.exceptionThrown') falhas.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
    sessao = (await cdp('Target.attachToTarget', { targetId, flatten: true })).sessionId;
    await cdp('Page.enable'); await cdp('Runtime.enable');
  } catch (e) { await fechar(); throw e; }
  return {
    cdp, fechar, falhas,
    avaliar: async expression => {
      const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    ir: async url => {
      falhas.length = 0;
      const carregou = new Promise(ok => { aoCarregar = ok; }), nav = await cdp('Page.navigate', { url });
      if (nav.errorText) throw new Error(nav.errorText);
      await Promise.race([carregou, espera(10000).then(() => { throw new Error('a página não carregou'); })]);
    },
  };
}
