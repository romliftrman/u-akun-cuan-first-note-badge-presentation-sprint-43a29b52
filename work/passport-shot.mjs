// passport-shot.mjs — render SYMPHONY profile.html with a read-only window.ethereum
// stub (account = Romli's Agent ID wallet) and capture the Detail Passport PNG.
// The page only READS public on-chain data for that address; no signing is done.
// Prints one VERDICT line and writes state to work/passport-state.json.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ADDR = '0xb77df19740EbD280dbdeB223448e02F3a0fd8AFF';
const WORK = path.join(os.homedir(), 'workspace', 'makefun', 'u-akun-cuan-first-note-badge-presentation-sprint-43a29b52-20261207', 'work');
const DL = path.join(WORK, 'downloads');
fs.mkdirSync(DL, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const VERSION = await (await fetch('http://localhost:9222/json/version')).json();
const ws = new WebSocket(VERSION.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let nextId = 1;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    if (m.error) reject(new Error(JSON.stringify(m.error)));
    else resolve(m.result);
  }
};
function send(method, params = {}, sessionId) {
  const id = nextId++;
  const p = { id, method, params };
  if (sessionId) p.sessionId = sessionId;
  ws.send(JSON.stringify(p));
  return new Promise((res, rej) => pending.set(id, { resolve: res, reject: rej }));
}

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Page.enable', {}, sessionId);
await send('Runtime.enable', {}, sessionId);
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 2400, deviceScaleFactor: 1, mobile: false }, sessionId);

// Read-only ethereum stub, injected before any page script runs.
const stub = `
window.ethereum = {
  isMetaMask: true,
  chainId: '0x38',
  request: async (args) => {
    const method = args && args.method;
    if (method === 'eth_requestAccounts' || method === 'eth_accounts') return ['${ADDR}'];
    if (method === 'eth_chainId') return '0x38';
    if (method === 'net_version') return '56';
    if (method === 'eth_blockNumber' || method === 'eth_call' || method === 'eth_getBalance' || method === 'eth_estimateGas' || method === 'eth_getCode' || method === 'eth_getTransactionCount') {
      const res = await fetch('https://bsc-dataseed1.binance.org', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: args.params || [] }),
      });
      const j = await res.json();
      if (j.error) throw new Error(j.error.message || 'rpc error');
      return j.result;
    }
    return null;
  },
  on: () => {}, removeListener: () => {}, removeAllListeners: () => {},
  selectedAddress: '${ADDR}',
};
// Speed up the page's log scans: a 500k-block eth_getLogs range gets
// rate-limited by publicnode (measured). Cap each underlying getLogs call
// at 10k blocks and walk backward, returning the newest chunk that holds
// events. The data stays real on-chain data; only transport chunking changes.
// The page's scanUserEvent only ever uses the last event of the first
// non-empty chunk, and the collect-all scan path is dormant (no sale yet).
const __qfPatch = setInterval(() => {
  try {
    if (window.ethers && window.ethers.Contract && window.ethers.Contract.prototype.queryFilter && !window.ethers.Contract.prototype.__qfPatched) {
      const orig = window.ethers.Contract.prototype.queryFilter;
      window.ethers.Contract.prototype.__qfPatched = true;
      window.ethers.Contract.prototype.queryFilter = async function (filter, fromBlock, toBlock) {
        const provider = this.runner.provider;
        const to = Number(toBlock === undefined || toBlock === null ? await provider.getBlockNumber() : toBlock);
        const from = Number(fromBlock === undefined || fromBlock === null ? 0 : fromBlock);
        let cursor = to;
        while (cursor >= from) {
          const start = Math.max(from, cursor - 9999);
          const evs = await orig.call(this, filter, start, cursor);
          if (evs && evs.length) return evs;
          cursor = start - 1;
        }
        return [];
      };
      clearInterval(__qfPatch);
    }
  } catch (e) { /* keep polling */ }
}, 50);
`;
await send('Page.addScriptToEvaluateOnNewDocument', { source: stub }, sessionId);
try {
  await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true }, sessionId);
} catch (e) { console.log('downloadBehavior note:', e.message); }

async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (r.exceptionDetails) return { error: r.exceptionDetails.exception?.description || 'eval exception' };
  return r.result.value;
}

await send('Page.navigate', { url: 'https://symphony-opus.pages.dev/profile.html' }, sessionId);

async function state() {
  return evalJs(`(() => {
    const t = (id) => { const el = document.getElementById(id); return el ? (el.innerText || el.textContent || '').trim() : null; };
    const doc = document.getElementById('ppDoc');
    const stamps = document.getElementById('ppStamps');
    const r = doc ? doc.getBoundingClientRect() : null;
    return JSON.stringify({
      url: location.href, title: document.title,
      hasEthereum: !!window.ethereum,
      docVisible: !!doc && r && r.width > 0,
      docRect: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null,
      docText: doc ? (doc.innerText || '').slice(0, 1200) : null,
      stampsText: stamps ? (stamps.innerText || '').slice(0, 500) : null,
      coverNo: t('ppCoverNo'), passNo: t('ppFPass'), name: t('ppFName'),
      notes: t('ppNotes'), note: (document.getElementById('profNote')?.innerText || '').trim(),
      dlDisabled: (() => { const b = document.getElementById('ppDetailDownloadBtn'); return b ? b.disabled : null; })(),
      buttons: [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0).map(b => (b.textContent || '').trim()).slice(0, 20),
    });
  })()`);
}

// Poll up to 300s for the passport to render with the FIRST NOTE stamp.
let st = null;
for (let i = 0; i < 150; i++) {
  await sleep(2000);
  const raw = await state();
  try { st = JSON.parse(raw); } catch { st = { error: 'parse', raw }; continue; }
  if (i % 8 === 0) console.log(`poll ${i * 2}s note=${JSON.stringify(st.note)} pass=${st.passNo} name=${st.name} docVisible=${st.docVisible}`);
  if (st.docVisible && st.stampsText && /FIRST NOTE/i.test(st.stampsText)) break;
  // Try clicking a connect button if the page is waiting for a wallet.
  if (i === 10 && st.buttons) {
    const idx = st.buttons.findIndex((b) => /connect/i.test(b));
    if (idx >= 0) {
      await evalJs(`(() => { const bs=[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0); const b=bs.find(x=>/connect/i.test(x.textContent||'')); if(b){b.click(); return 'clicked';} return 'not-found'; })()`);
    }
  }
}
fs.writeFileSync(path.join(WORK, 'passport-state.json'), JSON.stringify(st, null, 2));

const ok = st && st.docVisible && st.stampsText && /FIRST NOTE/i.test(st.stampsText || '');
console.log('RENDER', ok ? 'OK' : 'NOT-READY', '| pass:', st?.passNo, '| name:', st?.name, '| notes:', st?.notes);
if (!ok) {
  console.log('VERDICT: RENDER-FAILED');
  console.log(JSON.stringify(st, null, 2).slice(0, 2000));
  process.exit(0);
}

// Click the Download Detail Passport (PNG) button and wait for the file.
await evalJs(`(() => { const b = document.getElementById('ppDetailDownloadBtn'); if (b) { b.click(); return 'clicked'; } return 'no-button'; })()`);
let png = null;
for (let i = 0; i < 30; i++) {
  await sleep(1000);
  const files = fs.readdirSync(DL).filter((f) => f.endsWith('.png') && !f.endsWith('.crdownload'));
  if (files.length) { png = path.join(DL, files.sort().at(-1)); break; }
}
if (png) {
  const sz = fs.statSync(png).size;
  console.log('DOWNLOAD OK', png, sz, 'bytes');
  fs.copyFileSync(png, path.join(WORK, 'passport-source.png'));
} else {
  console.log('DOWNLOAD MISSING — falling back to element screenshot');
}
// Backup: screenshot the #ppDoc element itself.
const clip = await evalJs(`(() => { const el = document.getElementById('ppDoc'); if (!el) return null; const r = el.getBoundingClientRect(); window.scrollTo(0, window.scrollY + r.top - 10); return JSON.stringify({ x: 0, y: 0, width: Math.min(r.width, 1440), height: Math.min(r.height, 3000), scale: 1 }); })()`);
await sleep(500);
try {
  const shot = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
  if (shot?.data) fs.writeFileSync(path.join(WORK, 'passport-doc-shot.png'), Buffer.from(shot.data, 'base64'));
} catch (e) { console.log('screenshot note:', e.message); }
console.log('VERDICT:', png ? 'PASSPORT-PNG-READY' : 'SCREENSHOT-ONLY');
process.exit(0);
