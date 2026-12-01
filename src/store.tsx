import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {Provider as ReduxProvider, useSelector} from 'react-redux';
import {makeStore} from './redux';
import {PaymentGateway, TestGateway} from './gateway';
import {openNativeDb, sqliteStorage} from './db';
import {migrate, buyAsset, toggleFav, addMoney, addVCard, removeVCard, toggleVCard, Tint, cancelRequest, CardState, Data, exchange, markAllRead, mobileTopUp, openAccount, requestMoney, Res, seed, send, setCard, simulatePaid} from './logic';

export const KEY = 'velora-study.v1';
type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};
type Ctx = {
  d: Data; now: Date; ready: boolean; signUp: (name: string, email: string) => void; signOut: () => void; markSeen: () => void;
  send: (c: string, a: string, v: string) => string | null; addMoney: (a: string, v: string) => Promise<string | null>; gatewayLabel: string; exchange: (f: string, t: string, v: string) => string | null;
  card: (p: Partial<CardState>) => void; reset: () => void;
  openAccount: (n: string, c: string) => string | null; request: (c: string, v: string, note: string) => string | null; cancelRequest: (id: string) => string | null;
  simulatePaid: (id: string, a: string) => string | null; buyAsset: (acc: string, asset: string, v: string) => string | null; toggleFav: (id: string) => string | null; addVCard: (n: string, t: Tint, l: number) => string | null; toggleVCard: (id: string) => string | null; removeVCard: (id: string) => string | null; topUp: (a: string, p: string, ph: string, v: string) => string | null; readAll: () => void;
};
const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

let defaultStorage: Storage | null = null;
const getDefaultStorage = (): Storage => {
  if (!defaultStorage) {
    try { defaultStorage = sqliteStorage(openNativeDb(), AsyncStorage as unknown as Storage); }
    catch { defaultStorage = AsyncStorage as unknown as Storage; }
  }
  return defaultStorage;
};

export function Provider({children, clock, storage, initial, gateway}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; initial?: Data; gateway?: PaymentGateway}) {
  const rs = useMemo(() => makeStore(initial), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <ReduxProvider store={rs.store}><Inner rs={rs} clock={clock} storage={storage} gateway={gateway}>{children}</Inner></ReduxProvider>;
}

function Inner({children, clock, storage, gateway, rs}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; gateway?: PaymentGateway; rs: ReturnType<typeof makeStore>}) {
  const store = useMemo(() => storage ?? getDefaultStorage(), [storage]);
  const gw = useRef<PaymentGateway>(gateway ?? new TestGateway());
  const clockRef = useRef(clock ?? (() => new Date()));
  const d = useSelector((x: {data: Data}) => x.data);
  const ref = useRef(d);
  ref.current = d;
  const [ready, setReady] = useState(false);
  const commit = useCallback((n: Data) => { ref.current = n; rs.store.dispatch(rs.actions.replace(n)); store.setItem(KEY, JSON.stringify(n)).catch(() => {}); }, [store, rs]);
  useEffect(() => {
    store.getItem(KEY).then(v => { if (v) { try { const o = JSON.parse(v); if (o && Array.isArray(o.accounts) && Array.isArray(o.txs) && o.card) { const n = migrate(o); ref.current = n; rs.store.dispatch(rs.actions.replace(n)); } } catch {} } }).catch(() => {}).finally(() => setReady(true));
  }, [store, rs]);
  const run = (r: Res<string>) => { if (r.ok) { commit(r.data); return null; } return r.error; };
  const api: Ctx = {
    d, now: clockRef.current(), ready,
    signUp: (name, email) => commit({...ref.current, user: {name, email}}), signOut: () => commit({...ref.current, user: null}), markSeen: () => commit({...ref.current, seen: true}),
    send: (c, a, v) => run(send(ref.current, c, a, v, clockRef.current())), gatewayLabel: gw.current.label, addMoney: async (a, v) => {
      const pre = addMoney(ref.current, a, v, clockRef.current()); if (!pre.ok) return pre.error;
      const amt = Math.round(Number(v.replace(',', '.')) * 100);
      const g = await gw.current.charge({amountMinor: amt, methodId: a, idempotencyKey: `topup-${ref.current.seq}-${amt}`});
      if (!g.ok) return g.message;
      return run(addMoney(ref.current, a, v, clockRef.current()));
    },
    exchange: (f, t, v) => run(exchange(ref.current, f, t, v, clockRef.current())), card: p => commit(setCard(ref.current, p)),
    reset: () => commit({...seed(), seen: true, user: ref.current.user}),
    buyAsset: (acc, as, v) => run(buyAsset(ref.current, acc, as, v, clockRef.current())),
    toggleFav: id => run(toggleFav(ref.current, id)),
    addVCard: (n, t, l) => run(addVCard(ref.current, n, t, l)), toggleVCard: id => run(toggleVCard(ref.current, id)), removeVCard: id => run(removeVCard(ref.current, id)),
    openAccount: (n, c) => run(openAccount(ref.current, n, c)), request: (c, v, note) => run(requestMoney(ref.current, c, v, note, clockRef.current())), cancelRequest: id => run(cancelRequest(ref.current, id)),
    simulatePaid: (id, a) => run(simulatePaid(ref.current, id, a, clockRef.current())), topUp: (a, p, ph, v) => run(mobileTopUp(ref.current, a, p, ph, v, clockRef.current())), readAll: () => commit(markAllRead(ref.current)),
  };
  return <AppCtx.Provider value={api}>{children}</AppCtx.Provider>;
}
