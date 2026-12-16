// Static audit for Lantern Duel single-file build. No deps.
import fs from 'node:fs';
import crypto from 'node:crypto';
const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const test = fs.readFileSync(new URL('./test.mjs', import.meta.url), 'utf8');
let fail = 0;
const ok = (c, n) => { console.log((c ? 'OK  ' : 'FAIL'), n); if (!c) fail++; };
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
console.log('index.html bytes', Buffer.byteLength(html), 'sha256', sha(html));
console.log('test.mjs   bytes', Buffer.byteLength(test), 'sha256', sha(test));
ok(Buffer.byteLength(html) < 200000, 'index.html < 200000B budget');
ok(!/https?:\/\//.test(html), 'no external URLs');
ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(html), 'no network calls');
ok(html.includes('<canvas'), 'canvas present');
for (const s of ['menu','cover','fight','versus','bracket','theatre','draft'])
  ok(html.includes(`sc==='${s}'`) || html.includes(`sc==="${s}"`), 'screen hook: ' + s);
ok(html.includes("location.search.includes('demo')"), 'demo hook');
ok(!/(ghp_|gho_|github_pat_|sk-[A-Za-z0-9]{20,}|BEGIN [A-Z ]*PRIVATE KEY)/.test(html + test), 'no secret patterns');
fs.writeFileSync('audit.json', JSON.stringify({
  indexBytes: Buffer.byteLength(html), indexSha256: sha(html),
  testBytes: Buffer.byteLength(test), testSha256: sha(test), fail,
}, null, 2));
process.exit(fail ? 1 : 0);
