#!/usr/bin/env node
// Splits the full app page (src/app.html) into:
//   www/index.html    - public page: language, days, profile form and the subscription gate
//   server/premium.js - paid part (workouts, nutrition, supplements, pharmacology, 3D figures),
//                       sent by the bot server only to users with access.
// The 3D figure code is taken from fig3.js, so fixes there survive a re-sync.
// Usage: node tools/split.js   (run from the repo root; sync.sh runs it for you)
'use strict';
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, '..', p);
const html = fs.readFileSync(R('src/app.html'), 'utf8');
const fig = fs.readFileSync(R('fig3.js'), 'utf8').trim();
const gate = fs.readFileSync(R('gate.js'), 'utf8').trim();

const OPEN = '<script>\n{\n', CLOSE = '\n}\n</script>';
const a = html.indexOf(OPEN), b = html.lastIndexOf(CLOSE);
if (a < 0 || b < a) throw new Error('main script block not found');
const head = html.slice(0, a), tail = html.slice(b + CLOSE.length);
let body = html.slice(a + OPEN.length, b);

// 1) swap the figure code for fig3.js
const vi = body.indexOf('\nconst VAR=');
if (vi < 0) throw new Error('const VAR= not found');
body = fig + '\n' + body.slice(vi + 1);

// 2) group top-level statements (each starts at column 0 with one of these words)
const START = /^(const |let |var |function |try\{|\/\*)/;
const groups = [];
for (const line of body.split('\n')) {
  if (START.test(line) || !groups.length) groups.push([line]);
  else groups[groups.length - 1].push(line);
}
const text = g => g.join('\n');
const nameOf = g => { const m = /^(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/.exec(g[0]); return m ? m[1] : (g[0].startsWith('try{') ? 'try' : g[0].startsWith('/*') ? 'comment' : '?'); };

// statements the free part needs; everything else is paid
const PUBLIC = new Set(['T', 'ICO', 'now', 'S', 'try', 'save', 'app', 'still', 'raf', 'seg', 'cr', 'SP', 'render']);
const pub = [], prem = [];
let tGroup = null, sawRender = false;
for (const g of groups) {
  const n = nameOf(g);
  if (sawRender) { pub.push(text(g)); continue; }      // render() and the event listeners after it
  if (n === 'render') { sawRender = true; pub.push(text(g)); continue; }
  if (n === 'T') { tGroup = text(g); continue; }
  if (n === 'yaw') { prem.push(text(g)); continue; }   // figure globals
  if (n === 'comment') { if (g.some(l => l.trim() && !/^\s*(\/\/|\/\*|\*)/.test(l))) throw new Error('code after a comment: ' + g[0]); prem.push(text(g)); continue; }
  (PUBLIC.has(n) ? pub : prem).push(text(g));
}
if (!tGroup) throw new Error('T not found');

// 3) split the texts: public keys stay on the page, the rest goes to the server
const TPUB = ['lead', 'feat', 'note', 'bot', 'title', 'w', 'h', 'a', 'sex', 'm', 'f', 'lvl', 'lb', 'lp', 'phQ', 'no2', 'yes2', 'takeQ', 'no', 'yes', 'spn', 'goal', 'g1', 'g2', 'g3', 'go', 'daysT', 'daysH', 'days', 'next', 'pw', 'nav', 'back'];
const T = new Function(tGroup + ';return T')();
const ser = v => typeof v === 'function' ? v.toString()
  : Array.isArray(v) ? '[' + v.map(ser).join(',') + ']'
  : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ':' + ser(x)).join(',') + '}'
  : JSON.stringify(v);
const pick = (o, keep) => '{' + Object.keys(o).filter(k => keep(k)).map(k => JSON.stringify(k) + ':' + ser(o[k])).join(',') + '}';
for (const L of ['uz', 'ru']) for (const k of TPUB) if (!(k in T[L])) throw new Error('missing text ' + L + '.' + k);
const tPub = 'const T={uz:' + pick(T.uz, k => TPUB.includes(k)) + ',\nru:' + pick(T.ru, k => TPUB.includes(k)) + '};';
const tPrem = 'Object.assign(T.uz,' + pick(T.uz, k => !TPUB.includes(k)) + ');\nObject.assign(T.ru,' + pick(T.ru, k => !TPUB.includes(k)) + ');';

// 4) paid code: rename views/animate and plug them into the page when it runs
let premCode = prem.join('\n');
const sub = (s, from, to) => { const n = s.split(from).length - 1; if (n !== 1) throw new Error(`"${from}" found ${n} times`); return s.replace(from, to); };
premCode = sub(premCode, 'const views=[', 'const VIEWS=[');
premCode = sub(premCode, 'function animate(k){', 'function animate3(k){');
// finger drag turns the figure the same way the finger moves
premCode = sub(premCode, 'yaw=dragYaw+(ev.clientX-dragX)', 'yaw=dragYaw-(ev.clientX-dragX)');
// let the page scroll up and down over the figure; sideways drags turn it
premCode = sub(premCode, 'style="touch-action:none;cursor:grab"', 'style="touch-action:pan-y;cursor:grab"');
premCode = tPrem + '\n' + premCode + '\nviews.length=0;views.push(...VIEWS);animate=animate3;';
new Function('T', 'S', 'views', 'animate', premCode); // syntax check only

// 5) public page: empty views until the server sends the paid part
let pubCode = pub.join('\n');
pubCode = sub(pubCode, 'const app=document.getElementById', 'const views=[];let animate=()=>{};\nconst app=document.getElementById');
pubCode = sub(pubCode, '${views[S.tab](t)}', '${views.length?views[S.tab](t):(window.HFgate?HFgate(t):"")}');
pubCode = sub(pubCode, '    nav.hidden=false;', '    nav.hidden=!views.length;');
pubCode = sub(pubCode, '\nrender();', '\nwindow.HF={run:c=>{eval(c);render()},render:()=>render(),lang:()=>S.lang,view:()=>S.view};\nrender();');
pubCode = tPub + '\n' + pubCode;
new Function(pubCode.replace(/document|localStorage|matchMedia/g, 'x')); // syntax check only

const page = head + OPEN + pubCode + CLOSE + '\n<script>' + gate + '</script>\n'
  + '<script>if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(function(){})</script></body></html>\n';
fs.writeFileSync(R('www/index.html'), page);
fs.writeFileSync(R('server/premium.js'), '// Generated by tools/split.js from src/app.html and fig3.js. Do not edit by hand.\nmodule.exports=' + JSON.stringify(premCode) + ';\n');
console.log('www/index.html', page.length, 'bytes; server/premium.js', premCode.length, 'bytes');
