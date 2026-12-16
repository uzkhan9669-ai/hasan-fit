// Hasan Fit bot: /start, Telegram Stars subscription, access check for the mini app.
const http = require('http'), crypto = require('crypto');
const T = process.env.TELEGRAM_TOKEN;
if (!T) { console.error('TELEGRAM_TOKEN is not set'); process.exit(1); }
const API = `https://api.telegram.org/bot${T}/`;
const APP = process.env.APP_URL || 'https://uzkhan9669-ai.github.io/hasan-fit/';
const PRICE = +(process.env.PRICE_STARS || 500);
const FREE_UNTIL = Date.parse(process.env.FREE_UNTIL || '2026-12-31T19:00:00Z'); // 1 Jan 2027 00:00 Tashkent
const OWNERS = (process.env.OWNER_IDS || '').split(',').filter(Boolean).map(Number);
const MONTH = 2592000;
const HOOK = '/tg/' + crypto.createHash('sha256').update(T).digest('hex').slice(0, 24);

const tg = (m, b) => fetch(API + m, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b || {}) }).then(r => r.json());

let link = null;
async function invoice() {
  if (link) return link;
  const r = await tg('createInvoiceLink', {
    title: 'Hasan Fit Premium', payload: 'premium-30d', currency: 'XTR',
    description: 'Hasan Fit — 30 kun / 30 дней: mashg‘ulot, ovqatlanish, qo‘shimchalar · тренировки, питание, добавки',
    prices: [{ label: '30 days', amount: PRICE }], subscription_period: MONTH,
  });
  if (r.ok) link = r.result; else console.error('createInvoiceLink', r);
  return link;
}

let cache = { t: 0, paid: new Map() };
async function paidUsers() {
  if (Date.now() - cache.t < 60000) return cache.paid;
  const m = new Map();
  for (let off = 0; off < 5000; off += 100) {
    const r = await tg('getStarTransactions', { offset: off, limit: 100 });
    const tx = (r.result && r.result.transactions) || [];
    for (const x of tx) {
      const s = x.source;
      if (s && s.type === 'user' && s.user) {
        const until = (x.date + (s.subscription_period || MONTH)) * 1000;
        m.set(s.user.id, Math.max(m.get(s.user.id) || 0, until));
      }
    }
    if (tx.length < 100) break;
  }
  cache = { t: Date.now(), paid: m };
  return m;
}

function verify(init) {
  try {
    const p = new URLSearchParams(init); const hash = p.get('hash'); p.delete('hash');
    const dcs = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
    const key = crypto.createHmac('sha256', 'WebAppData').update(T).digest();
    if (crypto.createHmac('sha256', key).update(dcs).digest('hex') !== hash) return null;
    return JSON.parse(p.get('user') || 'null');
  } catch { return null; }
}

async function access(init) {
  const user = verify(init);
  if (!user) return { access: false, error: 'bad_init' };
  if (Date.now() < FREE_UNTIL) return { access: true, free: true, until: FREE_UNTIL };
  if (OWNERS.includes(user.id)) return { access: true, owner: true };
  const until = (await paidUsers()).get(user.id) || 0;
  if (until > Date.now()) return { access: true, until };
  return { access: false, price: PRICE, invoice: await invoice() };
}

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.url === HOOK && req.method === 'POST') {
    let b = ''; req.on('data', c => { b += c; });
    req.on('end', async () => { res.writeHead(200); res.end('ok'); try { await handle(JSON.parse(b)); } catch (e) { console.error(e); } });
    return;
  }
  if (req.url === '/access' && req.method === 'POST') {
    let b = ''; req.on('data', c => { b += c; if (b.length > 1e5) req.destroy(); });
    req.on('end', async () => {
      try { const { initData } = JSON.parse(b || '{}'); const out = await access(initData || '');
        res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(out));
      } catch (e) { console.error(e); res.writeHead(500); res.end('{}'); }
    });
    return;
  }
  res.writeHead(200, { 'content-type': 'text/plain' }); res.end('Hasan Fit bot is running');
}).listen(process.env.PORT || 3000);

const welcome = l => (l === 'uz'
  ? 'Assalomu alaykum! 💪 Hasan Fit — mashg‘ulot, ovqatlanish va qo‘shimchalar bo‘yicha shaxsiy reja.\n\nIlovani ochish uchun pastdagi tugmani bosing.\n\nInstagram: @khasan.fit'
  : 'Привет! 💪 Hasan Fit — личный план тренировок, питания и добавок.\n\nНажми кнопку ниже, чтобы открыть приложение.\n\nInstagram: @khasan.fit');

async function handle(u) {
      if (u.pre_checkout_query) await tg('answerPreCheckoutQuery', { pre_checkout_query_id: u.pre_checkout_query.id, ok: true });
      const m = u.message; if (!m) return;
      const uz = (m.from && m.from.language_code) === 'uz';
      if (m.successful_payment) {
        cache.t = 0;
        await tg('sendMessage', { chat_id: m.chat.id, text: uz ? '✅ To‘lov qabul qilindi! Hasan Fit 30 kunga ochildi.' : '✅ Оплата прошла! Hasan Fit открыт на 30 дней.' });
      } else if (m.text && m.text.startsWith('/start')) {
        await tg('sendMessage', { chat_id: m.chat.id, text: welcome(uz ? 'uz' : 'ru'),
          reply_markup: { inline_keyboard: [[{ text: '💪 Hasan Fit', web_app: { url: APP } }]] } });
      }
}

let offset = 0;
async function poll() {
  try {
    const r = await tg('getUpdates', { offset, timeout: 50, allowed_updates: ['message', 'pre_checkout_query'] });
    for (const u of r.result || []) { offset = u.update_id + 1; await handle(u); }
  } catch (e) { console.error(e); await new Promise(r => setTimeout(r, 3000)); }
  setImmediate(poll);
}
const PUBLIC = process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_URL;
if (PUBLIC) tg('setWebhook', { url: PUBLIC + HOOK, allowed_updates: ['message', 'pre_checkout_query'] }).then(r => console.log('webhook', r.ok));
else tg('deleteWebhook', {}).finally(poll);
console.log('Hasan Fit bot started');
