// Hasan Fit bot: /start, Telegram Stars subscription, access check for the mini app,
// delivery of the paid part of the app, and login through Telegram for the browser and the APK.
const http = require('http'), crypto = require('crypto'), zlib = require('zlib');
const T = process.env.TELEGRAM_TOKEN;
if (!T) { console.error('TELEGRAM_TOKEN is not set'); process.exit(1); }
const API = `${process.env.TG_API || 'https://api.telegram.org'}/bot${T}/`;
const APP = process.env.APP_URL || 'https://uzkhan9669-ai.github.io/hasan-fit/';
const PRICE = +(process.env.PRICE_STARS || 500);
const FREE_UNTIL = Date.parse(process.env.FREE_UNTIL || '2026-12-17T03:00:00Z'); // free period ended 17 Dec 2026, 08:00 Tashkent: paid from then on
const OWNERS = (process.env.OWNER_IDS || '').split(',').filter(Boolean).map(Number);
const MONTH = 2592000;
const HOOK = '/tg/' + crypto.createHash('sha256').update(T).digest('hex').slice(0, 24);
const INIT_MAX_AGE = (+(process.env.INITDATA_MAX_AGE_H || 24)) * 3600e3; // how old Telegram initData may be
const TOKEN_DAYS = +(process.env.LOGIN_DAYS || 90);                         // how long a browser/APK login lasts
const SKEY = crypto.createHmac('sha256', T).update('hasan-fit-session').digest(); // signs login tokens
const PREMIUM = require('./premium.js');                                    // paid part of the app (generated)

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
    if (!r.ok) throw new Error('getStarTransactions failed');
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

// Telegram WebApp initData: signature and age
function verify(init) {
  try {
    const p = new URLSearchParams(init); const hash = p.get('hash'); p.delete('hash');
    if (!hash) return { error: 'bad_init' };
    const dcs = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
    const key = crypto.createHmac('sha256', 'WebAppData').update(T).digest();
    const want = crypto.createHmac('sha256', key).update(dcs).digest('hex');
    if (want.length !== hash.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(hash))) return { error: 'bad_init' };
    const age = Date.now() - (+p.get('auth_date') || 0) * 1000;
    if (!(age < INIT_MAX_AGE)) return { error: 'stale' };
    const user = JSON.parse(p.get('user') || 'null');
    return user && user.id ? { user } : { error: 'bad_init' };
  } catch { return { error: 'bad_init' }; }
}

// login token for the browser and the APK: "<user id>.<expiry, unix s>.<signature>"
const sign = s => crypto.createHmac('sha256', SKEY).update(s).digest('base64url');
const makeToken = uid => { const s = `${uid}.${Math.floor(Date.now() / 1000) + TOKEN_DAYS * 86400}`; return `${s}.${sign(s)}`; };
function readToken(tok) {
  const m = /^(\d{1,20})\.(\d{1,12})\.([\w-]{43})$/.exec(String(tok || ''));
  if (!m) return null;
  const want = sign(`${m[1]}.${m[2]}`);
  if (!crypto.timingSafeEqual(Buffer.from(want), Buffer.from(m[3]))) return null;
  if (+m[2] * 1000 < Date.now()) return null;
  return { id: +m[1] };
}

async function access({ initData, token }) {
  let user;
  if (initData) { const v = verify(initData); if (v.error) return { access: false, error: v.error }; user = v.user; }
  else if (token) { user = readToken(token); if (!user) return { access: false, error: 'token' }; }
  else return { access: false, need_login: true };
  if (Date.now() < FREE_UNTIL) return { access: true, free: true, until: FREE_UNTIL, code: PREMIUM };
  if (OWNERS.includes(user.id)) return { access: true, owner: true, code: PREMIUM };
  const until = (await paidUsers()).get(user.id) || 0;
  if (until > Date.now()) return { access: true, until, code: PREMIUM };
  const inv = await invoice();
  if (!inv) throw new Error('no invoice link');
  return { access: false, price: PRICE, invoice: inv };
}

// pending logins: the app gets an id, the user confirms it in the bot, the app picks up a token
const pend = new Map();
const LOGIN_TTL = 10 * 60e3;
function sweep() { const now = Date.now(); for (const [k, v] of pend) if (now - v.t > LOGIN_TTL) pend.delete(k); }
let botName = process.env.BOT_USERNAME || '';
async function username() {
  if (!botName) { const r = await tg('getMe'); if (r.ok) botName = r.result.username; }
  if (!botName) throw new Error('no bot username');
  return botName;
}

function send(req, res, code, obj) {
  let body = Buffer.from(JSON.stringify(obj)); const h = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (body.length > 2000 && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body); h['content-encoding'] = 'gzip'; h.vary = 'Accept-Encoding'; }
  res.writeHead(code, h); res.end(body);
}
function readJson(req, cb) {
  let b = ''; req.on('data', c => { b += c; if (b.length > 1e5) req.destroy(); });
  req.on('end', () => { let j; try { j = JSON.parse(b || '{}'); } catch { j = {}; } cb(j && typeof j === 'object' ? j : {}); });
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
  if (req.method === 'POST' && req.url === '/access') {
    return readJson(req, async j => {
      try { send(req, res, 200, await access({ initData: typeof j.initData === 'string' ? j.initData : '', token: typeof j.token === 'string' ? j.token : '' })); }
      catch (e) { console.error(e); send(req, res, 503, { error: 'retry' }); }
    });
  }
  if (req.method === 'POST' && req.url === '/login/start') {
    return readJson(req, async () => {
      try {
        sweep();
        if (pend.size >= 1000) pend.delete(pend.keys().next().value);
        const id = crypto.randomBytes(16).toString('hex');
        const url = `https://t.me/${await username()}?start=login_${id}`;
        pend.set(id, { t: Date.now(), uid: 0 });
        send(req, res, 200, { id, url });
      } catch (e) { console.error(e); send(req, res, 503, { error: 'retry' }); }
    });
  }
  if (req.method === 'POST' && req.url === '/login/poll') {
    return readJson(req, j => {
      sweep(); const p = pend.get(String(j.id || ''));
      if (!p) return send(req, res, 200, { error: 'expired' });
      if (!p.uid) return send(req, res, 200, { wait: true });
      pend.delete(String(j.id)); send(req, res, 200, { token: makeToken(p.uid) });
    });
  }
  res.writeHead(200, { 'content-type': 'text/plain' }); res.end('Hasan Fit bot is running');
}).listen(process.env.PORT || 3000);

const welcome = l => (l === 'uz'
  ? 'Assalomu alaykum! 💪 Hasan Fit — mashg‘ulot, ovqatlanish va qo‘shimchalar bo‘yicha shaxsiy reja.\n\nIlovani ochish uchun pastdagi tugmani bosing.\n\nInstagram: @khasan.fit'
  : 'Привет! 💪 Hasan Fit — личный план тренировок, питания и добавок.\n\nНажми кнопку ниже, чтобы открыть приложение.\n\nInstagram: @khasan.fit');
const LG = {
  uz: { ask: '🔐 Hasan Fit ga kirish\n\nTelefondagi ilova yoki brauzerga kirish uchun pastdagi tugmani bosing. Agar kirishni o‘zingiz boshlamagan bo‘lsangiz, hech narsa bosmang.', btn: '✅ Kirishni tasdiqlash', ok: '✅ Tayyor! Ilovaga qayting.', old: '⌛ Kirish havolasi eskirdi. Ilovada qaytadan boshlang.' },
  ru: { ask: '🔐 Вход в Hasan Fit\n\nНажми кнопку ниже, чтобы войти в приложение на телефоне или в браузере. Если ты не начинал вход сам, ничего не нажимай.', btn: '✅ Подтвердить вход', ok: '✅ Готово! Вернись в приложение.', old: '⌛ Ссылка для входа устарела. Начни вход в приложении ещё раз.' },
};

async function handle(u) {
  if (u.pre_checkout_query) await tg('answerPreCheckoutQuery', { pre_checkout_query_id: u.pre_checkout_query.id, ok: true });
  const q = u.callback_query;
  if (q && /^login:[0-9a-f]{32}$/.test(q.data || '')) {
    const l = LG[(q.from && q.from.language_code) === 'uz' ? 'uz' : 'ru'];
    sweep(); const p = pend.get(q.data.slice(6));
    if (p && !p.uid && q.from && q.from.id) p.uid = q.from.id;
    await tg('answerCallbackQuery', { callback_query_id: q.id });
    if (q.message) await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: p ? l.ok : l.old });
    return;
  }
  const m = u.message; if (!m) return;
  const uz = (m.from && m.from.language_code) === 'uz';
  if (m.successful_payment) {
    cache.t = 0;
    await tg('sendMessage', { chat_id: m.chat.id, text: uz ? '✅ To‘lov qabul qilindi! Hasan Fit 30 kunga ochildi.' : '✅ Оплата прошла! Hasan Fit открыт на 30 дней.' });
  } else if (m.text && m.text.startsWith('/start')) {
    const lm = /^\/start login_([0-9a-f]{32})$/.exec(m.text.trim());
    if (lm && m.chat.type === 'private') {
      const l = LG[uz ? 'uz' : 'ru']; sweep();
      if (!pend.has(lm[1])) return tg('sendMessage', { chat_id: m.chat.id, text: l.old });
      return tg('sendMessage', { chat_id: m.chat.id, text: l.ask, reply_markup: { inline_keyboard: [[{ text: l.btn, callback_data: 'login:' + lm[1] }]] } });
    }
    await tg('sendMessage', { chat_id: m.chat.id, text: welcome(uz ? 'uz' : 'ru'),
      reply_markup: { inline_keyboard: [[{ text: '💪 Hasan Fit', web_app: { url: APP } }]] } });
  }
}

const UPDATES = ['message', 'pre_checkout_query', 'callback_query'];
let offset = 0;
async function poll() {
  try {
    const r = await tg('getUpdates', { offset, timeout: 50, allowed_updates: UPDATES });
    for (const u of r.result || []) { offset = u.update_id + 1; await handle(u); }
  } catch (e) { console.error(e); await new Promise(r => setTimeout(r, 3000)); }
  setImmediate(poll);
}
const PUBLIC = process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_URL;
if (PUBLIC) {
  tg('setWebhook', { url: PUBLIC + HOOK, allowed_updates: UPDATES }).then(r => console.log('webhook', r.ok));
  // Render's free plan sleeps after 15 minutes without requests; a request every 10 minutes keeps it awake
  setInterval(() => { fetch(PUBLIC + '/').catch(() => {}); }, 10 * 60e3).unref();
} else tg('deleteWebhook', {}).finally(poll);
username().catch(() => {});
console.log('Hasan Fit bot started');
