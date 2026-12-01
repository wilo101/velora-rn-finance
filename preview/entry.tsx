import React from 'react';
import {createRoot} from 'react-dom/client';
import {View} from 'react-native';
import {Shell} from '../App';
import {Provider} from '../src/store';
import {seed} from '../src/logic';
const q = new URLSearchParams(location.search);
if (q.get('fs')) (globalThis as any).__FS = +q.get('fs')!;
const NOW = q.get('now') ? new Date(q.get('now')!) : new Date('2026-10-28T09:41:00');
const route = (q.get('r') || 'splash').split('|').map(x => { const i = x.indexOf(':'); const n = i < 0 ? x : x.slice(0, i); const p = i < 0 ? '' : x.slice(i + 1); return {n, p: p ? JSON.parse(p) : undefined}; });
const mem: Record<string, string> = {};
// ?persist=1 keeps data in the browser's localStorage (survives reload); otherwise memory only, so screenshots start clean.
const storage = (q.get('persist') ? {getItem: async (k: string) => localStorage.getItem(k), setItem: async (k: string, v: string) => localStorage.setItem(k, v)} : {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}}) as any;
const base = seed();
const initial = q.get('guest') ? base : {...base, user: {name: 'Alex Morgan', email: 'alex@example.com'}, seen: true};
createRoot(document.getElementById('root')!).render(
  <View style={{width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#fff'}}>
    <Provider clock={() => NOW} storage={storage} initial={initial}><Shell initial={route} toast0={q.get('toast') ?? undefined} /></Provider>
  </View>,
);
