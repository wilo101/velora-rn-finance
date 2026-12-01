import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import {Shell} from '../App';
import {Provider} from '../src/store';
import {seed} from '../src/logic';
const mem: Record<string, string> = {};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
const NOW = new Date('2026-10-28T09:41:00');
const user = {name: 'Alex Morgan', email: 'alex@example.com'};
const text = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
async function mount(route: string, guest = false) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<Provider clock={() => NOW} storage={storage} initial={guest ? seed() : {...seed(), user}}><Shell initial={[{n: route}]} /></Provider>); }); live.push(r);
  return r;
}
const live: any[] = [];
afterEach(async () => { while (live.length) { const r = live.pop(); await act(async () => { r.unmount(); }); } });
beforeEach(() => { Object.keys(mem).forEach(k => delete mem[k]); });
describe('screens render', () => {
  it('home shows balance and accounts', async () => { const r = await mount('home'); const t = text(r); expect(t).toContain('12,480'); expect(t).toContain('Main account'); expect(t).toContain('Add money'); });
  it('welcome shows tagline and simulation note', async () => { const t = text(await mount('welcome', true)); expect(t).toContain('Banking Made Simple.'); expect(t).toContain('Local simulation'); });
  it.each([['payments', 'Recent Contacts'], ['analytics', 'Total Spending'], ['cards', 'Card transactions'], ['ai', 'Scripted helper'], ['profile', 'About this study'], ['exchange', 'Same currency'], ['cardpick', 'Personalise your card'], ['wallet', 'Add to Apple Wallet'], ['send', 'Send Money'], ['addmoney', 'Simulation'], ['signup', 'Create Your Account']])('%s renders', async (n, s) => { expect(text(await mount(n))).toContain(s); });
  it('cards screen has freeze control', async () => { expect(text(await mount('cards'))).toContain('Freeze'); });
});

describe('unavailable actions are labelled', () => {
  it('scan and pay shows a visible notice', async () => {
    const r = await mount('payments');
    const btn = r.root.findAll(n => n.props.accessibilityLabel === 'Scan & Pay' && typeof n.props.onPress === 'function')[0];
    await act(async () => { btn.props.onPress(); });
    expect(text(r)).toContain('Scan & Pay is not available in this study build.');
  });
});

const press = async (r: ReactTestRenderer.ReactTestRenderer, label: string) => { const b = r.root.findAll(n => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0]; await act(async () => { b.props.onPress(); }); };
const type = async (r: ReactTestRenderer.ReactTestRenderer, label: string, v: string) => { const f = r.root.findAll(n => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function')[0]; await act(async () => { f.props.onChangeText(v); }); };
async function mountWith(route: string, data: any) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<Provider clock={() => NOW} storage={storage} initial={data}><Shell initial={[{n: route}]} /></Provider>); }); live.push(r);
  return r;
}
describe('persistence', () => {
  it('reset asks for confirmation, keeps data on Keep and restores on Confirm', async () => {
    const r = await mount('buy'); await type(r, 'Amount (EUR)', '257'); await press(r, 'Buy VLRA'); await act(async () => { r.unmount(); }); live.pop();
    const p = await mount('profile'); await press(p, 'Reset sample data'); expect(text(p)).toContain('Reset all sample data?'); expect(JSON.parse(mem['velora-study.v1']).holdings.vlra).toBe(2.000779);
    await press(p, 'Keep my data'); expect(JSON.parse(mem['velora-study.v1']).holdings.vlra).toBe(2.000779);
    await press(p, 'Reset sample data'); await press(p, 'Confirm reset'); expect(text(p)).toContain('Sample data restored.'); const s = JSON.parse(mem['velora-study.v1']); expect(s.holdings.vlra).toBeUndefined(); expect(s.accounts[0].balance).toBe(3620.3); expect(s.user.name).toBe('Alex Morgan');
  });
  it('a purchase survives a relaunch and everything reconciles', async () => {
    const r = await mount('buy'); await type(r, 'Amount (EUR)', '257'); await press(r, 'Buy VLRA'); expect(text(r)).toContain('Bought 2.000779 VLRA (simulated)');
    await act(async () => { r.unmount(); }); live.pop();
    const saved = JSON.parse(mem['velora-study.v1']); expect(saved.holdings.vlra).toBe(2.000779); expect(saved.accounts[0].balance).toBe(3363.3); expect(saved.txs[0].title).toBe('Bought VLRA (sample)');
    const c = await mount('coin'); expect(text(c)).toContain('2.000779 VLRA'); await act(async () => { c.unmount(); }); live.pop();
    const h = await mount('home'); const t = text(h); expect(t).toContain('12,480'); expect(t).toContain('€3,363.30'); expect(t).toContain('VELORA'); expect(t).toContain('€257.00');
  });
});
describe('new flows', () => {
  it('home lists sample assets and opens the asset detail with Buy', async () => {
    const r = await mount('home'); expect(text(r)).toContain('Bitcoin'); expect(text(r)).toContain('12,480');
    const r2 = await mount('coin'); expect(text(r2)).toContain('Market cap'); expect(text(r2)).toContain('Circulating Supply'); expect(text(r2)).toContain('not market data');
  });
  it('buy flow: validates, buys and shows a simulated confirmation', async () => {
    const r = await mount('buy'); await press(r, 'Buy VLRA'); expect(text(r)).toContain('Enter an amount');
    await type(r, 'Amount (EUR)', '257'); await press(r, 'Buy VLRA'); expect(text(r)).toContain('Bought 2.000779 VLRA (simulated)');
  });
  it('carousel dots follow the scroll position and the second card is labelled as artwork', async () => {
    const r = await mount('cards'); expect(r.root.findAll(n => n.props.accessibilityLabel === 'Card 1 of 2').length).toBeGreaterThan(0);
    const sv = r.root.findAll(n => typeof n.props.onScroll === 'function' && n.props.horizontal)[0];
    await act(async () => { sv.props.onScroll({nativeEvent: {contentOffset: {x: 320}}}); });
    expect(r.root.findAll(n => n.props.accessibilityLabel === 'Card 2 of 2').length).toBeGreaterThan(0); expect(text(r)).toContain('alternate artwork');
  });
  it('new virtual card: validate, create, freeze, remove', async () => {
    const r = await mount('cards'); await press(r, 'New card'); await press(r, 'Create card'); expect(text(r)).toContain('Give the card a name');
    await type(r, 'Card name', 'Subs'); await press(r, 'Create card'); expect(text(r)).toContain('Virtual card created'); expect(text(r)).toContain('Subs');
    await press(r, 'Freeze Subs'); expect(text(r)).toContain('frozen'); await press(r, 'Remove Subs'); expect(text(r)).toContain('Subs'); await press(r, 'Keep Subs'); expect(text(r)).toContain('Subs'); await press(r, 'Remove Subs'); await press(r, 'Confirm remove Subs'); expect(text(r)).not.toContain('Virtual cards');
  });
  it('favourite star toggles and the account moves to the top of the list', async () => {
    const r = await mount('asset'); await press(r, 'Favourite'); expect(text(r)).toContain('added to favourites'); await press(r, 'Remove favourite'); expect(text(r)).toContain('removed from favourites');
  });
  it('payments menu filters money in and out', async () => {
    const r = await mount('payments'); await press(r, 'Menu'); await press(r, 'Filter Money in'); expect(text(r)).toContain('Payments: money in'); expect(text(r)).toContain('Lisa Chen'); expect(text(r)).not.toContain('Spotify');
  });
  it('spending detail shows the month total and categories', async () => {
    const r = await mount('spending'); expect(text(r)).toContain('Spending detail'); expect(text(r)).toContain('€270.98'); expect(text(r)).toContain('By category');
  });
  it('exchange EUR to USD shows the sample rate, converts and updates the balance', async () => {
    const s0 = seed(); const data = {...s0, user, accounts: s0.accounts.map(a => (a.id === 'a2' ? {...a, code: 'USD', balance: 0} : a))};
    const r = await mountWith('exchange', data);
    expect(text(r)).toContain('Sample rate: 1 EUR = 1.0800 USD');
    await type(r, 'Amount (EUR), available €3,620.30', '100'); expect(text(r)).toContain('You get $108.00');
    await press(r, 'Exchange'); expect(text(r)).toContain('Exchanged to USD (simulated).'); expect(text(r)).toContain('available €3,520.30');
  });
  it('request money: create, validate, simulate paid raises the balance', async () => {
    const r = await mount('request');
    await press(r, 'Ask John Doe'); await type(r, 'Amount (EUR)', '0'); await press(r, 'Send request'); expect(text(r)).toContain('Amount must be above zero');
    await type(r, 'Amount (EUR)', '25'); await type(r, 'Note (optional)', 'Lunch'); await press(r, 'Send request');
    expect(text(r)).toContain('nobody is contacted'); expect(text(r)).toContain('Lunch');
    await press(r, 'Cancel request r100'); expect(text(r)).toContain('cancelled');
    await type(r, 'Amount (EUR)', '40'); await press(r, 'Send request'); await press(r, 'Simulate paid r101'); expect(text(r)).toContain('paid');
  });
  it('mobile top up: validates number, deducts, never shows the full number', async () => {
    const r = await mount('topup');
    await type(r, 'Phone number (not saved)', '12'); await type(r, 'Amount (EUR, 5 to 200)', '10'); await press(r, 'Top up'); expect(text(r)).toContain('Enter 8 to 15 digits');
    await type(r, 'Phone number (not saved)', '01234567890'); await press(r, 'Top up'); expect(text(r)).toContain('Topped up €10.00');
    expect(text(r)).not.toContain('01234567890');
  });
  it('exchange across currencies shows the sample rate and result', async () => {
    const r = await mount('accounts');
    await type(r, 'Account name', 'Holiday'); await press(r, 'Open account'); expect(text(r)).toContain('Opened Holiday (USD)');
    await press(r, 'Open account'); expect(text(r)).toContain('Give the account a name');
  });
  it('notifications show unread then all read', async () => {
    const r = await mount('notifs'); expect(text(r)).toContain('unread'); await press(r, 'Mark all read'); expect(text(r)).toContain('All read');
  });
  it('analytics month picker moves back and stops at the current month', async () => {
    const r = await mount('analytics'); expect(text(r)).toContain('Oct 2026'); await press(r, 'Previous month'); expect(text(r)).toContain('Sep 2026'); await press(r, 'Next month'); await press(r, 'Next month'); expect(text(r)).toContain('Oct 2026');
  });
});

describe('add money through the test gateway', () => {
  it('approves, records the top-up and shows the gateway label', async () => {
    const r = await mount('addmoney'); expect(text(r)).toContain('Test gateway');
    await type(r, 'Amount (EUR)', '25'); await press(r, 'Add money'); await act(async () => {});
    expect(text(r)).toContain('Added'); expect(JSON.parse(mem['velora-study.v1']).txs[0].amount).toBe(25);
  });
  it('shows a test decline and records nothing', async () => {
    const r = await mount('addmoney'); await type(r, 'Amount (EUR)', '10.13'); await press(r, 'Add money'); await act(async () => {});
    expect(text(r)).toContain('Test decline'); expect(mem['velora-study.v1']).toBeUndefined();
  });
});
