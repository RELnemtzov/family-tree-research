// Work in your own tabs of the user's logged-in Chrome (started with remote debugging), never in theirs.
// usage:
//   node browser_tab.mjs open <url>             -> opens a new tab, prints its id
//   node browser_tab.mjs read <tabId> [chars]   -> title, url, visible text (default 4000 chars), captcha flag
//   node browser_tab.mjs eval <tabId> <js>      -> runs an expression in the page (e.g. a fetch() of a search API) and prints the result
//   node browser_tab.mjs close <tabId>
//   node browser_tab.mjs list                   -> tabs this script can see
// Port: CDP_PORT (default 9222). If a page shows a CAPTCHA, the tab is left open and logged to NEEDS_TICK.txt
// for the user to tick; never try to solve it.
import fs from 'node:fs';

const port = process.env.CDP_PORT || '9222';
const base = `http://127.0.0.1:${port}`;
const [cmd, a1, ...rest] = process.argv.slice(2);

async function connect(id) {
  const list = await (await fetch(base + '/json/list')).json();
  const t = list.find(x => x.id === id);
  if (!t) throw new Error('no tab ' + id);
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let n = 0; const pend = new Map();
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
  const ev = expr => new Promise(r => { const i = ++n; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true, awaitPromise: true } })); })
    .then(m => m.result?.result?.value ?? m.result?.exceptionDetails?.exception?.description);
  return { ws, ev };
}

const CAPTCHA = `(() => {
  const t = document.body ? document.body.innerText.slice(0, 3000).toLowerCase() : '';
  const f = [...document.querySelectorAll('iframe')].map(x => x.src).join(' ');
  return /recaptcha|hcaptcha|turnstile|challenges\\.cloudflare/.test(f) || /not a robot|verify you are human|unusual traffic|checking your browser/.test(t);
})()`;

try {
  if (cmd === 'open') {
    const t = await (await fetch(base + '/json/new?' + encodeURIComponent(a1), { method: 'PUT' })).json();
    console.log(t.id);
  } else if (cmd === 'read') {
    const { ws, ev } = await connect(a1);
    const chars = Number(rest[0] || 4000);
    const out = await ev(`JSON.stringify({ title: document.title, url: location.href, captcha: ${CAPTCHA}, text: (document.body ? document.body.innerText : '').slice(0, ${chars}) })`);
    const o = JSON.parse(out);
    if (o.captcha) {
      fs.appendFileSync('NEEDS_TICK.txt', `${new Date().toISOString()}\t${a1}\t${o.url}\n`);
      console.log('CAPTCHA on this page: left open and logged to NEEDS_TICK.txt; ask the user to tick it, then read again.');
    }
    console.log(JSON.stringify(o, null, 1));
    ws.close();
  } else if (cmd === 'eval') {
    const { ws, ev } = await connect(a1);
    const v = await ev(rest.join(' '));
    console.log(typeof v === 'string' ? v : JSON.stringify(v, null, 1));
    ws.close();
  } else if (cmd === 'close') {
    await fetch(base + '/json/close/' + a1);
  } else if (cmd === 'list') {
    const list = await (await fetch(base + '/json/list')).json();
    list.filter(t => t.type === 'page').forEach(t => console.log(t.id, t.url.slice(0, 100)));
  } else {
    console.log('usage: node browser_tab.mjs open <url> | read <tabId> [chars] | eval <tabId> <js> | close <tabId> | list');
    process.exit(2);
  }
} catch (e) {
  console.error(String(e.message || e));
  if (String(e).includes('fetch failed')) console.error(`Nothing is listening on port ${port}. See references/browser.md for starting Chrome with remote debugging.`);
  process.exit(1);
}
process.exit(0);
