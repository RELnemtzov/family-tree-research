// Search the National Library of Israel's historical newspapers (Historical Jewish Press) and read articles.
// The site blocks plain scripts, so this runs inside an own tab of the user's Chrome (remote debugging, CDP_PORT, default 9222).
// usage:
//   node nli_press.mjs search "<query>" ["<query>" ...]    -> for each query: hit count, then id | date | title
//   node nli_press.mjs text "<needle>" <id> [<id> ...]     -> article text around the needle (ids from search)
// Article page for a hit: https://www.nli.org.il/he/newspapers/?a=d&d=<id>   (cite this URL)
// Tips: Hebrew queries work best; search "surname firstname" and "firstname surname"; quotes give exact phrases.
const port = process.env.CDP_PORT || '9222';
const base = `http://127.0.0.1:${port}`;
const [cmd, ...args] = process.argv.slice(2);
if (!['search', 'text'].includes(cmd) || !args.length) { console.log('usage: node nli_press.mjs search "<q>"... | text "<needle>" <id>...'); process.exit(2); }

const tab = await (await fetch(base + '/json/new?' + encodeURIComponent('https://www.nli.org.il/he/newspapers/'), { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pend = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
await new Promise(r => setTimeout(r, 8000)); // let the site's bot check pass

const fetchXml = url => ev(`(async()=>{for(let k=0;k<4;k++){const r=await fetch(${JSON.stringify(url)}); const t=await r.text(); if(t.includes('VeridianXMLResponse')) return t; await new Promise(r=>setTimeout(r,3000));} return 'FAILED';})()`);

if (cmd === 'search') {
  for (const q of args) {
    const url = '/he/newspapers/?a=q&hs=1&r=1&results=1&txq=' + encodeURIComponent(q) + '&e=-------he-20--1--img-txIN%7ctxTI--------------1&f=XML';
    const out = await fetchXml(url);
    if (out === 'FAILED') { console.log('### ' + q + '\nFAILED (open the tab and check for a bot check: ' + tab.id + ')'); continue; }
    const n = (out.match(/<TotalNumberOfSearchResults>(\d+)/) || [])[1];
    const rows = [...out.matchAll(/<LogicalSectionID>([^<]+)<\/LogicalSectionID>[\s\S]*?<LogicalSectionTitle>([\s\S]*?)<\/LogicalSectionTitle>[\s\S]*?<DocumentDate>([^<]*)<\/DocumentDate>/g)]
      .map(m => m[1] + ' | ' + m[3] + ' | ' + m[2].replace(/\s+/g, ' ').slice(0, 90));
    console.log('### ' + q + '  (' + n + ' hits; first 20)\n' + rows.join('\n'));
  }
} else {
  const [needle, ...ids] = args;
  for (const d of ids) {
    const t = await ev(`(async()=>{const r=await fetch(${JSON.stringify('/he/newspapers/?a=d&d=' + d + '&f=XML')}); const t=await r.text(); if(!t.includes('VeridianXMLResponse')) return 'FAILED'; const x=new DOMParser().parseFromString(t,'text/xml'); return [...x.querySelectorAll('LogicalSectionTextHTML, PageTextHTML')].map(e=>e.textContent).join(' ').replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');})()`);
    const i = t.indexOf(needle);
    console.log('### ' + d + '  https://www.nli.org.il/he/newspapers/?a=d&d=' + d + '\n' + (i >= 0 ? t.slice(Math.max(0, i - 500), i + 500) : '(needle not found) ' + t.slice(0, 600)) + '\n');
  }
}
await fetch(base + '/json/close/' + tab.id); ws.close(); process.exit(0);
