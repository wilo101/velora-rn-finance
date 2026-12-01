// SQLite persistence: accounts and transactions are real tables; the remaining fields are rows in a key/value table.
// Storage shape matches AsyncStorage so the Provider and tests can swap it. The native module is required lazily so Jest can inject Node SQLite.
type P = (string | number | null)[];
export type SqlDb = {run(sql: string, params?: P): void; all(sql: string, params?: P): Record<string, any>[]};
export type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};

export function openNativeDb(): SqlDb {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {open} = require('@op-engineering/op-sqlite');
  const db = open({name: 'velora.db'});
  return {run: (sql, p) => { db.executeSync(sql, p); }, all: (sql, p) => (db.executeSync(sql, p).rows ?? []) as Record<string, any>[]};
}
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS account (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, name TEXT NOT NULL, code TEXT NOT NULL, balance REAL NOT NULL, chg REAL NOT NULL)',
  'CREATE TABLE IF NOT EXISTS tx (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, title TEXT NOT NULL, cat TEXT NOT NULL, amount REAL NOT NULL, ts TEXT NOT NULL, card INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
];
const KV = ['user', 'seen', 'card', 'seq', 'requests', 'read', 'vcards', 'favs', 'holdings'];

export function sqliteStorage(db: SqlDb, legacy?: Storage): Storage {
  SCHEMA.forEach(s => db.run(s));
  return {
    async getItem(key) {
      const kv = db.all('SELECT k, v FROM kv');
      if (kv.length === 0) return legacy ? legacy.getItem(key) : null; // one-time read of the old AsyncStorage snapshot
      const o: Record<string, any> = {};
      kv.forEach(r => { o[r.k] = JSON.parse(String(r.v)); });
      o.accounts = db.all('SELECT id,name,code,balance,chg FROM account ORDER BY pos').map(r => ({id: r.id, name: r.name, code: r.code, balance: Number(r.balance), chg: Number(r.chg)}));
      o.txs = db.all('SELECT id,title,cat,amount,ts,card FROM tx ORDER BY pos').map(r => {
        const t: any = {id: r.id, title: r.title, cat: r.cat, amount: Number(r.amount), ts: r.ts};
        if (Number(r.card)) t.card = true;
        return t;
      });
      return JSON.stringify(o);
    },
    async setItem(_key, value) {
      const d = JSON.parse(value);
      db.run('BEGIN');
      try {
        db.run('DELETE FROM account'); db.run('DELETE FROM tx'); db.run('DELETE FROM kv');
        d.accounts.forEach((a: any, i: number) => db.run('INSERT INTO account (pos,id,name,code,balance,chg) VALUES (?,?,?,?,?,?)', [i, a.id, a.name, a.code, a.balance, a.chg]));
        d.txs.forEach((t: any, i: number) => db.run('INSERT INTO tx (pos,id,title,cat,amount,ts,card) VALUES (?,?,?,?,?,?,?)', [i, t.id, t.title, t.cat, t.amount, t.ts, t.card ? 1 : 0]));
        KV.forEach(k => db.run('INSERT INTO kv (k,v) VALUES (?,?)', [k, JSON.stringify(d[k] === undefined ? null : d[k])]));
        db.run('COMMIT');
      } catch (e) { db.run('ROLLBACK'); throw e; }
    },
  };
}
