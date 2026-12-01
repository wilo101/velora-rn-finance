// Sample data and logic for the VELORA web dashboard study. All figures are invented sample data.
export const USER = 'Alex';
export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const CASHFLOW = [3100,3600,3300,4200,3900,5200,4800,6100,5600,7400,9560,8240];
export const SPENDING = [820,940,760,1100,990,1320,1180,1405,1260,1390,1248.5,0];
export const SPEND_LIMIT = 12000;
export const SPEND_THIS_MONTH = 1248.5;
export const START_TX = [
  {id:'t1',name:'Spotify',cat:'Subscription',amt:-9.99,date:'2026-10-28'},
  {id:'t2',name:'Netflix',cat:'Subscription',amt:-15.99,date:'2026-10-27'},
  {id:'t3',name:'Starbucks',cat:'Food & Drink',amt:-6.5,date:'2026-10-26'},
  {id:'t4',name:'Lisa Chen',cat:'Received',amt:120,date:'2026-10-25'},
  {id:'t5',name:'Uber',cat:'Transport',amt:-18.2,date:'2026-10-24'},
  {id:'t6',name:'Apple Store',cat:'Shopping',amt:-129,date:'2026-10-22'},
  {id:'t7',name:'Electric bill',cat:'Bills & Utilities',amt:-84.5,date:'2026-10-20'},
  {id:'t8',name:'Salary',cat:'Income',amt:2450,date:'2026-10-01'},
];
export const START_BALANCE = 12480.5;
export const eur = n => (n < 0 ? '-' : '') + '€' + Math.abs(n).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
export const totals = txs => ({
  income: txs.filter(t => t.amt > 0).reduce((a, t) => a + t.amt, 0),
  spent: -txs.filter(t => t.amt < 0).reduce((a, t) => a + t.amt, 0),
});
export function send(state, name, amount) {
  const a = Math.round(Number(amount) * 100) / 100;
  if (!name || !name.trim()) return {error: 'Enter who to send to.'};
  if (!(a > 0)) return {error: 'Enter an amount above 0.'};
  if (a > state.balance) return {error: 'Amount is more than your balance.'};
  const id = 't' + (state.txs.length + 1) + '-' + a;
  return {state: {...state, balance: Math.round((state.balance - a) * 100) / 100, txs: [{id, name: name.trim(), cat: 'Sent', amt: -a, date: '2026-10-29'}, ...state.txs]}};
}
export function filterTx(txs, q, cat) {
  const s = (q || '').toLowerCase();
  return txs.filter(t => (!cat || cat === 'All' || t.cat === cat) && (!s || t.name.toLowerCase().includes(s) || t.cat.toLowerCase().includes(s)));
}
export function toCSV(txs) {
  const esc = v => '"' + String(v).replace(/"/g, '""') + '"';
  return ['date,name,category,amount_eur', ...txs.map(t => [t.date, t.name, t.cat, t.amt.toFixed(2)].map(esc).join(','))].join('\n');
}
export function linePath(vals, w, h, pad = 8) {
  const mx = Math.max(...vals), mn = Math.min(...vals);
  return vals.map((v, i) => [pad + (i * (w - 2 * pad)) / (vals.length - 1), h - pad - ((v - mn) / (mx - mn || 1)) * (h - 2 * pad)]);
}
