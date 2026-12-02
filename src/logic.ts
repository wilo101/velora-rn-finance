// Pure logic for the VELORA study app. All data is local sample data; nothing here talks to a bank, exchange or AI service.
export type Account = {id: string; name: string; code: string; balance: number; chg: number};
export type Cat = 'Subscription' | 'Food & Drink' | 'Transport' | 'Shopping' | 'Received' | 'Bills & Utilities' | 'Transfer' | 'Top up' | 'Exchange' | 'Mobile top-up';
export type Tx = {id: string; title: string; cat: Cat; amount: number; ts: string; card?: boolean};
export type Contact = {id: string; name: string; initials: string};
export type Tint = 'blue' | 'pink' | 'orange';
export type CardState = {frozen: boolean; limit: number; online: boolean; ordered: boolean; reveal: boolean; tint: Tint};
export type Request = {id: string; contactId: string; amount: number; note: string; ts: string; status: 'pending' | 'paid' | 'cancelled'};
export type Data = {user: {name: string; email: string} | null; seen: boolean; accounts: Account[]; txs: Tx[]; card: CardState; seq: number; requests: Request[]; read: string[]; vcards: VCard[]; favs: string[]; holdings: Record<string, number>};
export type VCard = {id: string; name: string; tint: Tint; last4: string; limit: number; frozen: boolean};
// Sample exchange rates, units per 1 EUR. Invented for this study; not market data.
export const RATES: Record<string, number> = {EUR: 1, USD: 1.08, GBP: 0.85};
export const SYM: Record<string, string> = {EUR: '€', USD: '$', GBP: '£'};
export const CURRENCIES = ['EUR', 'USD', 'GBP'] as const;
export const PROVIDERS = ['Nova Mobile', 'Blue Line', 'Orbit Telecom'] as const; // invented names
export const convert = (n: number, from: string, to: string) => Math.round((n / (RATES[from] ?? 1)) * (RATES[to] ?? 1) * 100) / 100;

export const CONTACTS: Contact[] = [
  {id: 'c1', name: 'John Doe', initials: 'JD'}, {id: 'c2', name: 'Sarah Lee', initials: 'SL'}, {id: 'c3', name: 'Mark Kim', initials: 'MK'}, {id: 'c4', name: 'Anna Smith', initials: 'AS'},
];
export const seed = (): Data => ({
  user: null, seen: false, seq: 100, requests: [], read: [], vcards: [], favs: [], holdings: {btc: 0.01, eth: 0.15, usdt: 300, xrp: 400, usdc: 150, gusd: 100},
  accounts: [
    {id: 'a1', name: 'Main account', code: 'EUR', balance: 3620.3, chg: 1.2},
    {id: 'a2', name: 'Savings', code: 'EUR', balance: 3410, chg: 0.4},
    {id: 'a3', name: 'Travel pot', code: 'EUR', balance: 2210.4, chg: -0.3},
    {id: 'a4', name: 'Rent reserve', code: 'EUR', balance: 1350, chg: 0},
    {id: 'a5', name: 'Cash buffer', code: 'EUR', balance: 655.25, chg: 0},
  ],
  txs: [
    {id: 't1', title: 'Spotify', cat: 'Subscription', amount: -9.99, ts: '2026-10-28T09:12:00', card: true},
    {id: 't2', title: 'Netflix', cat: 'Subscription', amount: -15.99, ts: '2026-10-27T20:30:00', card: true},
    {id: 't3', title: 'Starbucks', cat: 'Food & Drink', amount: -6.5, ts: '2026-10-15T08:10:00', card: true},
    {id: 't4', title: 'Lisa Chen', cat: 'Received', amount: 120, ts: '2026-10-14T18:00:00'},
    {id: 't5', title: 'Uber', cat: 'Transport', amount: -18.2, ts: '2026-10-14T07:45:00', card: true},
    {id: 't6', title: 'Apple Store', cat: 'Shopping', amount: -129, ts: '2026-10-11T12:00:00', card: true},
    {id: 't7', title: 'Blue Bottle Coffee', cat: 'Food & Drink', amount: -6.8, ts: '2026-10-11T09:00:00', card: true},
    {id: 't8', title: 'Electric bill', cat: 'Bills & Utilities', amount: -84.5, ts: '2026-10-05T10:00:00'},
    {id: 't9', title: 'Salary', cat: 'Received', amount: 4500, ts: '2026-10-01T08:00:00'},
  ],
  card: {frozen: false, limit: 3000, online: true, ordered: false, reveal: false, tint: 'blue'},
});
export const total = (a: Account[]) => Math.round(a.reduce((s, x) => s + (x.code === 'EUR' ? x.balance : convert(x.balance, x.code, 'EUR')), 0) * 100) / 100; // in EUR
const r2 = (n: number) => Math.round(n * 100) / 100;
export function fmt(n: number) { // 12745.95 -> {i:'12,745', d:'50'}
  const s = Math.abs(r2(n)).toFixed(2); const [i, d] = s.split('.');
  return {i: i.replace(/\B(?=(\d{3})+(?!\d))/g, ','), d};
}
export const eur = (n: number, sign = false) => { const f = fmt(n); return `${n < 0 ? '-' : sign && n > 0 ? '+' : ''}€${f.i}.${f.d}`; };
export const money = (n: number, code = 'EUR') => { const f = fmt(n); return `${n < 0 ? '-' : ''}${SYM[code] ?? ''}${f.i}.${f.d}`; };
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function when(ts: string, now: Date) {
  const t = new Date(ts); const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const hh = t.getHours() % 12 || 12; const hm = `${hh}:${String(t.getMinutes()).padStart(2, '0')} ${t.getHours() < 12 ? 'AM' : 'PM'}`;
  const y = new Date(now); y.setDate(y.getDate() - 1);
  if (sameDay(t, now)) return `Today, ${hm}`;
  if (sameDay(t, y)) return `Yesterday, ${hm}`;
  return `${MON[t.getMonth()]} ${t.getDate()}, ${t.getFullYear()}`;
}
export type Res<T> = {ok: true; data: Data; value?: T} | {ok: false; error: string};
const parseAmt = (v: string) => { const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? r2(n) : NaN; };
export function validAmount(v: string, max?: number): string | null {
  const n = parseAmt(v); if (!v.trim() || !Number.isFinite(n)) return 'Enter an amount'; if (n <= 0) return 'Amount must be above zero';
  if (/[.,]\d{3,}/.test(v)) return 'Use at most 2 decimals'; if (max !== undefined && n > max) return 'Not enough balance'; return null;
}
const upd = (d: Data, id: string, f: (a: Account) => Account) => d.accounts.map(a => (a.id === id ? f(a) : a));
const mk = (d: Data, title: string, cat: Cat, amount: number, now: Date, card = false): Tx => ({id: `t${d.seq}`, title, cat, amount, ts: now.toISOString().slice(0, 19), card});
export function send(d: Data, contactId: string, accId: string, v: string, now: Date): Res<string> {
  const a = d.accounts.find(x => x.id === accId); const c = CONTACTS.find(x => x.id === contactId);
  if (!a) return {ok: false, error: 'Choose an account'}; if (!c) return {ok: false, error: 'Choose who to send to'};
  const e = validAmount(v, a.balance); if (e) return {ok: false, error: e};
  const n = parseAmt(v);
  return {ok: true, data: {...d, seq: d.seq + 1, accounts: upd(d, accId, x => ({...x, balance: r2(x.balance - n)})), txs: [mk(d, c.name, 'Transfer', -n, now), ...d.txs]}};
}
export function addMoney(d: Data, accId: string, v: string, now: Date): Res<string> {
  const e = validAmount(v); if (e) return {ok: false, error: e}; const n = parseAmt(v); if (n > 5000) return {ok: false, error: 'Sample top-up limit is €5,000'};
  return {ok: true, data: {...d, seq: d.seq + 1, accounts: upd(d, accId, x => ({...x, balance: r2(x.balance + n)})), txs: [mk(d, 'Top up (simulated)', 'Top up', n, now), ...d.txs]}};
}
export function exchange(d: Data, from: string, to: string, v: string, now: Date): Res<string> {
  if (from === to) return {ok: false, error: 'Pick two different accounts'};
  const a = d.accounts.find(x => x.id === from); const b = d.accounts.find(x => x.id === to); if (!a || !b) return {ok: false, error: 'Choose an account'};
  const e = validAmount(v, a.balance); if (e) return {ok: false, error: e}; const n = parseAmt(v); const got = a.code === b.code ? n : convert(n, a.code, b.code);
  if (got <= 0) return {ok: false, error: 'Amount is too small to convert'};
  const accounts = d.accounts.map(x => (x.id === from ? {...x, balance: r2(x.balance - n)} : x.id === to ? {...x, balance: r2(x.balance + got)} : x));
  return {ok: true, data: {...d, seq: d.seq + 1, accounts, txs: [mk(d, a.code === b.code ? 'Transfer between own accounts' : `Exchange ${a.code} to ${b.code}`, 'Exchange', 0, now), ...d.txs]}};
}
export const MAX_ACCOUNTS = 8;
export function openAccount(d: Data, name: string, code: string): Res<string> {
  const nm = name.trim(); if (!nm) return {ok: false, error: 'Give the account a name'}; if (nm.length > 24) return {ok: false, error: 'Name can be at most 24 characters'};
  if (!(code in RATES)) return {ok: false, error: 'Choose a currency'}; if (d.accounts.length >= MAX_ACCOUNTS) return {ok: false, error: `Sample limit is ${MAX_ACCOUNTS} accounts`};
  if (d.accounts.some(x => x.name.toLowerCase() === nm.toLowerCase())) return {ok: false, error: 'An account with that name exists'};
  return {ok: true, data: {...d, seq: d.seq + 1, accounts: [...d.accounts, {id: `a${d.seq}`, name: nm, code, balance: 0, chg: 0}]}};
}
export function requestMoney(d: Data, contactId: string, v: string, note: string, now: Date): Res<string> {
  if (!CONTACTS.some(c => c.id === contactId)) return {ok: false, error: 'Choose who to ask'};
  const e = validAmount(v); if (e) return {ok: false, error: e}; const n = parseAmt(v); if (n > 5000) return {ok: false, error: 'Sample request limit is €5,000'};
  if (note.length > 60) return {ok: false, error: 'Note can be at most 60 characters'};
  return {ok: true, data: {...d, seq: d.seq + 1, requests: [{id: `r${d.seq}`, contactId, amount: n, note: note.trim(), ts: now.toISOString().slice(0, 19), status: 'pending'}, ...d.requests]}};
}
export function cancelRequest(d: Data, id: string): Res<string> {
  const r = d.requests.find(x => x.id === id); if (!r || r.status !== 'pending') return {ok: false, error: 'Only a pending request can be cancelled'};
  return {ok: true, data: {...d, requests: d.requests.map(x => (x.id === id ? {...x, status: 'cancelled' as const} : x))}};
}
// Nobody is asked anything. This lets the user see what a paid request does to the balance.
export function simulatePaid(d: Data, id: string, accId: string, now: Date): Res<string> {
  const r = d.requests.find(x => x.id === id); if (!r || r.status !== 'pending') return {ok: false, error: 'Only a pending request can be paid'};
  const a = d.accounts.find(x => x.id === accId); if (!a) return {ok: false, error: 'Choose an account'}; const c = CONTACTS.find(x => x.id === r.contactId);
  const got = a.code === 'EUR' ? r.amount : convert(r.amount, 'EUR', a.code);
  return {ok: true, data: {...d, seq: d.seq + 1, requests: d.requests.map(x => (x.id === id ? {...x, status: 'paid' as const} : x)), accounts: upd(d, accId, x => ({...x, balance: r2(x.balance + got)})), txs: [mk(d, c?.name ?? 'Contact', 'Received', r.amount, now), ...d.txs]}};
}
export const TOPUP_MIN = 5, TOPUP_MAX = 200;
export function mobileTopUp(d: Data, accId: string, provider: string, phone: string, v: string, now: Date): Res<string> {
  const a = d.accounts.find(x => x.id === accId); if (!a) return {ok: false, error: 'Choose an account'};
  if (!(PROVIDERS as readonly string[]).includes(provider)) return {ok: false, error: 'Choose a provider'};
  const digits = phone.replace(/[\s-]/g, ''); if (!/^\+?\d{8,15}$/.test(digits)) return {ok: false, error: 'Enter 8 to 15 digits'};
  const e = validAmount(v); if (e) return {ok: false, error: e}; const n = parseAmt(v);
  if (n < TOPUP_MIN || n > TOPUP_MAX) return {ok: false, error: `Top-up must be between €${TOPUP_MIN} and €${TOPUP_MAX}`};
  const cost = a.code === 'EUR' ? n : convert(n, 'EUR', a.code); if (cost > a.balance) return {ok: false, error: 'Not enough balance'};
  // Only the last 3 digits are kept in the history line; the number itself is never stored.
  return {ok: true, data: {...d, seq: d.seq + 1, accounts: upd(d, accId, x => ({...x, balance: r2(x.balance - cost)})), txs: [mk(d, `${provider} top-up ••${digits.slice(-3)}`, 'Mobile top-up', -n, now), ...d.txs]}};
}
export type Notice = {id: string; title: string; body: string; ts: string; unread: boolean};
// Built from the local data only. Nothing is pushed or sent.
export function notices(d: Data): Notice[] {
  const out: Omit<Notice, 'unread'>[] = [];
  d.txs.filter(t => t.cat !== 'Exchange').slice(0, 6).forEach(t => out.push({id: `n-${t.id}`, title: t.amount > 0 ? 'Money received' : 'Payment made', body: `${t.title}, ${eur(t.amount, true)}`, ts: t.ts}));
  d.requests.filter(r => r.status === 'pending').forEach(r => out.push({id: `n-${r.id}`, title: 'Request pending', body: `${CONTACTS.find(c => c.id === r.contactId)?.name ?? 'Contact'} was asked for ${eur(r.amount)}`, ts: r.ts}));
  if (d.card.frozen) out.push({id: 'n-frozen', title: 'Card frozen', body: 'Your sample card is frozen. Unfreeze it in Cards.', ts: '9999'});
  return out.sort((a, b) => (a.ts < b.ts ? 1 : -1)).map(n => ({...n, unread: !d.read.includes(n.id)}));
}
export const markAllRead = (d: Data): Data => ({...d, read: Array.from(new Set([...d.read, ...notices(d).map(n => n.id)]))});
export const setCard = (d: Data, p: Partial<CardState>): Data => ({...d, card: {...d.card, ...p, limit: Math.max(500, Math.min(10000, p.limit ?? d.card.limit))}});
export const monthSpent = (txs: Tx[], y: number, m: number, cardOnly = false) => r2(txs.filter(t => t.amount < 0 && new Date(t.ts).getFullYear() === y && new Date(t.ts).getMonth() === m && (!cardOnly || t.card)).reduce((s, t) => s - t.amount, 0));
export const monthNet = (txs: Tx[], y: number, m: number) => r2(txs.filter(t => new Date(t.ts).getFullYear() === y && new Date(t.ts).getMonth() === m && t.cat !== 'Top up').reduce((s, t) => s + t.amount, 0));
// Deterministic sample series for the charts (not market data, not the user's real history).
export function series(n: number, seedv: number, base: number, amp: number) {
  let s = seedv; const out: number[] = []; let v = base;
  for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) % 2147483648; v += ((s / 2147483648) - 0.48) * amp; v = Math.max(base * 0.4, v); out.push(Math.round(v * 100) / 100); }
  return out;
}
export function candles(n: number, seedv: number, base: number) {
  const cl = series(n + 1, seedv, base, base * 0.04); let s = seedv + 7;
  return cl.slice(1).map((c, i) => { s = (s * 1103515245 + 12345) % 2147483648; const w = (s / 2147483648) * base * 0.015; const o = cl[i]; return {o, c, h: Math.max(o, c) + w, l: Math.min(o, c) - w}; });
}
// Scripted helper: answers computed from the local data above, no model, no network.
export const PROMPTS = ['Summarize my spending this month', 'How can I reach my savings goal?', 'Any unusual transactions?', 'Explain my account allocation'] as const;
export function answer(p: string, d: Data, y: number, m: number): string {
  const outs = d.txs.filter(t => t.amount < 0 && new Date(t.ts).getFullYear() === y && new Date(t.ts).getMonth() === m);
  if (p === PROMPTS[0]) {
    if (!outs.length) return 'No spending recorded this month.';
    const by: Record<string, number> = {}; outs.forEach(t => (by[t.cat] = r2((by[t.cat] ?? 0) - t.amount)));
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]); const sum = monthSpent(d.txs, y, m);
    return `You spent ${eur(sum)} this month across ${outs.length} payments. Biggest category: ${top[0][0]} (${eur(top[0][1])}).` + (top[1] ? ` Next: ${top[1][0]} (${eur(top[1][1])}).` : '');
  }
  if (p === PROMPTS[1]) {
    const sav = d.accounts.find(a => a.id === 'a2'); const goal = 5000; const left = r2(goal - (sav?.balance ?? 0));
    return left <= 0 ? `Your Savings account is at its sample goal of ${eur(goal)}.` : `With a sample goal of ${eur(goal)}, Savings needs ${eur(left)} more. Moving ${eur(Math.ceil(left / 4))} a month gets you there in 4 months.`;
  }
  if (p === PROMPTS[2]) {
    const v = outs.map(t => -t.amount).sort((a, b) => a - b); if (v.length < 3) return 'Not enough payments this month to compare.';
    const med = v[Math.floor(v.length / 2)]; const odd = outs.filter(t => -t.amount > med * 5);
    return odd.length ? `Larger than usual (over 5x your median ${eur(med)}): ${odd.map(t => `${t.title} ${eur(-t.amount)}`).join(', ')}.` : 'Nothing stands out against your usual spending.';
  }
  const tot = total(d.accounts); const by = [...d.accounts].sort((a, b) => b.balance - a.balance);
  return `Of ${eur(tot)}, ${by.slice(0, 3).map(a => `${a.name} holds ${Math.round((a.balance / tot) * 100)}%`).join(', ')}.`;
}
export const CATS: Cat[] = ['Shopping', 'Food & Drink', 'Bills & Utilities', 'Transport', 'Subscription'];

export const MAX_VCARDS = 4;
// Sample virtual cards: the 4 digits are made up for display only. No real card number exists.
export function addVCard(d: Data, name: string, tint: Tint, limit: number): Res<string> {
  const nm = name.trim(); if (!nm) return {ok: false, error: 'Give the card a name'}; if (nm.length > 20) return {ok: false, error: 'Name can be at most 20 characters'};
  if (d.vcards.length >= MAX_VCARDS) return {ok: false, error: `Sample limit is ${MAX_VCARDS} virtual cards`}; if (d.vcards.some(c => c.name.toLowerCase() === nm.toLowerCase())) return {ok: false, error: 'A card with that name exists'};
  if (!Number.isFinite(limit) || limit < 50 || limit > 5000) return {ok: false, error: 'Limit must be between €50 and €5,000'};
  return {ok: true, data: {...d, seq: d.seq + 1, vcards: [...d.vcards, {id: `v${d.seq}`, name: nm, tint, last4: String(1000 + ((d.seq * 7919) % 9000)), limit, frozen: false}]}};
}
export function toggleVCard(d: Data, id: string): Res<string> {
  if (!d.vcards.some(c => c.id === id)) return {ok: false, error: 'Card not found'};
  return {ok: true, data: {...d, vcards: d.vcards.map(c => (c.id === id ? {...c, frozen: !c.frozen} : c))}};
}
export function removeVCard(d: Data, id: string): Res<string> {
  if (!d.vcards.some(c => c.id === id)) return {ok: false, error: 'Card not found'};
  return {ok: true, data: {...d, vcards: d.vcards.filter(c => c.id !== id)}};
}
export function toggleFav(d: Data, id: string): Res<string> {
  if (!d.accounts.some(a => a.id === id)) return {ok: false, error: 'Account not found'};
  return {ok: true, data: {...d, favs: d.favs.includes(id) ? d.favs.filter(x => x !== id) : [...d.favs, id]}};
}
export const favFirst = (accs: Account[], favs: string[]) => [...accs].sort((a, b) => Number(favs.includes(b.id)) - Number(favs.includes(a.id)));
export type PayFilter = 'all' | 'in' | 'out' | 'card';
export const filterPayments = (txs: Tx[], f: PayFilter) => txs.filter(t => t.cat !== 'Exchange' && (f === 'all' || (f === 'in' && t.amount > 0) || (f === 'out' && t.amount < 0) || (f === 'card' && !!t.card)));
export function spendingDetail(txs: Tx[], y: number, m: number) {
  const outs = txs.filter(t => t.amount < 0 && new Date(t.ts).getFullYear() === y && new Date(t.ts).getMonth() === m);
  const sum = r2(outs.reduce((a, t) => a - t.amount, 0)); const by: Record<string, number> = {}; outs.forEach(t => (by[t.cat] = r2((by[t.cat] ?? 0) - t.amount)));
  const cats = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([cat, v]) => ({cat, v, pct: sum ? Math.round((v / sum) * 100) : 0}));
  const biggest = [...outs].sort((a, b) => a.amount - b.amount)[0] ?? null;
  return {sum, count: outs.length, cats, biggest, list: [...outs].sort((a, b) => (a.ts < b.ts ? 1 : -1))};
}

// Sample assets. Names follow the reference's asset list; prices, changes and supply figures are invented for this study. Not market data, no trading.
export type Asset = {id: string; name: string; sym: string; price: number; chg: number; cap: number; vol: number; circ: number; supply: number};
export const ASSETS: Asset[] = [
  {id: 'vlra', name: 'VELORA', sym: 'VLRA', price: 128.45, chg: 3.54, cap: 12846775210, vol: 892114320, circ: 9.62e9, supply: 10e9},
  {id: 'btc', name: 'Bitcoin', sym: 'BTC', price: 42000, chg: 0.35, cap: 820e9, vol: 24e9, circ: 19.5e6, supply: 21e6},
  {id: 'eth', name: 'Ether', sym: 'ETH', price: 2200, chg: -0.6, cap: 264e9, vol: 11e9, circ: 120e6, supply: 120e6},
  {id: 'usdt', name: 'Tether', sym: 'USDT', price: 1, chg: -0.02, cap: 91e9, vol: 40e9, circ: 91e9, supply: 91e9},
  {id: 'xrp', name: 'XRP', sym: 'XRP', price: 0.5, chg: 0.8, cap: 27e9, vol: 1.2e9, circ: 54e9, supply: 100e9},
  {id: 'usdc', name: 'USD Coin', sym: 'USDC', price: 1, chg: 0.01, cap: 25e9, vol: 5e9, circ: 25e9, supply: 25e9},
  {id: 'gusd', name: 'Gemini dollar', sym: 'GUSD', price: 1, chg: 0, cap: 0.5e9, vol: 0.02e9, circ: 0.5e9, supply: 0.5e9},
];
export const holdingOf = (d: Data, id: string) => (d.holdings ?? {})[id] ?? 0;
export const assetValue = (d: Data, a: Asset) => r2(holdingOf(d, a.id) * a.price);
export const assetsTotal = (d: Data) => r2(ASSETS.reduce((s, a) => s + assetValue(d, a), 0));
export const netWorth = (d: Data) => r2(total(d.accounts) + assetsTotal(d));
export const MAX_BUY = 5000, MIN_BUY = 5;
export function buyAsset(d: Data, accId: string, assetId: string, v: string, now: Date): Res<string> {
  const as = ASSETS.find(x => x.id === assetId); const a = d.accounts.find(x => x.id === accId); if (!as) return {ok: false, error: 'Choose an asset'}; if (!a) return {ok: false, error: 'Choose an account to pay from'};
  if (a.code !== 'EUR') return {ok: false, error: 'Pay from a EUR account in this sample'};
  const n = parseAmt(v); if (!Number.isFinite(n) || n <= 0) return {ok: false, error: 'Enter an amount'}; if (n < MIN_BUY) return {ok: false, error: `Sample minimum is €${MIN_BUY}`}; if (n > MAX_BUY) return {ok: false, error: `Sample maximum is €${MAX_BUY.toLocaleString('en-US')}`};
  if (n > a.balance) return {ok: false, error: 'Not enough balance in that account'};
  const units = Math.round((n / as.price) * 1e6) / 1e6; if (units <= 0) return {ok: false, error: 'Amount is too small'};
  return {ok: true, data: {...d, seq: d.seq + 1, accounts: upd(d, accId, x => ({...x, balance: r2(x.balance - n)})), holdings: {...(d.holdings ?? {}), [assetId]: Math.round((holdingOf(d, assetId) + units) * 1e6) / 1e6}, txs: [mk(d, `Bought ${as.sym} (sample)`, 'Exchange', 0, now), ...d.txs]}, value: `${units}`};
}

// Loads saved data. Saves made before assets existed have no holdings: they keep their balances and start with no holdings, so the sample allocation is never added on top of money they already have.
export function migrate(o: Partial<Data>): Data {
  const n: Data = {...seed(), ...(o as Data)};
  if (!o.holdings || typeof o.holdings !== 'object') n.holdings = {};
  return n;
}
