import {migrate, buyAsset, netWorth, assetsTotal, holdingOf, ASSETS, addVCard, removeVCard, toggleVCard, toggleFav, favFirst, filterPayments, spendingDetail, cancelRequest, convert, markAllRead, mobileTopUp, notices, openAccount, requestMoney, simulatePaid, addMoney, answer, CONTACTS, eur, exchange, fmt, monthNet, monthSpent, PROMPTS, seed, send, setCard, total, validAmount, when} from '../src/logic';
const NOW = new Date('2026-10-28T09:41:00');
describe('money logic', () => {
  it('seed total is 12,745.95', () => { expect(netWorth(seed())).toBe(12745.95); expect(fmt(12745.95)).toEqual({i: '12,745', d: '95'}); expect(eur(-6.5)).toBe('-€6.50'); expect(eur(4569.32, true)).toBe('+€4,569.32'); });
  it('validates amounts', () => { expect(validAmount('')).toBe('Enter an amount'); expect(validAmount('abc')).toBe('Enter an amount'); expect(validAmount('0')).toBe('Amount must be above zero'); expect(validAmount('1.234')).toBe('Use at most 2 decimals'); expect(validAmount('99999', 100)).toBe('Not enough balance'); expect(validAmount('12,5', 100)).toBeNull(); });
  it('send moves money and records a transaction', () => {
    const r = send(seed(), 'c1', 'a1', '20.50', NOW); if (!r.ok) throw new Error(r.error);
    expect(r.data.accounts[0].balance).toBe(3599.8); expect(r.data.txs[0]).toMatchObject({title: 'John Doe', amount: -20.5, cat: 'Transfer'}); expect(total(r.data.accounts)).toBe(11225.45);
  });
  it('send rejects bad input and overdraft', () => {
    expect(send(seed(), '', 'a1', '5', NOW)).toEqual({ok: false, error: 'Choose who to send to'});
    expect(send(seed(), CONTACTS[0].id, 'a1', '999999', NOW)).toEqual({ok: false, error: 'Not enough balance'});
    expect(send(seed(), CONTACTS[0].id, 'zz', '5', NOW)).toEqual({ok: false, error: 'Choose an account'});
  });
  it('add money is capped and exchange keeps the total', () => {
    expect(addMoney(seed(), 'a1', '6000', NOW)).toEqual({ok: false, error: 'Sample top-up limit is €5,000'});
    const a = addMoney(seed(), 'a2', '100', NOW); if (!a.ok) throw new Error(a.error); expect(a.data.accounts[1].balance).toBe(3510);
    const e = exchange(seed(), 'a1', 'a2', '100', NOW); if (!e.ok) throw new Error(e.error); expect(total(e.data.accounts)).toBe(11245.95); expect(e.data.accounts[0].balance).toBe(3520.3);
    expect(exchange(seed(), 'a1', 'a1', '5', NOW)).toEqual({ok: false, error: 'Pick two different accounts'});
  });
  it('card controls clamp the limit', () => { const d = setCard(seed(), {limit: 100}); expect(d.card.limit).toBe(500); expect(setCard(seed(), {frozen: true}).card.frozen).toBe(true); expect(setCard(seed(), {limit: 99999}).card.limit).toBe(10000); });
  it('month totals', () => { const d = seed(); expect(monthSpent(d.txs, 2026, 9)).toBe(270.98); expect(monthSpent(d.txs, 2026, 9, true)).toBe(186.48); expect(monthNet(d.txs, 2026, 9)).toBe(4349.02); });
  it('formats times', () => { expect(when('2026-10-28T09:12:00', NOW)).toBe('Today, 9:12 AM'); expect(when('2026-10-27T20:30:00', NOW)).toBe('Yesterday, 8:30 PM'); expect(when('2026-10-15T08:10:00', NOW)).toBe('Oct 15, 2026'); });
  it('helper answers come from the data', () => {
    const d = seed(); expect(answer(PROMPTS[0], d, 2026, 9)).toContain('€270.98'); expect(answer(PROMPTS[0], d, 2026, 9)).toContain('Shopping');
    expect(answer(PROMPTS[1], d, 2026, 9)).toContain('€1,590.00'); expect(answer(PROMPTS[2], d, 2026, 9)).toContain('Apple Store'); expect(answer(PROMPTS[3], d, 2026, 9)).toContain('Main account holds 32%');
    expect(answer(PROMPTS[0], d, 2025, 1)).toBe('No spending recorded this month.');
  });
});

describe('new logic', () => {
  const NOW2 = new Date('2026-10-28T09:41:00');
  it('opens accounts, converts at sample rates and keeps the EUR total', () => {
    const o = openAccount(seed(), 'Holiday', 'USD'); if (!o.ok) throw new Error(o.error); expect(o.data.accounts).toHaveLength(6);
    expect(openAccount(o.data, 'holiday', 'EUR')).toEqual({ok: false, error: 'An account with that name exists'}); expect(openAccount(seed(), '', 'EUR').ok).toBe(false); expect(openAccount(seed(), 'X', 'JPY').ok).toBe(false);
    expect(convert(100, 'EUR', 'USD')).toBe(108); expect(convert(108, 'USD', 'EUR')).toBe(100);
    const id = o.data.accounts[5].id; const e = exchange(o.data, 'a1', id, '100', NOW2); if (!e.ok) throw new Error(e.error);
    expect(e.data.accounts[5].balance).toBe(108); expect(e.data.accounts[0].balance).toBe(3520.3); expect(total(e.data.accounts)).toBe(11245.95);
  });
  it('requests: validate, cancel, simulate paid', () => {
    expect(requestMoney(seed(), 'zz', '5', '', NOW2).ok).toBe(false); expect(requestMoney(seed(), 'c1', '0', '', NOW2).ok).toBe(false); expect(requestMoney(seed(), 'c1', '6000', '', NOW2).ok).toBe(false);
    const r = requestMoney(seed(), 'c1', '30', 'Dinner', NOW2); if (!r.ok) throw new Error(r.error); const id = r.data.requests[0].id;
    const p = simulatePaid(r.data, id, 'a1', NOW2); if (!p.ok) throw new Error(p.error); expect(p.data.accounts[0].balance).toBe(3650.3); expect(p.data.requests[0].status).toBe('paid'); expect(p.data.txs[0]).toMatchObject({cat: 'Received', amount: 30});
    expect(simulatePaid(p.data, id, 'a1', NOW2).ok).toBe(false); expect(cancelRequest(p.data, id).ok).toBe(false);
    const c = cancelRequest(r.data, id); if (!c.ok) throw new Error(c.error); expect(c.data.requests[0].status).toBe('cancelled');
  });
  it('mobile top-up: limits, balance, no full number stored', () => {
    expect(mobileTopUp(seed(), 'a1', 'Nova Mobile', '123', '10', NOW2)).toEqual({ok: false, error: 'Enter 8 to 15 digits'}); expect(mobileTopUp(seed(), 'a1', 'Nope', '0123456789', '10', NOW2).ok).toBe(false);
    expect(mobileTopUp(seed(), 'a1', 'Nova Mobile', '0123456789', '2', NOW2).ok).toBe(false); expect(mobileTopUp(seed(), 'a1', 'Nova Mobile', '0123456789', '500', NOW2).ok).toBe(false);
    const t = mobileTopUp(seed(), 'a1', 'Nova Mobile', '01234 56789', '10', NOW2); if (!t.ok) throw new Error(t.error); expect(t.data.accounts[0].balance).toBe(3610.3);
    expect(t.data.txs[0].title).toBe('Nova Mobile top-up ••789'); expect(JSON.stringify(t.data)).not.toContain('0123456789');
    const poor = {...seed(), accounts: [{...seed().accounts[0], balance: 3}]}; expect(mobileTopUp(poor, 'a1', 'Nova Mobile', '0123456789', '10', NOW2)).toEqual({ok: false, error: 'Not enough balance'});
  });
  it('notices are derived and can be marked read', () => {
    const d = seed(); expect(notices(d).length).toBeGreaterThan(0); expect(notices(d).every(n => n.unread)).toBe(true);
    const r = markAllRead(d); expect(notices(r).every(n => !n.unread)).toBe(true); expect(notices(setCard(d, {frozen: true})).some(n => n.id === 'n-frozen')).toBe(true);
  });
});

describe('cards, favourites, filters, detail', () => {
  it('virtual cards: validation, limit of 4, freeze, remove', () => {
    expect(addVCard(seed(), '', 'pink', 500).ok).toBe(false); expect(addVCard(seed(), 'X', 'pink', 10).ok).toBe(false); expect(addVCard(seed(), 'X', 'pink', 9000).ok).toBe(false);
    let d = seed(); for (const n of ['A', 'B', 'C', 'D']) { const r = addVCard(d, n, 'blue', 500); if (!r.ok) throw new Error(r.error); d = r.data; }
    expect(addVCard(d, 'E', 'blue', 500)).toEqual({ok: false, error: 'Sample limit is 4 virtual cards'}); expect(addVCard(d, 'a', 'blue', 500).ok).toBe(false);
    expect(d.vcards[0].last4).toMatch(/^\d{4}$/); const f = toggleVCard(d, d.vcards[0].id); if (!f.ok) throw new Error(f.error); expect(f.data.vcards[0].frozen).toBe(true);
    const x = removeVCard(d, d.vcards[0].id); if (!x.ok) throw new Error(x.error); expect(x.data.vcards).toHaveLength(3); expect(removeVCard(d, 'zz').ok).toBe(false);
  });
  it('favourites toggle and sort first', () => {
    const f = toggleFav(seed(), 'a3'); if (!f.ok) throw new Error(f.error); expect(favFirst(f.data.accounts, f.data.favs)[0].id).toBe('a3'); expect(toggleFav(seed(), 'zz').ok).toBe(false);
    const g = toggleFav(f.data, 'a3'); if (!g.ok) throw new Error(g.error); expect(g.data.favs).toEqual([]);
  });
  it('payment filters and spending detail', () => {
    const t = seed().txs; expect(filterPayments(t, 'in').every(x => x.amount > 0)).toBe(true); expect(filterPayments(t, 'out').every(x => x.amount < 0)).toBe(true); expect(filterPayments(t, 'card').every(x => x.card)).toBe(true);
    const s = spendingDetail(t, 2026, 9); expect(s.sum).toBe(270.98); expect(s.count).toBe(7); expect(s.cats[0]).toMatchObject({cat: 'Shopping', v: 129}); expect(s.biggest?.title).toBe('Apple Store'); expect(spendingDetail(t, 2026, 1).count).toBe(0);
  });
});

describe('sample assets', () => {
  it('seed assets are worth 1,500 and total net worth stays 12,745.95', () => { expect(assetsTotal(seed())).toBe(1500); expect(total(seed().accounts)).toBe(11245.95); expect(ASSETS.map(a => a.sym)).toEqual(['VLRA', 'BTC', 'ETH', 'USDT', 'XRP', 'USDC', 'GUSD']); });
  it('buying moves money from the account into holdings and keeps net worth', () => {
    const r = buyAsset(seed(), 'a1', 'vlra', '1284.5', NOW); if (!r.ok) throw new Error(r.error);
    expect(holdingOf(r.data, 'vlra')).toBe(10); expect(r.data.accounts[0].balance).toBe(2335.8); expect(netWorth(r.data)).toBe(12745.95); expect(r.data.txs[0].title).toContain('Bought VLRA');
  });
  it('buy validation', () => {
    expect(buyAsset(seed(), 'a1', 'zz', '50', NOW).ok).toBe(false); expect(buyAsset(seed(), 'zz', 'btc', '50', NOW).ok).toBe(false); expect(buyAsset(seed(), 'a1', 'btc', '', NOW).ok).toBe(false);
    expect(buyAsset(seed(), 'a1', 'btc', '4', NOW).ok).toBe(false); expect(buyAsset(seed(), 'a1', 'btc', '6000', NOW).ok).toBe(false); expect(buyAsset(seed(), 'a5', 'btc', '900', NOW)).toEqual({ok: false, error: 'Not enough balance in that account'});
  });
});

describe('saved data migration', () => {
  it('a save from before assets keeps its money and gets no extra 1,500 allocation', () => {
    const old: any = {...seed(), accounts: seed().accounts.map(a => (a.id === 'a1' ? {...a, balance: 5120.3} : a))}; delete old.holdings; delete old.favs;
    const m = migrate(JSON.parse(JSON.stringify(old))); expect(m.holdings).toEqual({}); expect(assetsTotal(m)).toBe(0); expect(netWorth(m)).toBe(12745.95); expect(m.accounts[0].balance).toBe(5120.3); expect(m.favs).toEqual([]);
  });
  it('a current save keeps its holdings', () => {
    const r = buyAsset(seed(), 'a1', 'btc', '420', NOW); if (!r.ok) throw new Error(r.error);
    const m = migrate(JSON.parse(JSON.stringify(r.data))); expect(holdingOf(m, 'btc')).toBe(0.02); expect(netWorth(m)).toBe(12745.95);
  });
});
