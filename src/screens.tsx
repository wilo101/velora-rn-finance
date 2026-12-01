import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Image, ScrollView, TextInput, useWindowDimensions, View} from 'react-native';
import {Asset as AssetT, ASSETS, assetValue, holdingOf, netWorth, MIN_BUY, MAX_BUY, Account, answer, favFirst, filterPayments, PayFilter, spendingDetail, candles, CATS, CONTACTS, convert, CURRENCIES, eur, fmt, money, MON, monthNet, monthSpent, notices, PROMPTS, PROVIDERS, RATES, series, total, Tx, when} from './logic';
import {IMG} from './img';
import {useApp} from './store';
import {BAD, C, F, GOOD, SUB} from './theme';
import {Logo, Avatar, Bg, Btn, Chip, Panel, Candles, Circle, Ic, LineChart, row, Sim, T, Tap} from './ui';

type Nav = {go: (n: string, p?: any) => void; back: () => void; say: (m: string) => void};
const NA = (what: string) => `${what} is not available in this study build.`;
const PAD = {flexGrow: 1, paddingTop: 56, paddingBottom: 124, paddingHorizontal: 18};
const card = {backgroundColor: '#fff', borderRadius: 26, padding: 18, shadowColor: '#1B3B7A', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: {width: 0, height: 6}, elevation: 3};
const Sec = ({t, onAll, dark}: {t: string; onAll?: () => void; dark?: boolean}) => (
  <View style={{...row, justifyContent: 'space-between', marginTop: 22, marginBottom: 10, ...(dark ? {} : {backgroundColor: 'rgba(12,24,78,0.7)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, alignSelf: 'stretch'})}}>
    <T style={{fontFamily: F.semi, fontSize: 16, color: dark ? C.ink : '#fff'}}>{t}</T>
    {onAll ? <Tap onPress={onAll} accessibilityRole="button"><View style={row}><T style={{fontSize: 12, color: SUB}}>See All</T><Ic n="chev" c="w" s={12} /></View></Tap> : null}
  </View>
);
const Top = ({title, back, right}: {title: string; back: () => void; right?: React.ReactNode}) => (
  <View style={{...row, justifyContent: 'space-between', marginBottom: 16}}>
    <Circle size={40} bg="rgba(255,255,255,0.8)" onPress={back} label="Back"><Ic n="back" s={18} /></Circle>
    <T style={{fontFamily: F.semi, fontSize: 18}}>{title}</T>
    {right ?? <View style={{width: 40}} />}
  </View>
);
const SYMB: Record<string, string> = {EUR: '€', USD: '$', GBP: '£'};
const TINT: Record<string, any> = {blue: IMG.card_a, pink: IMG.card_pink, orange: IMG.card_orange};
const catIcon = (c: string) => (c === 'Subscription' ? 'bolt' : c === 'Food & Drink' ? 'food' : c === 'Transport' ? 'bus' : c === 'Shopping' ? 'bag' : c === 'Received' ? 'down' : c === 'Transfer' ? 'send' : c === 'Top up' ? 'plus' : c === 'Mobile top-up' ? 'phone' : 'tag');
export function TxRow({t, now, light}: {t: Tx; now: Date; light?: boolean}) {
  const fg = light ? C.ink : '#fff'; const sub = light ? C.grey : SUB;
  const f = fmt(t.amount); const pos = t.amount > 0;
  return (
    <View style={{...row, paddingVertical: 8}}>
      <View style={{width: 38, height: 38, borderRadius: 19, backgroundColor: '#0E1424', alignItems: 'center', justifyContent: 'center'}}><Ic n={catIcon(t.cat)} c="w" s={18} /></View>
      <View style={{flex: 1, marginLeft: 12}}><T style={{fontFamily: F.semi, color: fg}}>{t.title}</T><T style={{fontSize: 11, color: sub}}>{when(t.ts, now)}</T></View>
      <View style={{alignItems: 'flex-end'}}><T style={{fontFamily: F.semi, color: pos ? (light ? '#0B7A3B' : GOOD) : fg}}>{`${pos ? '+' : t.amount < 0 ? '-' : ''}€${f.i}.${f.d}`}</T><T style={{fontSize: 11, color: sub}}>{t.cat}</T></View>
    </View>
  );
}
// Light pill so error/success text never sits directly on the gradient.
function Msg({text, err}: {text: string; err?: boolean}) {
  return <View accessibilityRole={err ? 'alert' : undefined} style={{backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 10, alignSelf: 'flex-start'}}><T style={{color: err ? '#B3202A' : '#0B7A3B', fontFamily: F.semi}}>{text}</T></View>;
}
function Field({label, value, onChange, placeholder, kb}: {label: string; value: string; onChange: (v: string) => void; placeholder?: string; kb?: any}) {
  return (
    <View style={{marginBottom: 14}}>
      <View style={{alignSelf: 'flex-start', marginBottom: 6}}><Chip><T style={{fontFamily: F.med, fontSize: 13, color: '#fff'}}>{label}</T></Chip></View>
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#66728B" keyboardType={kb} autoCapitalize="none" accessibilityLabel={label}
        style={{height: 52, borderRadius: 16, backgroundColor: '#fff', paddingHorizontal: 16, fontFamily: F.med, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line}} />
    </View>
  );
}

export function Splash({go, p}: Nav & {p?: any}) {
  const {d, ready} = useApp();
  useEffect(() => { if (p?.hold || !ready) return; const t = setTimeout(() => go(d.user ? 'home' : 'welcome'), 1300); return () => clearTimeout(t); }, [ready]); // eslint-disable-line
  return (
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
      <Bg />
      <View style={{...row}}><View style={{marginRight: 12}}><Logo size={46} /></View><T style={{fontFamily: F.bold, fontSize: 34, letterSpacing: 3, color: '#fff'}}>VELORA</T></View>
      <T style={{position: 'absolute', bottom: 60, fontSize: 12, color: '#fff'}}>Version 1.0 (study build)</T>
    </View>
  );
}
export function Welcome({go}: Nav) {
  return (
    <View style={{flex: 1}}>
      <Bg />
      <View style={{height: 330, marginTop: 70}}>
        <Image source={IMG.card_b} style={{position: 'absolute', width: 250, height: 152, left: 14, top: 40, transform: [{rotate: '-12deg'}], opacity: 0.9}} />
        <Image source={IMG.card_a} style={{position: 'absolute', width: 270, height: 164, right: 18, top: 120, transform: [{rotate: '9deg'}]}} />
        <View style={{position: 'absolute', right: 30, top: 124}}><Chip><T style={{fontFamily: F.bold, fontSize: 16, color: '#fff', letterSpacing: 2}}>VELORA</T></Chip></View>
      </View>
      <View style={{paddingHorizontal: 24}}>
        <T style={{fontFamily: F.bold, fontSize: 32, lineHeight: 38, color: '#fff'}}>Your Money.{'\n'}<T style={{fontFamily: F.bold, fontSize: 32, color: '#CFE2FF'}}>Your Future.</T></T>
        <T style={{fontFamily: F.semi, fontSize: 22, marginTop: 4, color: '#fff'}}>Banking Made Simple.</T>
        <T style={{color: '#fff', marginTop: 10, lineHeight: 20}}>Track spending, move money between your accounts and manage your cards in one place.</T>
        <View style={{marginTop: 22}}><Btn label="Get started" onPress={() => go('cardpick')} /></View>
        <View style={{marginTop: 14}}><Sim /></View>
      </View>
    </View>
  );
}
export function SignUp({go, back}: Nav) {
  const {signUp} = useApp(); const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [err, setErr] = useState('');
  const submit = () => {
    if (name.trim().length < 2) return setErr('Enter your name'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setErr('Enter a valid email');
    signUp(name.trim(), email.trim()); go('home');
  };
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Create Your Account" back={back} />
        <View style={{...card, marginTop: 8}}>
          <Field label="Full name" value={name} onChange={setName} placeholder="Alex Morgan" />
          <Field label="Email address" value={email} onChange={setEmail} placeholder="name@example.com" kb="email-address" />
          {err ? <Msg err text={err} /> : null}
          <Btn label="Sign up" onPress={submit} />
        </View>
        <View style={{marginTop: 14}}><Sim text="Local only: no password, code or verification. Your name stays on this device." /></View>
      </ScrollView>
    </View>
  );
}
export function Home({go}: Nav) {
  const {d, now} = useApp(); const dim = useWindowDimensions(); const bigText = ((globalThis as any).__FS ?? dim.fontScale ?? 1) > 1.3; const [hide, setHide] = useState(false); const f = fmt(netWorth(d)); const net = monthNet(d.txs, now.getFullYear(), now.getMonth());
  const nm = d.user?.name ?? 'Alex Morgan'; const hr = now.getHours(); const greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={{...PAD, paddingBottom: 156}} showsVerticalScrollIndicator={false}><Bg />
        <View style={{...row, justifyContent: 'space-between'}}>
          <View style={row}><Avatar t={nm.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase()} size={44} bg="#0E1424" fg="#fff" /><View style={{marginLeft: 10}}><T style={{fontSize: 11, color: C.grey}}>{greet}</T><T style={{fontFamily: F.semi, fontSize: 15}}>{nm}</T></View></View>
          <View><Circle bg="#fff" onPress={() => go('notifs')} label="Notifications"><Ic n="bell" s={20} /></Circle>{notices(d).some(n => n.unread) ? <View pointerEvents="none" style={{position: 'absolute', top: 2, right: 2, width: 10, height: 10, borderRadius: 5, backgroundColor: '#E5484D', borderWidth: 2, borderColor: '#fff'}} /> : null}</View>
        </View>
        <View style={{...card, marginTop: 18, padding: 0}}>
          <View style={{padding: 18, paddingBottom: 14}}>
            <View style={row}><T style={{fontSize: 12, color: C.grey}}>Total balance</T><Tap onPress={() => setHide(!hide)} accessibilityRole="button" accessibilityLabel={hide ? 'Show balance' : 'Hide balance'} style={{marginLeft: 8}}><Ic n={hide ? 'eyeoff' : 'eye'} c="g" s={16} /></Tap></View>
            <View style={{flexDirection: 'row', alignItems: 'flex-end', marginTop: 4}}>
              <T style={{fontFamily: F.bold, fontSize: 38, lineHeight: 44}}>{hide ? '€••••••' : `€${f.i}`}</T>{hide ? null : <T style={{fontFamily: F.semi, fontSize: 20, color: C.grey, marginBottom: 5}}>{`.${f.d}`}</T>}
            </View>
            <T style={{fontSize: 11, color: net >= 0 ? '#0B7A3B' : '#B3202A', marginTop: 2}}>{`${eur(net, true)} this month`}</T>
          </View>
          <View style={{...row, justifyContent: 'space-around', paddingBottom: 16, flexWrap: bigText ? 'wrap' : 'nowrap'}}>
            {[['plus', 'Add money', 'addmoney'], ['send', 'Transfer', 'send'], ['swap', 'Exchange', 'exchange'], ['more', 'More', 'profile']].map(([i, l, r]) => (
              <Tap key={l} onPress={() => go(r)} accessibilityRole="button" accessibilityLabel={l} style={{alignItems: 'center', ...(bigText ? {width: '50%', marginBottom: 10} : {flex: 1}), paddingHorizontal: 6}}>
                <View style={{width: 44, height: 44, borderRadius: 22, backgroundColor: '#F1F4FA', alignItems: 'center', justifyContent: 'center', marginBottom: 6}}><Ic n={i} s={19} /></View>
                <T style={{fontFamily: F.semi, fontSize: 11, textAlign: 'center'}}>{l}</T>
              </Tap>
            ))}
          </View>
        </View>
        <Sec t="Accounts" onAll={() => go('accounts')} />
        <Panel>{favFirst(d.accounts, d.favs).map(a => <AccRow key={a.id} a={a} fav={d.favs.includes(a.id)} onPress={() => go('asset', {id: a.id})} />)}</Panel>
        <Sec t="Assets" onAll={() => go('assets')} />
        <Panel>{ASSETS.filter(x => holdingOf(d, x.id) > 0).map(x => <CoinRow key={x.id} a={x} v={assetValue(d, x)} onPress={() => go('coin', {id: x.id})} />)}</Panel>
        <View style={{marginTop: 14}}><Sim /></View>
      </ScrollView>
    </View>
  );
}
function AccRow({a, onPress, fav}: {a: Account; onPress: () => void; fav?: boolean}) {
  const f = fmt(a.balance);
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={`${a.name} ${eur(a.balance)}, sample change ${a.chg}%`} style={{...row, paddingVertical: 9}}>
      <View style={{width: 40, height: 40, borderRadius: 20, backgroundColor: ['#1F4FD8', '#0E9F6E', '#E08A1E', '#7C3AED', '#0E1424'][(+a.id.slice(1) || 0) % 5], alignItems: 'center', justifyContent: 'center'}}><T style={{fontFamily: F.bold, fontSize: 17, color: '#fff'}}>{SYMB[a.code] ?? '€'}</T></View>
      <View style={{flex: 1, marginLeft: 12}}><T style={{fontFamily: F.semi, color: '#fff'}}>{fav ? '★ ' : ''}{a.name}</T><T style={{fontSize: 11, color: SUB}}>{a.code}</T></View>
      <View style={{alignItems: 'flex-end'}}><T style={{fontFamily: F.semi, color: '#fff'}}>{`${SYMB[a.code] ?? '€'}${f.i}.${f.d}`}</T><T style={{fontSize: 10, color: a.chg < 0 ? BAD : GOOD}}>{`${a.chg < 0 ? '▼' : a.chg > 0 ? '▲' : ''} ${Math.abs(a.chg).toFixed(2)}%`}</T></View>
    </Tap>
  );
}
const RANGES = ['1H', '2H', '8H', '1D', '5D', '1M', '1Y'];
export function Asset({back, go, say, p}: Nav & {p?: any}) {
  const {d, toggleFav} = useApp(); const a = d.accounts.find(x => x.id === p?.id) ?? d.accounts[0]; const [rg, setRg] = useState('1D');
  const data = useMemo(() => candles(32, RANGES.indexOf(rg) * 13 + a.id.charCodeAt(1), a.balance / 40), [rg, a.id, a.balance]);
  const cw = Math.min(290, useWindowDimensions().width - 36 - 32); const f = fmt(a.balance);
  const stats: [string, string][] = [['Balance', eur(a.balance)], ['Share of total', `${((a.balance / total(d.accounts)) * 100).toFixed(1)}%`], ['Currency', a.code], ['Accounts held', String(d.accounts.length)], ['Sample range', rg]];
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}><Bg />
        <Top title="" back={back} right={<Circle bg={d.favs.includes(a.id) ? '#FFE9A8' : 'rgba(255,255,255,0.8)'} label={d.favs.includes(a.id) ? 'Remove favourite' : 'Favourite'} onPress={() => { toggleFav(a.id); say(d.favs.includes(a.id) ? `${a.name} removed from favourites.` : `${a.name} added to favourites.`); }}><Ic n="star" s={18} /></Circle>} />
        <View style={card}>
          <View style={row}><View style={{width: 30, height: 30, borderRadius: 15, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center'}}><T style={{fontFamily: F.bold, color: '#fff', fontSize: 13}}>{a.name[0]}</T></View><View style={{marginLeft: 8}}><T style={{fontFamily: F.semi}}>{a.name}</T><T style={{fontSize: 10, color: C.grey}}>{a.code}</T></View></View>
          <View style={{flexDirection: 'row', alignItems: 'flex-end', flexWrap: 'wrap', marginTop: 8}}><T style={{fontFamily: F.bold, fontSize: 30}}>{`€${f.i}.${f.d}`}</T><View style={{marginLeft: 8, marginBottom: 6, backgroundColor: C.blueSoft, borderRadius: 6, paddingHorizontal: 6}}><T style={{fontSize: 10, color: C.blue}}>{`${a.chg >= 0 ? '+' : ''}${a.chg.toFixed(2)}%`}</T></View></View>
          <View style={{...row, justifyContent: 'space-between', marginVertical: 12}}>
            {RANGES.map(r => <Tap key={r} onPress={() => setRg(r)} accessibilityRole="button" accessibilityState={{selected: r === rg}} style={{paddingHorizontal: 8, height: 24, borderRadius: 6, justifyContent: 'center', backgroundColor: r === rg ? C.blueSoft : 'transparent'}}><T style={{fontSize: 11, color: r === rg ? C.blue : C.grey}}>{r}</T></Tap>)}
          </View>
          <Candles data={data} w={cw} h={170} />
        </View>
        <Panel style={{marginTop: 18}}>{stats.map(([k, v]) => <View key={k} style={{...row, justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.35)'}}><T style={{color: SUB}}>{k}</T><T style={{fontFamily: F.semi, color: '#fff'}}>{v}</T></View>)}</Panel>
        <View style={{marginTop: 20}}><Btn label="Add money" onPress={() => go('addmoney', {id: a.id})} /></View>
        <View style={{marginTop: 12}}><Sim text="Sample chart, not market data. Adding money is simulated on this device only." /></View>
      </ScrollView>
    </View>
  );
}
export function Payments({go, back, say}: Nav) {
  const {d, now} = useApp(); const [q, setQ] = useState(''); const [menu, setMenu] = useState(false); const [fl, setFl] = useState<PayFilter>('all');
  const list = filterPayments(d.txs, fl).filter(t => t.title.toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Payments" back={back} right={<Circle bg="rgba(255,255,255,0.8)" label="Menu" onPress={() => setMenu(!menu)}><Ic n="more" s={18} /></Circle>} />
        {menu ? <View style={{...card, padding: 12, marginBottom: 12}}><T style={{fontFamily: F.semi, marginBottom: 8}}>Show payments</T><View style={{...row, flexWrap: 'wrap', gap: 8}}>{([['all', 'All'], ['in', 'Money in'], ['out', 'Money out'], ['card', 'Card only']] as const).map(([k, l]) => <Tap key={k} onPress={() => { setFl(k); setMenu(false); }} accessibilityRole="button" accessibilityLabel={`Filter ${l}`} accessibilityState={{selected: fl === k}} style={{paddingHorizontal: 14, height: 34, borderRadius: 17, justifyContent: 'center', backgroundColor: fl === k ? C.blueSoft : '#F1F4FA', borderWidth: fl === k ? 2 : 0, borderColor: C.blue}}><T style={{fontFamily: F.semi, fontSize: 12}}>{l}</T></Tap>)}</View></View> : null}
        <View style={{...card, padding: 8, flexDirection: 'row', alignItems: 'center', borderRadius: 18}}>
          <Ic n="search" c="g" s={18} style={{marginLeft: 8}} /><TextInput value={q} onChangeText={setQ} placeholder="Search payments" placeholderTextColor="#66728B" accessibilityLabel="Search payments" style={{flex: 1, height: 38, paddingHorizontal: 10, fontFamily: F.reg, fontSize: 13, color: C.ink}} />
          <Tap onPress={() => say(NA('Scanning'))} accessibilityRole="button" accessibilityLabel="Scan" style={{width: 36, height: 36, borderRadius: 10, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center'}}><Ic n="scan" c="b" s={18} /></Tap>
        </View>
        <View style={{...card, marginTop: 14, padding: 14, ...row, justifyContent: 'space-around'}}>
          {[['send', 'Send Money', 'send'], ['down', 'Request Money', 'request'], ['phone', 'Mobile Top Up', 'topup'], ['scan', 'Scan & Pay', 'x:Scan & Pay']].map(([i, l, r], k) => (
            <Tap key={l} onPress={() => (r.startsWith('x:') ? say(NA(r.slice(2))) : go(r))} accessibilityRole="button" accessibilityLabel={l} style={{alignItems: 'center', width: 70}}>
              <View style={{width: 44, height: 44, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: k === 0 ? C.blue : '#F1F4FA', marginBottom: 6}}><Ic n={i} c={k === 0 ? 'w' : 'k'} s={19} /></View>
              <T style={{fontFamily: F.semi, fontSize: 10, textAlign: 'center'}}>{l}</T>
            </Tap>
          ))}
        </View>
        <Sec t="Recent Contacts" dark />
        <View style={{...card, ...row, justifyContent: 'space-around', padding: 14}}>
          {CONTACTS.map(c => <Tap key={c.id} onPress={() => go('send', {c: c.id})} accessibilityRole="button" accessibilityLabel={`Send to ${c.name}`} style={{alignItems: 'center'}}><Avatar t={c.initials} /><T style={{fontSize: 10, marginTop: 5}}>{c.name.split(' ')[0]}</T></Tap>)}
        </View>
        <Sec t={fl === 'all' ? 'Recent Payments' : `Payments: ${({in: 'money in', out: 'money out', card: 'card only'} as const)[fl]}`} />
        <Panel>{list.length ? list.map(t => <TxRow key={t.id} t={t} now={now} />) : <T style={{color: '#fff'}}>No payments match.</T>}</Panel>
      </ScrollView>
    </View>
  );
}
export function Send({back, p}: Nav & {p?: any}) {
  const {d, send} = useApp(); const [c, setC] = useState<string>(p?.c ?? ''); const [a, setA] = useState('a1'); const [v, setV] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  const go2 = () => { const e = send(c, a, v); if (e) { setErr(e); setDone(''); } else { setErr(''); setDone(`Sent ${eur(Number(v.replace(',', '.')))} to ${CONTACTS.find(x => x.id === c)?.name} (simulated).`); setV(''); } };
  const acc = d.accounts.find(x => x.id === a);
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Send Money" back={back} />
        <T style={{fontFamily: F.semi, marginBottom: 8}}>To</T>
        <View style={{...row, gap: 10, marginBottom: 16}}>{CONTACTS.map(x => <Tap key={x.id} onPress={() => setC(x.id)} accessibilityRole="button" accessibilityState={{selected: c === x.id}} style={{alignItems: 'center', padding: 6, borderRadius: 16, backgroundColor: c === x.id ? '#fff' : 'transparent', borderWidth: c === x.id ? 1.5 : 0, borderColor: C.blue}}><Avatar t={x.initials} /><T style={{fontSize: 10, marginTop: 4}}>{x.name.split(' ')[0]}</T></Tap>)}</View>
        <T style={{fontFamily: F.semi, marginBottom: 8}}>From</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 16, flexGrow: 0}} contentContainerStyle={{gap: 8}}>{d.accounts.map(x => <Tap key={x.id} onPress={() => setA(x.id)} accessibilityRole="button" accessibilityState={{selected: a === x.id}} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: a === x.id ? C.blue : '#fff'}}><T style={{fontFamily: F.med, fontSize: 12, color: a === x.id ? '#fff' : C.ink}}>{x.name}</T></Tap>)}</ScrollView>
        <Field label={`Amount (EUR), available ${eur(acc?.balance ?? 0)}`} value={v} onChange={setV} placeholder="0.00" kb="decimal-pad" />
        {err ? <Msg err text={err} /> : null}
        {done ? <Msg text={done} /> : null}
        <Btn label="Send" onPress={go2} disabled={!c} />
        <View style={{marginTop: 14}}><Sim text="Simulation: no money leaves any account. Contacts are sample names." /></View>
      </ScrollView>
    </View>
  );
}
export function AddMoney({back, p}: Nav & {p?: any}) {
  const {d, addMoney, gatewayLabel} = useApp(); const [busy, setBusy] = useState(false); const [a, setA] = useState(p?.id ?? 'a1'); const [v, setV] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Add money" back={back} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 16, flexGrow: 0}} contentContainerStyle={{gap: 8}}>{d.accounts.map(x => <Tap key={x.id} onPress={() => setA(x.id)} accessibilityRole="button" accessibilityState={{selected: a === x.id}} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: a === x.id ? C.blue : '#fff'}}><T style={{fontFamily: F.med, fontSize: 12, color: a === x.id ? '#fff' : C.ink}}>{x.name}</T></Tap>)}</ScrollView>
        <Field label="Amount (EUR)" value={v} onChange={setV} placeholder="0.00" kb="decimal-pad" />
        {err ? <Msg err text={err} /> : null}
        {done ? <Msg text={done} /> : null}
        <Btn label="Add money" onPress={async () => { if (busy) return; setBusy(true); const e = await addMoney(a, v); setBusy(false); if (e) { setErr(e); setDone(''); } else { setErr(''); setDone(`Added ${eur(Number(v.replace(',', '.')))} (simulated).`); setV(''); } }} />
        <View style={{marginTop: 14}}><Sim text={`Simulation: ${gatewayLabel}. Sample limit €5,000 per top-up.`} /></View>
      </ScrollView>
    </View>
  );
}
export function Exchange({back}: Nav) {
  const {d, exchange} = useApp(); const [f, setF] = useState('a1'); const [t, setT] = useState('a2'); const [v, setV] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  const pick = (cur: string, set: (s: string) => void) => <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 14, flexGrow: 0}} contentContainerStyle={{gap: 8}}>{d.accounts.map(x => <Tap key={x.id} onPress={() => set(x.id)} accessibilityRole="button" accessibilityState={{selected: cur === x.id}} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: cur === x.id ? '#fff' : 'rgba(255,255,255,0.5)', borderWidth: cur === x.id ? 2 : 0, borderColor: C.blue}}><T style={{fontFamily: F.semi, fontSize: 12}}>{`${x.name} ${x.code}`}</T></Tap>)}</ScrollView>;
  const A = d.accounts.find(x => x.id === f), B = d.accounts.find(x => x.id === t); const n = Number(v.replace(',', '.'));
  const fx = !!A && !!B && A.code !== B.code; const preview = fx && Number.isFinite(n) && n > 0 ? convert(n, A!.code, B!.code) : null;
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Exchange" back={back} />
        <T style={{fontFamily: F.semi, marginBottom: 8}}>From</T>{pick(f, setF)}<T style={{fontFamily: F.semi, marginBottom: 8}}>To</T>{pick(t, setT)}
        <Field label={`Amount (${A?.code ?? 'EUR'}), available ${money(A?.balance ?? 0, A?.code)}`} value={v} onChange={setV} placeholder="0.00" kb="decimal-pad" />
        {fx ? <Msg text={`Sample rate: 1 ${A!.code} = ${(RATES[B!.code] / RATES[A!.code]).toFixed(4)} ${B!.code}${preview !== null ? `. You get ${money(preview, B!.code)}` : ''}`} /> : <Msg text="Same currency: no conversion" />}
        {err ? <Msg err text={err} /> : null}
        {done ? <Msg text={done} /> : null}
        <Btn label={fx ? 'Exchange' : 'Transfer'} onPress={() => { const e = exchange(f, t, v); if (e) { setErr(e); setDone(''); } else { setErr(''); setDone(fx ? `Exchanged to ${B!.code} (simulated).` : 'Transferred between your own accounts (simulated).'); setV(''); } }} />
        <View style={{marginTop: 14}}><Sim text="Simulation: rates are invented sample numbers, not market rates. No fees, no bank, no real exchange." /></View>
      </ScrollView>
    </View>
  );
}
export function Accounts({back, go}: Nav) {
  const {d, openAccount} = useApp(); const [nm, setNm] = useState(''); const [cur, setCur] = useState('USD'); const [err, setErr] = useState(''); const [done, setDone] = useState(''); const f = fmt(total(d.accounts));
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Accounts" back={back} />
        <View style={{...card, marginBottom: 14}}><T style={{fontSize: 12, color: C.grey}}>Total in EUR (sample rates)</T><T style={{fontFamily: F.bold, fontSize: 30}}>{`€${f.i}.${f.d}`}</T><T style={{fontSize: 11, color: C.grey}}>{`${d.accounts.length} accounts`}</T></View>
        <Panel>{d.accounts.map(a => <AccRow key={a.id} a={a} onPress={() => go('asset', {id: a.id})} />)}</Panel>
        {err ? <Msg err text={err} /> : null}{done ? <Msg text={done} /> : null}
        <Sec t="Open a sample account" dark />
        <Field label="Account name" value={nm} onChange={setNm} placeholder="e.g. Holiday" />
        <View style={{...row, gap: 8, marginBottom: 14}}>{CURRENCIES.map(c => <Tap key={c} onPress={() => setCur(c)} accessibilityRole="button" accessibilityLabel={`Currency ${c}`} accessibilityState={{selected: cur === c}} style={{paddingHorizontal: 16, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: cur === c ? '#fff' : 'rgba(255,255,255,0.5)', borderWidth: cur === c ? 2 : 0, borderColor: C.blue}}><T style={{fontFamily: F.semi, fontSize: 12}}>{c}</T></Tap>)}</View>
        <Btn label="Open account" onPress={() => { const e = openAccount(nm, cur); if (e) { setErr(e); setDone(''); } else { setErr(''); setDone(`Opened ${nm.trim()} (${cur}), simulated. Add money or exchange into it.`); setNm(''); } }} />
        <View style={{marginTop: 14}}><Sim text="Simulation: opening an account creates a local sample account only." /></View>
      </ScrollView>
    </View>
  );
}
export function RequestMoney({back}: Nav) {
  const {d, now, request, cancelRequest, simulatePaid} = useApp(); const [c, setC] = useState(''); const [v, setV] = useState(''); const [note, setNote] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Request Money" back={back} />
        <T style={{fontFamily: F.semi, marginBottom: 8}}>Ask</T>
        <View style={{...row, gap: 10, marginBottom: 16}}>{CONTACTS.map(x => <Tap key={x.id} onPress={() => setC(x.id)} accessibilityRole="button" accessibilityLabel={`Ask ${x.name}`} accessibilityState={{selected: c === x.id}} style={{alignItems: 'center', padding: 6, borderRadius: 16, backgroundColor: c === x.id ? '#fff' : 'transparent', borderWidth: c === x.id ? 2 : 0, borderColor: C.blue}}><Avatar t={x.initials} /><T style={{fontSize: 10, marginTop: 4}}>{x.name.split(' ')[0]}</T></Tap>)}</View>
        <Field label="Amount (EUR)" value={v} onChange={setV} placeholder="0.00" kb="decimal-pad" />
        <Field label="Note (optional)" value={note} onChange={setNote} placeholder="Dinner" />
        {err ? <Msg err text={err} /> : null}{done ? <Msg text={done} /> : null}
        <Btn label="Send request" disabled={!c} onPress={() => { const e = request(c, v, note); if (e) { setErr(e); setDone(''); } else { setErr(''); setDone(`Request for ${eur(Number(v.replace(',', '.')))} created (simulated, nobody is contacted).`); setV(''); setNote(''); } }} />
        <Sec t="Your requests" dark />
        {d.requests.length ? d.requests.map(r => (
          <View key={r.id} style={{...card, marginBottom: 10, padding: 14}}>
            <View style={{...row, justifyContent: 'space-between'}}><T style={{fontFamily: F.semi}}>{CONTACTS.find(x => x.id === r.contactId)?.name}</T><T style={{fontFamily: F.semi}}>{eur(r.amount)}</T></View>
            <T style={{fontSize: 11, color: C.grey}}>{`${r.note || 'No note'} · ${when(r.ts, now)} · ${r.status}`}</T>
            {r.status === 'pending' ? <View style={{...row, gap: 8, marginTop: 8}}>
              <Tap onPress={() => cancelRequest(r.id)} accessibilityRole="button" accessibilityLabel={`Cancel request ${r.id}`} style={{paddingHorizontal: 14, height: 34, borderRadius: 17, justifyContent: 'center', backgroundColor: '#F1F4FA'}}><T style={{fontFamily: F.semi, fontSize: 12}}>Cancel</T></Tap>
              <Tap onPress={() => simulatePaid(r.id, 'a1')} accessibilityRole="button" accessibilityLabel={`Simulate paid ${r.id}`} style={{paddingHorizontal: 14, height: 34, borderRadius: 17, justifyContent: 'center', backgroundColor: C.blueSoft}}><T style={{fontFamily: F.semi, fontSize: 12, color: C.blue}}>Simulate: they paid</T></Tap>
            </View> : null}
          </View>)) : <T>No requests yet.</T>}
        <View style={{marginTop: 6}}><Sim text="Simulation: no request is sent to anyone. 'Simulate: they paid' credits Main account with sample money." /></View>
      </ScrollView>
    </View>
  );
}
export function TopUp({back}: Nav) {
  const {d, topUp} = useApp(); const [a, setA] = useState('a1'); const [pr, setPr] = useState<string>(PROVIDERS[0]); const [ph, setPh] = useState(''); const [v, setV] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title="Mobile Top Up" back={back} />
        <T style={{fontFamily: F.semi, marginBottom: 8}}>Provider (sample names)</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 14, flexGrow: 0}} contentContainerStyle={{gap: 8}}>{PROVIDERS.map(x => <Tap key={x} onPress={() => setPr(x)} accessibilityRole="button" accessibilityState={{selected: pr === x}} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: pr === x ? '#fff' : 'rgba(255,255,255,0.5)', borderWidth: pr === x ? 2 : 0, borderColor: C.blue}}><T style={{fontFamily: F.semi, fontSize: 12}}>{x}</T></Tap>)}</ScrollView>
        <T style={{fontFamily: F.semi, marginBottom: 8}}>Pay from</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 14, flexGrow: 0}} contentContainerStyle={{gap: 8}}>{d.accounts.map(x => <Tap key={x.id} onPress={() => setA(x.id)} accessibilityRole="button" accessibilityState={{selected: a === x.id}} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: a === x.id ? '#fff' : 'rgba(255,255,255,0.5)', borderWidth: a === x.id ? 2 : 0, borderColor: C.blue}}><T style={{fontFamily: F.semi, fontSize: 12}}>{`${x.name} ${x.code}`}</T></Tap>)}</ScrollView>
        <Field label="Phone number (not saved)" value={ph} onChange={setPh} placeholder="+00 000 000 000" kb="phone-pad" />
        <Field label="Amount (EUR, 5 to 200)" value={v} onChange={setV} placeholder="10" kb="decimal-pad" />
        {err ? <Msg err text={err} /> : null}{done ? <Msg text={done} /> : null}
        <Btn label="Top up" onPress={() => { const e = topUp(a, pr, ph, v); if (e) { setErr(e); setDone(''); } else { setErr(''); setDone(`Topped up ${eur(Number(v.replace(',', '.')))} on ${pr} (simulated).`); setV(''); setPh(''); } }} />
        <View style={{marginTop: 14}}><Sim text="Simulation: no operator, number or payment is contacted. The number is not stored; the history keeps only its last 3 digits." /></View>
      </ScrollView>
    </View>
  );
}
export function Notifs({back}: Nav) {
  const {d, now, readAll} = useApp(); const list = notices(d); const unread = list.filter(n => n.unread).length;
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD}><Bg />
        <Top title="Notifications" back={back} />
        <View style={{...row, justifyContent: 'space-between', marginBottom: 12}}><T style={{fontFamily: F.semi}}>{unread ? `${unread} unread` : 'All read'}</T>
          <Tap onPress={readAll} accessibilityRole="button" accessibilityLabel="Mark all read" disabled={!unread} style={{paddingHorizontal: 14, height: 34, borderRadius: 17, justifyContent: 'center', backgroundColor: '#fff', opacity: unread ? 1 : 0.5}}><T style={{fontFamily: F.semi, fontSize: 12}}>Mark all read</T></Tap></View>
        {list.map(n => <View key={n.id} style={{...card, marginBottom: 10, padding: 14}}><View style={row}>{n.unread ? <View style={{width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5484D', marginRight: 8}} /> : null}<T style={{fontFamily: F.semi}}>{n.title}</T></View><T style={{fontSize: 12, color: C.grey}}>{n.body}</T>{n.ts !== '9999' ? <T style={{fontSize: 10, color: C.grey}}>{when(n.ts, now)}</T> : null}</View>)}
        <Sim text="Built from your local sample activity. Nothing is pushed or sent." />
      </ScrollView>
    </View>
  );
}
export function Analytics({go}: Nav) {
  const {d, now} = useApp(); const [hide, setHide] = useState(false); const [off, setOff] = useState(0); const base = new Date(now.getFullYear(), now.getMonth() - off, 1); const y = base.getFullYear(), m = base.getMonth();
  const lw = Math.min(300, useWindowDimensions().width - 36 - 32); const data = useMemo(() => series(29, 11 + m, 320, 160), [m]); const sum = Math.round(data.reduce((a, b) => a + b, 0) * 100) / 100; const f = fmt(sum);
  const real = monthSpent(d.txs, y, m);
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}><Bg />
        <View style={{...row, justifyContent: 'space-between'}}>
          <View><T style={{fontFamily: F.bold, fontSize: 26}}>Analytics</T><T style={{fontSize: 11, color: C.grey, width: 170}}>Track your spending, set goals, and build better financial habits.</T></View>
          <View style={{...row, backgroundColor: '#fff', borderRadius: 18, height: 36}}>
            <Tap onPress={() => setOff(Math.min(11, off + 1))} accessibilityRole="button" accessibilityLabel="Previous month" disabled={off >= 11} style={{width: 32, height: 36, alignItems: 'center', justifyContent: 'center', opacity: off >= 11 ? 0.35 : 1}}><T style={{fontFamily: F.semi}}>{'‹'}</T></Tap>
            <T accessibilityLabel="Month" style={{fontFamily: F.med, fontSize: 12, minWidth: 54, textAlign: 'center'}}>{`${MON[m]} ${y}`}</T>
            <Tap onPress={() => setOff(Math.max(0, off - 1))} accessibilityRole="button" accessibilityLabel="Next month" disabled={off <= 0} style={{width: 32, height: 36, alignItems: 'center', justifyContent: 'center', opacity: off <= 0 ? 0.35 : 1}}><T style={{fontFamily: F.semi}}>{'›'}</T></Tap>
          </View>
        </View>
        <View style={{...card, marginTop: 18}}>
          <View style={{...row, justifyContent: 'space-between', alignItems: 'flex-start'}}>
            <View><View style={row}><T style={{fontSize: 12, color: C.grey}}>Total Spending (sample series)</T><Tap onPress={() => setHide(!hide)} accessibilityRole="button" accessibilityLabel="Toggle amount" style={{marginLeft: 6}}><Ic n={hide ? 'eyeoff' : 'eye'} c="g" s={14} /></Tap></View>
              <View style={{flexDirection: 'row', alignItems: 'flex-end', marginTop: 4}}><T style={{fontFamily: F.bold, fontSize: 32}}>{hide ? '€••••' : `€${f.i}`}</T>{hide ? null : <T style={{fontFamily: F.semi, fontSize: 18, color: C.grey, marginBottom: 4}}>{`.${f.d}`}</T>}</View></View>
            <Tap onPress={() => go('spending', {off})} accessibilityRole="button" accessibilityLabel="Spending detail" style={{width: 40, height: 40, borderRadius: 20, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center'}}><Ic n="arrowup" c="w" s={18} /></Tap>
          </View>
          <View style={{marginTop: 10}}><LineChart data={data} w={lw} h={150} /></View>
          <View style={{...row, justifyContent: 'space-between', marginTop: 4}}>{['1', '7', '14', '21', '28'].map(x => <T key={x} style={{fontSize: 9, color: C.grey}}>{`${MON[m]} ${x}`}</T>)}</View>
        </View>
        <View style={{...card, marginTop: 14, padding: 14}}>
          <T style={{fontFamily: F.semi, marginBottom: 8}}>{`Your recorded spending: ${eur(real)}`}</T>
          {CATS.map(cat => { const v = d.txs.filter(t => t.cat === cat && t.amount < 0 && new Date(t.ts).getFullYear() === y && new Date(t.ts).getMonth() === m).reduce((s, t) => s - t.amount, 0); return <View key={cat} style={{marginBottom: 6}}><View style={{...row, justifyContent: 'space-between'}}><T style={{fontSize: 11}}>{cat}</T><T style={{fontSize: 11, color: C.grey}}>{eur(v)}</T></View><View style={{height: 5, borderRadius: 3, backgroundColor: C.blueSoft, marginTop: 3}}><View style={{height: 5, borderRadius: 3, backgroundColor: C.blue, width: `${Math.min(100, real ? (v / real) * 100 : 0)}%`}} /></View></View>; })}
        </View>
        <Sec t="Recent Transactions" onAll={() => go('payments')} />
        <Panel>{d.txs.filter(t => t.cat !== 'Exchange').slice(0, 5).map(t => <TxRow key={t.id} t={t} now={now} />)}</Panel>
      </ScrollView>
    </View>
  );
}
export function Cards({say, go}: Nav) {
  const {d, now, card: setCard, addVCard, toggleVCard, removeVCard} = useApp(); const c = d.card; const [form, setForm] = useState(false); const [vn, setVn] = useState(''); const [vt, setVt] = useState<'blue' | 'pink' | 'orange'>('pink'); const [vl, setVl] = useState('500'); const [verr, setVerr] = useState(''); const [rm, setRm] = useState(''); const [ci, setCi] = useState(0); const spent = monthSpent(d.txs, now.getFullYear(), now.getMonth(), true); const pct = Math.min(100, (spent / c.limit) * 100);
  const [note, setNote] = useState('');
  const list = d.txs.filter(t => t.card).slice(0, 4);
  const Act = ({i, l, on, f}: {i: string; l: string; on?: boolean; f: () => void}) => <Tap onPress={f} accessibilityRole="button" accessibilityLabel={l} accessibilityState={{selected: !!on}} style={{alignItems: 'center', width: 64}}><View style={{width: 44, height: 44, borderRadius: 22, backgroundColor: on ? C.blue : '#F1F4FA', alignItems: 'center', justifyContent: 'center', marginBottom: 5}}><Ic n={i} c={on ? 'w' : 'k'} s={19} /></View><T style={{fontFamily: F.semi, fontSize: 11}}>{l}</T></Tap>;
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}><Bg />
        <View style={{...row, justifyContent: 'space-between'}}><T style={{fontFamily: F.bold, fontSize: 24}}>Cards</T><Tap onPress={() => setForm(!form)} accessibilityRole="button" accessibilityLabel="New card" style={{...row, backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 18, paddingHorizontal: 14, height: 34}}><Ic n="plus" s={12} /><T style={{fontFamily: F.med, fontSize: 12, marginLeft: 4}}>New</T></Tap></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} scrollEventThrottle={16} onScroll={e => setCi(Math.max(0, Math.min(1, Math.round(e.nativeEvent.contentOffset.x / 312))))} style={{marginTop: 16, marginHorizontal: -18, flexGrow: 0}} contentContainerStyle={{paddingHorizontal: 18, gap: 12}}>
          {[TINT[c.tint ?? 'blue'], IMG.card_b].map((src, k) => (
            <View key={k} style={{width: 300, height: 182, opacity: c.frozen ? 0.55 : 1}}>
              <Image source={src} style={{position: 'absolute', width: 300, height: 182}} />
              <View style={{position: 'absolute', left: 14, top: 12}}><Chip><View style={row}><Logo size={16} bg="rgba(255,255,255,0.28)" /><T style={{fontFamily: F.bold, color: '#fff', letterSpacing: 2, marginLeft: 6}}>VELORA</T></View></Chip></View>
              <View style={{position: 'absolute', left: 14, top: 88}}><Chip><T style={{fontFamily: F.semi, fontSize: 17, color: '#fff', letterSpacing: 1.5}}>{c.reveal ? '5737 4277 4925 2858' : '•••• •••• •••• 2858'}</T></Chip></View>
              <View style={{position: 'absolute', left: 14, bottom: 12}}><Chip><T style={{fontSize: 11, color: '#fff'}}>{`${d.user?.name ?? 'Alex Morgan'}   ${c.reveal ? '05/25' : '••/••'}`}</T></Chip></View>
              {c.frozen ? <View style={{position: 'absolute', right: 14, top: 12}}><Chip><T style={{fontFamily: F.bold, color: '#fff', fontSize: 11}}>FROZEN</T></Chip></View> : null}
            </View>
          ))}
        </ScrollView>
        <View style={{...row, justifyContent: 'center', marginTop: 10}} accessibilityLabel={`Card ${ci + 1} of 2`}>{[0, 1].map(k => <View key={k} style={{width: k === ci ? 18 : 6, height: 6, borderRadius: 3, marginHorizontal: 3, backgroundColor: k === ci ? C.blue : 'rgba(255,255,255,0.7)'}} />)}</View>
        {ci === 1 ? <T style={{fontSize: 11, color: C.grey, textAlign: 'center', marginTop: 6}}>Same sample card, alternate artwork.</T> : null}
        <View style={{...card, marginTop: 16}}>
          <View style={{...row, justifyContent: 'space-between'}}><View style={{flex: 1, marginRight: 8}}><T style={{fontFamily: F.semi, fontSize: 16}}>Metal</T><T style={{fontSize: 11, color: C.grey}}>Sample card, not real · •••• 2858</T></View><View style={{backgroundColor: c.frozen ? '#FFE9E9' : '#E3F8EA', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3}}><T style={{fontSize: 11, color: c.frozen ? C.red : C.green}}>{c.frozen ? 'Frozen' : 'Active'}</T></View></View>
          <View style={{...row, justifyContent: 'space-around', marginVertical: 14}}>
            <Act i="freeze" l={c.frozen ? 'Unfreeze' : 'Freeze'} on={c.frozen} f={() => setCard({frozen: !c.frozen})} />
            <Act i="eye" l="Details" on={c.reveal} f={() => setCard({reveal: !c.reveal})} />
            <Act i="controls" l={c.online ? 'Online on' : 'Online off'} on={!c.online} f={() => setCard({online: !c.online})} />
            <Act i="order" l={c.ordered ? 'Ordered' : 'Order'} on={c.ordered} f={() => { setCard({ordered: true}); setNote('Physical card order recorded locally (simulated, nothing ships).'); }} />
          </View>
          <View style={{...row, justifyContent: 'space-between'}}><T style={{fontSize: 11, color: C.grey}}>Monthly limit</T><T style={{fontFamily: F.semi, fontSize: 12}}>{`${eur(spent)} / ${eur(c.limit)}`}</T></View>
          <View style={{height: 10, borderRadius: 5, backgroundColor: '#DCE7FF', marginTop: 6}}><View style={{height: 10, borderRadius: 5, backgroundColor: C.blue, width: `${Math.max(2, pct)}%`}} /></View>
          <View style={{...row, justifyContent: 'space-between', marginTop: 10}}>
            <Tap onPress={() => setCard({limit: c.limit - 500})} accessibilityRole="button" accessibilityLabel="Lower limit" style={{paddingHorizontal: 14, height: 30, borderRadius: 15, backgroundColor: '#F1F4FA', justifyContent: 'center'}}><T style={{fontSize: 12}}>- €500</T></Tap>
            <Tap onPress={() => setCard({limit: c.limit + 500})} accessibilityRole="button" accessibilityLabel="Raise limit" style={{paddingHorizontal: 14, height: 30, borderRadius: 15, backgroundColor: '#F1F4FA', justifyContent: 'center'}}><T style={{fontSize: 12}}>+ €500</T></Tap>
          </View>
          {note ? <T style={{fontSize: 11, color: C.green, marginTop: 8}}>{note}</T> : null}
        </View>
        {form ? (
          <View style={{...card, marginTop: 14}}>
            <T style={{fontFamily: F.semi, fontSize: 16, marginBottom: 8}}>New virtual card (sample)</T>
            <Field label="Card name" value={vn} onChange={setVn} placeholder="e.g. Subscriptions" />
            <View style={{...row, gap: 8, marginBottom: 14}}>{(['blue', 'pink', 'orange'] as const).map(t => <Tap key={t} onPress={() => setVt(t)} accessibilityRole="button" accessibilityLabel={`Card colour ${t}`} accessibilityState={{selected: vt === t}} style={{paddingHorizontal: 14, height: 34, borderRadius: 17, justifyContent: 'center', backgroundColor: vt === t ? '#fff' : '#F1F4FA', borderWidth: vt === t ? 2 : 0, borderColor: C.blue}}><T style={{fontFamily: F.semi, fontSize: 12}}>{t}</T></Tap>)}</View>
            <Field label="Monthly limit (EUR)" value={vl} onChange={setVl} kb="decimal-pad" />
            {verr ? <Msg err text={verr} /> : null}
            <Btn label="Create card" onPress={() => { const e = addVCard(vn, vt, Number(vl.replace(',', '.'))); if (e) setVerr(e); else { setVerr(''); setVn(''); setForm(false); setNote('Virtual card created (simulated, no real card number exists).'); } }} />
          </View>
        ) : null}
        {d.vcards.length ? (
          <View style={{...card, marginTop: 14}}>
            <T style={{fontFamily: F.semi, fontSize: 16, marginBottom: 6}}>Virtual cards</T>
            {d.vcards.map(v => (
              <View key={v.id} style={{paddingVertical: 8, opacity: v.frozen ? 0.6 : 1}}><View style={row}>
                <Image source={TINT[v.tint]} style={{width: 66, height: 40, borderRadius: 6}} />
                <View style={{flex: 1, marginLeft: 10}}><T style={{fontFamily: F.semi}}>{v.name}</T><T style={{fontSize: 11, color: C.grey}}>{`•••• ${v.last4} · limit ${eur(v.limit)}${v.frozen ? ' · frozen' : ''}`}</T></View></View><View style={{...row, justifyContent: 'flex-end', marginTop: 6}}>
                <Tap onPress={() => toggleVCard(v.id)} accessibilityRole="button" accessibilityLabel={`${v.frozen ? 'Unfreeze' : 'Freeze'} ${v.name}`} style={{paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: '#F1F4FA', justifyContent: 'center', marginRight: 6}}><T style={{fontFamily: F.semi, fontSize: 11}}>{v.frozen ? 'Unfreeze' : 'Freeze'}</T></Tap>
                {rm === v.id ? <View style={row}><Tap onPress={() => { removeVCard(v.id); setRm(''); }} accessibilityRole="button" accessibilityLabel={`Confirm remove ${v.name}`} style={{paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: '#B3202A', justifyContent: 'center', marginRight: 6}}><T style={{fontFamily: F.semi, fontSize: 11, color: '#fff'}}>Confirm</T></Tap><Tap onPress={() => setRm('')} accessibilityRole="button" accessibilityLabel={`Keep ${v.name}`} style={{paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: '#F1F4FA', justifyContent: 'center'}}><T style={{fontFamily: F.semi, fontSize: 11}}>Keep</T></Tap></View> : <Tap onPress={() => setRm(v.id)} accessibilityRole="button" accessibilityLabel={`Remove ${v.name}`} style={{paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: '#FFE9E9', justifyContent: 'center'}}><T style={{fontFamily: F.semi, fontSize: 11, color: '#B3202A'}}>Remove</T></Tap>}
              </View></View>))}
            <T style={{fontSize: 10, color: C.grey, marginTop: 4}}>Spending is tracked on the main card only in this study.</T>
          </View>
        ) : null}
        <Sec t="Card transactions" onAll={() => go('payments')} />
        <Panel>{list.map(t => <TxRow key={t.id} t={t} now={now} />)}</Panel>
        <View style={{marginTop: 12}}><Sim text="Sample card and number. No real card, no real payments." /></View>
      </ScrollView>
    </View>
  );
}
export function AI({back}: Nav) {
  const {d, now} = useApp(); const [msgs, setMsgs] = useState<{me: boolean; t: string}[]>([]); const ref = useRef<any>(null);
  const ask = (p: string) => setMsgs(m => [...m, {me: true, t: p}, {me: false, t: answer(p, d, now.getFullYear(), now.getMonth())}]);
  return (
    <View style={{flex: 1}}><ScrollView ref={ref} contentContainerStyle={{...PAD, paddingBottom: 40}} onContentSizeChange={() => ref.current?.scrollToEnd({animated: true})}><Bg />
        <View style={{...row, justifyContent: 'space-between'}}><Circle bg="rgba(255,255,255,0.8)" onPress={back} label="Close"><Ic n="close" s={16} /></Circle><T style={{fontFamily: F.semi, fontSize: 18}}>Velora Helper</T><View style={{width: 40}} /></View>
        <View style={{alignItems: 'center', marginTop: 22}}>
          <View style={{width: 92, height: 92, borderRadius: 46, backgroundColor: '#0B2A6B', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#5B8FF0'}}><Ic n="ai" c="w" s={40} /></View>
          <T style={{fontFamily: F.semi, fontSize: 18, marginTop: 14}}>{`Hi, ${d.user?.name.split(' ')[0] ?? 'Alex'}!`}</T><T style={{fontFamily: F.semi, fontSize: 20}}>How can I assist you today?</T>
        </View>
        <View style={{backgroundColor: '#fff', borderRadius: 22, padding: 14, marginTop: 20}}>
          <T style={{fontFamily: F.semi, marginBottom: 8}}>Try asking</T>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
            {PROMPTS.map(p => <Tap key={p} onPress={() => ask(p)} accessibilityRole="button" accessibilityLabel={p} style={{width: '48%', backgroundColor: '#F3F7FF', borderRadius: 14, padding: 12, minHeight: 64}}><T style={{fontFamily: F.semi, fontSize: 12}}>{p}</T></Tap>)}
          </View>
        </View>
        {msgs.map((m, i) => <View key={i} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '86%', marginTop: 10, backgroundColor: m.me ? C.blue : '#fff', borderRadius: 16, padding: 12}}><T style={{color: m.me ? '#fff' : C.ink, fontSize: 13, lineHeight: 18}}>{m.t}</T></View>)}
        <View style={{marginTop: 14}}><Sim text="Scripted helper, not an AI model. Answers are computed from the sample data on this device. It gives no financial advice." /></View>
      </ScrollView>
    </View>
  );
}
export function Profile({back, go}: Nav) {
  const {d, signOut, reset} = useApp(); const [m, setM] = useState(''); const [rc, setRc] = useState(false);
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD}><Bg />
        <Top title="More" back={back} />
        <View style={{...card, ...row}}><Avatar t={(d.user?.name ?? 'AM').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase()} size={52} bg="#0E1424" fg="#fff" /><View style={{marginLeft: 12}}><T style={{fontFamily: F.semi, fontSize: 16}}>{d.user?.name ?? 'Guest'}</T><T style={{color: C.grey, fontSize: 12}}>{d.user?.email ?? 'Not signed up'}</T></View></View>
        <View style={{...card, marginTop: 14}}>
          <T style={{fontFamily: F.semi, marginBottom: 6}}>About this study</T>
          <T style={{fontSize: 12, color: C.grey, lineHeight: 18}}>A private study build in React Native, inspired by the Behance project "VELORA - Finance App UI/UX Design" (reference designers credited on Behance). It is not affiliated with them or any bank. Screens that follow the reference: welcome, home, asset detail, payments, analytics, cards, helper. Added by me: sign-up, send, add money, exchange, this page. Sample data only; see CREDITS.</T>
        </View>
        <View style={{marginTop: 14, gap: 10}}>
          {rc ? <View style={card}><T style={{fontFamily: F.semi}}>Reset all sample data?</T><T style={{fontSize: 12, color: C.grey, marginVertical: 6}}>This restores the starting balances and removes your purchases, requests, virtual cards and favourites on this device.</T><View style={{...row, gap: 8}}><View style={{flex: 1}}><Btn label="Confirm reset" onPress={() => { reset(); setRc(false); setM('Sample data restored.'); }} /></View><View style={{flex: 1}}><Btn ghost label="Keep my data" onPress={() => setRc(false)} /></View></View></View> : <Btn ghost label="Reset sample data" onPress={() => setRc(true)} />}
          <Btn ghost label="Sign out" onPress={() => { signOut(); go('welcome'); }} />
        </View>
        {m ? <View style={{marginTop: 10}}><Msg text={m} /></View> : null}
      </ScrollView>
    </View>
  );
}

export function CardPick({go, back}: Nav) {
  const {d, card: setCard} = useApp(); const t = d.card.tint ?? 'blue';
  const src: any = {blue: IMG.card_v_blue, pink: IMG.card_v_pink, orange: IMG.card_v_orange}[t];
  const NAMES: Record<string, string> = {blue: 'Premium \u00B7 Space Blue', pink: 'Premium \u00B7 Sunset Rose', orange: 'Premium \u00B7 Ember'};
  return (
    <View style={{flex: 1}}><Bg />
      <View style={{paddingTop: 56, paddingHorizontal: 18, flex: 1}}>
        <View style={{...row, justifyContent: 'space-between'}}><Circle size={40} bg="rgba(255,255,255,0.8)" onPress={back} label="Back"><Ic n="back" s={18} /></Circle><View style={row}><Ic n="ai" c="b" s={14} /><T style={{fontFamily: F.med, fontSize: 12, marginLeft: 4}}>Personalise your card</T></View><View style={{width: 40}} /></View>
        <View style={{alignItems: 'center', marginTop: 22}}>
          <View style={{width: 200, height: 330}}>
            <Image source={src} style={{width: 200, height: 330}} />
            <View style={{position: 'absolute', left: 14, top: 14}}><Chip><T style={{color: '#fff', fontFamily: F.bold, letterSpacing: 2, fontSize: 13}}>VELORA</T></Chip></View>
            <View style={{position: 'absolute', left: 14, bottom: 64}}><Chip><T style={{color: '#fff', fontFamily: F.semi, fontSize: 15, letterSpacing: 1}}>{'5737 4277\n4925 2858'}</T></Chip></View>
            <View style={{position: 'absolute', left: 14, bottom: 14}}><Chip><T style={{color: '#fff', fontSize: 11}}>{`${d.user?.name ?? 'Your name'}   05/25`}</T></Chip></View>
          </View>
        </View>
        <T style={{fontFamily: F.semi, fontSize: 18, color: '#fff', textAlign: 'center', marginTop: 20}}>{NAMES[t]}</T>
        <T style={{fontSize: 12, color: '#fff', textAlign: 'center', marginTop: 6, paddingHorizontal: 20}}>A card designed for everyday spending, with a refined finish. Sample card art, not a real card.</T>
        <View style={{...row, justifyContent: 'flex-end', gap: 14, marginTop: 18}}>
          {(['blue', 'pink', 'orange'] as const).map(k => <Tap key={k} onPress={() => setCard({tint: k})} accessibilityRole="button" accessibilityLabel={`Colour ${k}`} accessibilityState={{selected: t === k}} style={{width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: t === k ? C.blue : 'transparent', alignItems: 'center', justifyContent: 'center'}}><Image source={{blue: IMG.card_a, pink: IMG.card_pink, orange: IMG.card_orange}[k]} style={{width: 34, height: 34, borderRadius: 17}} /></Tap>)}
        </View>
        <View style={{marginTop: 18}}><Btn label="Get your VELORA card" icon="chev" onPress={() => go('wallet')} /></View>
        <View style={{marginTop: 12}}><Sim text="Onboarding card choice is stored on this device and used on the Cards screen." /></View>
      </View>
    </View>
  );
}
export function Wallet({go, back, say}: Nav) {
  const {d} = useApp(); const src: any = TINT[d.card.tint ?? 'blue'];
  return (
    <View style={{flex: 1}}><Bg />
      <View style={{paddingTop: 56, paddingHorizontal: 18, flex: 1}}>
        <Circle size={40} bg="rgba(255,255,255,0.8)" onPress={back} label="Back"><Ic n="back" s={18} /></Circle>
        <View style={{alignItems: 'center', marginTop: 36}}>
          <View style={{width: 270, height: 164}}><Image source={src} style={{width: 270, height: 164}} />
            <View style={{position: 'absolute', left: 12, top: 12}}><Chip><T style={{color: '#fff', fontFamily: F.bold, letterSpacing: 2, fontSize: 12}}>VELORA</T></Chip></View>
            <View style={{position: 'absolute', left: 12, top: 80}}><Chip><T style={{color: '#fff', fontFamily: F.semi, fontSize: 14, letterSpacing: 1}}>5737 4277 4925 2858</T></Chip></View>
            <View style={{position: 'absolute', left: 12, bottom: 12}}><Chip><T style={{color: '#fff', fontSize: 11}}>{`${d.user?.name ?? 'Your name'}   05/25`}</T></Chip></View></View>
        </View>
        <T style={{fontFamily: F.semi, fontSize: 18, color: '#fff', textAlign: 'center', marginTop: 40, paddingHorizontal: 20}}>Add your VELORA card to your digital wallet today.</T>
        <T style={{fontSize: 12, color: '#fff', textAlign: 'center', marginTop: 8, paddingHorizontal: 24}}>Enjoy secure, seamless payments wherever you go. Sample screen: no wallet is connected.</T>
        <View style={{flex: 1}} />
        <View style={{gap: 10, paddingBottom: 40}}>
          <Btn ghost label="Add to Apple Wallet" onPress={() => say(NA('Apple Wallet'))} />
          <Btn ghost label="Not now" onPress={() => go('signup')} />
          <Sim text="Local simulation: no real card is issued." />
        </View>
      </View>
    </View>
  );
}
export function Spending({back, p}: Nav & {p?: any}) {
  const {d, now} = useApp(); const off = p?.off ?? 0; const base = new Date(now.getFullYear(), now.getMonth() - off, 1); const y = base.getFullYear(), m = base.getMonth(); const sd = spendingDetail(d.txs, y, m);
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD}><Bg />
        <Top title="Spending detail" back={back} />
        <View style={{...card}}><T style={{fontSize: 12, color: C.grey}}>{`${MON[m]} ${y}`}</T><T style={{fontFamily: F.bold, fontSize: 30}}>{eur(sd.sum)}</T><T style={{fontSize: 11, color: C.grey}}>{`${sd.count} payments`}{sd.biggest ? `. Largest: ${sd.biggest.title} ${eur(-sd.biggest.amount)}` : ''}</T></View>
        {sd.count ? <View style={{...card, marginTop: 14, padding: 14}}><T style={{fontFamily: F.semi, marginBottom: 8}}>By category</T>
          {sd.cats.map(c => <View key={c.cat} style={{marginBottom: 8}}><View style={{...row, justifyContent: 'space-between'}}><T style={{fontSize: 12}}>{c.cat}</T><T style={{fontSize: 12, color: C.grey}}>{`${eur(c.v)} · ${c.pct}%`}</T></View><View style={{height: 8, borderRadius: 4, backgroundColor: '#DCE7FF', marginTop: 4}}><View style={{height: 8, borderRadius: 4, backgroundColor: C.blue, width: `${Math.max(2, c.pct)}%`}} /></View></View>)}</View> : <View style={{...card, marginTop: 14}}><T>No spending recorded this month.</T></View>}
        <Sec t="All payments this month" dark />
        <Panel>{sd.list.length ? sd.list.map(t => <TxRow key={t.id} t={t} now={now} />) : <T style={{color: '#fff'}}>Nothing to show.</T>}</Panel>
        <View style={{marginTop: 12}}><Sim text="Computed from your local sample activity." /></View>
      </ScrollView>
    </View>
  );
}

const GLYPH: Record<string, string> = {vlra: 'V', btc: 'B', eth: 'E', usdt: 'T', xrp: 'X', usdc: '$', gusd: 'G'};
const TONE: Record<string, string> = {vlra: '#1F4FD8', btc: '#E08A1E', eth: '#4B5BD8', usdt: '#0E9F6E', xrp: '#0E1424', usdc: '#1F6FD8', gusd: '#0AA5B8'};
const CoinIcon = ({id, size = 40}: {id: string; size?: number}) => id === 'vlra' ? <Logo size={size} /> : <View style={{width: size, height: size, borderRadius: size / 2, backgroundColor: TONE[id], alignItems: 'center', justifyContent: 'center'}}><T style={{fontFamily: F.bold, fontSize: size * 0.4, color: '#fff'}}>{GLYPH[id]}</T></View>;
const eur2 = (n: number) => `€${n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: n < 10 ? 3 : 2})}`;
function CoinRow({a, v, onPress, hold}: {a: AssetT; v: number; onPress: () => void; hold?: string}) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={`${a.name} ${a.sym} ${eur2(v)}, sample change ${a.chg}%`} style={{...row, paddingVertical: 9}}>
      <CoinIcon id={a.id} />
      <View style={{flex: 1, marginLeft: 12}}><T style={{fontFamily: F.semi, color: '#fff'}}>{a.name}</T><T style={{fontSize: 11, color: SUB}}>{hold ?? a.sym}</T></View>
      <View style={{alignItems: 'flex-end'}}><T style={{fontFamily: F.semi, color: '#fff'}}>{eur2(v)}</T><T style={{fontSize: 10, color: a.chg < 0 ? BAD : GOOD}}>{`${a.chg < 0 ? '▼' : a.chg > 0 ? '▲' : ''} ${Math.abs(a.chg).toFixed(2)}% (sample)`}</T></View>
    </Tap>
  );
}
export function Assets({back, go}: Nav) {
  const {d} = useApp();
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD}><Bg />
        <Top title="Assets" back={back} />
        <View style={card}><T style={{fontSize: 12, color: C.grey}}>Assets value (sample prices)</T><T style={{fontFamily: F.bold, fontSize: 28}}>{eur2(ASSETS.reduce((t, x) => t + assetValue(d, x), 0))}</T></View>
        <Sec t="Market (sample)" dark />
        <Panel>{ASSETS.map(x => <CoinRow key={x.id} a={x} v={x.price} hold={`${x.sym}${holdingOf(d, x.id) ? ` · you hold ${holdingOf(d, x.id)}` : ''}`} onPress={() => go('coin', {id: x.id})} />)}</Panel>
        <View style={{marginTop: 12}}><Sim text="Sample assets and prices. Nothing here is real market data and nothing can be traded." /></View>
      </ScrollView>
    </View>
  );
}
const big = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n.toLocaleString('en-US'));
export function Coin({back, go, p}: Nav & {p?: any}) {
  const {d} = useApp(); const a = ASSETS.find(x => x.id === p?.id) ?? ASSETS[0]; const [rg, setRg] = useState('1D'); const cw = Math.min(290, useWindowDimensions().width - 36 - 32);
  const data = useMemo(() => candles(32, RANGES.indexOf(rg) * 13 + a.id.charCodeAt(0), a.price), [rg, a.id, a.price]);
  const stats: [string, string][] = [['Market cap', `€${a.cap.toLocaleString('en-US')}`], ['Volume (24h)', `€${a.vol.toLocaleString('en-US')}`], ['Volume/Market cap (24h)', `${((a.vol / a.cap) * 100).toFixed(2)}%`], ['Circulating Supply', `${big(a.circ)} ${a.sym}`], ['Total Supply', `${big(a.supply)} ${a.sym}`], ['You hold', `${holdingOf(d, a.id)} ${a.sym}`]];
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}><Bg />
        <Top title="" back={back} />
        <View style={card}>
          <View style={row}><CoinIcon id={a.id} size={32} /><View style={{marginLeft: 10}}><T style={{fontFamily: F.semi}}>{a.name}</T><T style={{fontSize: 11, color: C.grey}}>{`${a.name} - ${a.sym}`}</T></View></View>
          <View style={{flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 8}}><T style={{fontFamily: F.bold, fontSize: 28}}>{eur2(a.price)}</T><View style={{marginLeft: 8, backgroundColor: C.blueSoft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2}}><T style={{fontSize: 10, color: a.chg < 0 ? '#B3202A' : C.blue}}>{`${a.chg < 0 ? '▼' : '▲'} ${Math.abs(a.chg).toFixed(2)}% sample`}</T></View></View>
          <View style={{...row, justifyContent: 'space-between', marginVertical: 12}}>
            {RANGES.map(r => <Tap key={r} onPress={() => setRg(r)} accessibilityRole="button" accessibilityLabel={`Range ${r}`} accessibilityState={{selected: r === rg}} style={{paddingHorizontal: 8, height: 24, borderRadius: 6, justifyContent: 'center', backgroundColor: r === rg ? C.blueSoft : 'transparent'}}><T style={{fontSize: 11, color: r === rg ? C.blue : C.grey}}>{r}</T></Tap>)}
          </View>
          <Candles data={data} w={cw} h={170} />
        </View>
        <Panel style={{marginTop: 18}}>{stats.map(([k, v]) => <View key={k} style={{...row, justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.35)'}}><T style={{color: SUB}}>{k}</T><T style={{color: '#fff', fontFamily: F.semi}}>{v}</T></View>)}</Panel>
        <View style={{marginTop: 20}}><Btn label="Buy" onPress={() => go('buy', {id: a.id})} /></View>
        <View style={{marginTop: 12}}><Sim text="Sample chart and figures, not market data. Buying is simulated on this device only." /></View>
      </ScrollView>
    </View>
  );
}
export function Buy({back, p}: Nav & {p?: any}) {
  const {d, buyAsset} = useApp(); const a = ASSETS.find(x => x.id === p?.id) ?? ASSETS[0]; const eurAcc = d.accounts.filter(x => x.code === 'EUR'); const [acc, setAcc] = useState(eurAcc[0]?.id ?? 'a1'); const [v, setV] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  const n = Number(v.replace(',', '.')); const est = Number.isFinite(n) && n > 0 ? Math.round((n / a.price) * 1e6) / 1e6 : 0;
  return (
    <View style={{flex: 1}}><ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled"><Bg />
        <Top title={`Buy ${a.sym}`} back={back} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 16, flexGrow: 0}} contentContainerStyle={{gap: 8}}>{eurAcc.map(x => <Tap key={x.id} onPress={() => setAcc(x.id)} accessibilityRole="button" accessibilityLabel={`Pay from ${x.name}`} accessibilityState={{selected: acc === x.id}} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: acc === x.id ? C.blue : '#fff'}}><T style={{fontFamily: F.med, fontSize: 12, color: acc === x.id ? '#fff' : C.ink}}>{`${x.name} ${eur(x.balance)}`}</T></Tap>)}</ScrollView>
        <Field label="Amount (EUR)" value={v} onChange={setV} placeholder="0.00" kb="decimal-pad" />
        <T style={{color: '#fff', marginBottom: 10}}>{`You get about ${est} ${a.sym} at the sample price ${eur2(a.price)}`}</T>
        {err ? <Msg err text={err} /> : null}
        {done ? <Msg text={done} /> : null}
        <Btn label={`Buy ${a.sym}`} onPress={() => { const e = buyAsset(acc, a.id, v); if (e) { setErr(e); setDone(''); } else { setErr(''); setDone(`Bought ${est} ${a.sym} (simulated).`); setV(''); } }} />
        <View style={{marginTop: 14}}><Sim text={`Simulation: nothing real is bought and no fee is charged. Sample limits €${MIN_BUY} to €${MAX_BUY.toLocaleString('en-US')}.`} /></View>
      </ScrollView>
    </View>
  );
}
