import type {Storage} from './src/db';
import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, Platform, StatusBar, View} from 'react-native';
import {Assets, Coin, Buy, Spending, Accounts, Analytics, AddMoney, Notifs, RequestMoney, TopUp, AI, Asset, CardPick, Cards, Exchange, Home, Payments, Profile, Send, SignUp, Splash, Wallet, Welcome} from './src/screens';
import {Text} from 'react-native';
import {Provider} from './src/store';
import {Ic, Tap} from './src/ui';
import {IMG} from './src/img';
import {Image} from 'react-native';

type Route = {n: string; p?: any};
const NATIVE = Platform.OS !== 'web';
const TABS = [['home', 'home'], ['cards', 'card'], ['payments', 'send'], ['analytics', 'chart']];

export function Shell({initial, toast0}: {initial?: Route[]; toast0?: string}) {
  const [stack, setStack] = useState<Route[]>(initial ?? [{n: 'splash'}]);
  const cur = stack[stack.length - 1];
  const ROOTS = ['home', 'cards', 'payments', 'analytics', 'welcome', 'splash'];
  const go = (n: string, p?: any) => setStack(s => (ROOTS.includes(n) ? [{n, p}] : [...s, {n, p}]));
  const back = () => setStack(s => (s.length > 1 ? s.slice(0, -1) : [{n: 'home'}]));
  const enter = useRef(new Animated.Value(1)).current;
  const key = stack.length + cur.n;
  useEffect(() => { enter.setValue(0); Animated.timing(enter, {toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE}).start(); }, [key]); // eslint-disable-line
  const [toast, setToast] = useState(toast0 ?? '');
  const tRef = useRef<any>(null);
  const say = (m: string) => { setToast(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(''), 2600); };
  useEffect(() => () => clearTimeout(tRef.current), []);
  const nav = {go, back, say};
  let body: React.ReactNode;
  switch (cur.n) {
    case 'welcome': body = <Welcome {...nav} />; break;
    case 'cardpick': body = <CardPick {...nav} />; break;
    case 'wallet': body = <Wallet {...nav} />; break;
    case 'signup': body = <SignUp {...nav} />; break;
    case 'home': body = <Home {...nav} />; break;
    case 'asset': body = <Asset {...nav} p={cur.p} />; break;
    case 'payments': body = <Payments {...nav} />; break;
    case 'send': body = <Send {...nav} p={cur.p} />; break;
    case 'addmoney': body = <AddMoney {...nav} p={cur.p} />; break;
    case 'exchange': body = <Exchange {...nav} />; break;
    case 'analytics': body = <Analytics {...nav} />; break;
    case 'cards': body = <Cards {...nav} />; break;
    case 'accounts': body = <Accounts {...nav} />; break;
    case 'request': body = <RequestMoney {...nav} />; break;
    case 'topup': body = <TopUp {...nav} />; break;
    case 'notifs': body = <Notifs {...nav} />; break;
    case 'assets': body = <Assets {...nav} />; break;
    case 'coin': body = <Coin {...nav} p={cur.p} />; break;
    case 'buy': body = <Buy {...nav} p={cur.p} />; break;
    case 'spending': body = <Spending {...nav} p={cur.p} />; break;
    case 'ai': body = <AI {...nav} />; break;
    case 'profile': body = <Profile {...nav} />; break;
    default: body = <Splash {...nav} p={cur.p} />;
  }
  const tab = ROOTS.includes(cur.n) && cur.n !== 'welcome' && cur.n !== 'splash' ? cur.n : null;
  const navShown = tab || ['asset', 'send', 'addmoney', 'exchange', 'profile', 'accounts', 'request', 'topup', 'notifs', 'spending', 'assets', 'coin', 'buy'].includes(cur.n);
  const active = tab ?? (cur.n === 'spending' ? 'analytics' : ['send', 'request', 'topup'].includes(cur.n) ? 'payments' : 'home');
  return (
    <View style={{flex: 1, backgroundColor: '#EEF3FB'}}>
      <StatusBar barStyle="dark-content" />
      <Animated.View style={{flex: 1, opacity: enter}}>{body}</Animated.View>
      {toast ? <View pointerEvents="none" accessibilityRole="alert" style={{position: 'absolute', left: 24, right: 24, bottom: 100, backgroundColor: 'rgba(14,20,36,0.92)', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16}}><Text style={{color: '#fff', fontFamily: 'Urbanist_500Medium', fontSize: 13, textAlign: 'center'}}>{toast}</Text></View> : null}
      {navShown && cur.n !== 'ai' ? (
        <View pointerEvents="box-none" style={{position: 'absolute', left: 16, right: 16, bottom: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
          <View style={{flexDirection: 'row', height: 60, borderRadius: 30, backgroundColor: 'rgba(236,242,255,0.94)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'space-around', flex: 1, marginRight: 12, paddingHorizontal: 8}}>
            {TABS.map(([r, ic]) => (
              <Tap key={r} onPress={() => go(r)} accessibilityRole="button" accessibilityLabel={r} accessibilityState={{selected: active === r}} style={{width: active === r ? 66 : 48, height: 44, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center'}}>
                {active === r ? <Image source={IMG.btn} resizeMode="stretch" style={{position: 'absolute', width: '100%', height: '100%'}} /> : null}
                <Ic n={ic} c={active === r ? 'w' : 'k'} s={22} />
              </Tap>
            ))}
          </View>
          <Tap onPress={() => go('ai')} accessibilityRole="button" accessibilityLabel="Velora helper" style={{width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(236,242,255,0.94)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center'}}>
            <Ic n="ai" c="k" s={24} />
          </Tap>
        </View>
      ) : null}
    </View>
  );
}
export default function App({storage}: {storage?: Storage} = {}) { return <Provider storage={storage}><Shell /></Provider>; }
