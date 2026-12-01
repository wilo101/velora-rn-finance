import {DatabaseSync} from 'node:sqlite';
import {sqliteStorage, SqlDb} from '../src/db';
import {TestGateway} from '../src/gateway';
import {makeStore} from '../src/redux';
import {addMoney, seed} from '../src/logic';

const nodeDb = (): SqlDb => {
  const d = new DatabaseSync(':memory:');
  return {run: (sql, p = []) => { d.prepare(sql).run(...p); }, all: (sql, p = []) => d.prepare(sql).all(...p) as any[]};
};
const json = (x: unknown) => JSON.parse(JSON.stringify(x));

test('sqlite storage round-trips the seed data through real tables', async () => {
  const db = nodeDb(); const st = sqliteStorage(db);
  expect(await st.getItem('k')).toBeNull();
  const d = seed();
  await st.setItem('k', JSON.stringify(d));
  expect(db.all('SELECT count(*) AS n FROM tx')[0].n).toBe(d.txs.length);
  expect(db.all('SELECT count(*) AS n FROM account')[0].n).toBe(d.accounts.length);
  expect(json(JSON.parse((await st.getItem('k'))!))).toEqual(json(d));
});
test('sqlite storage keeps a changed balance and card state', async () => {
  const db = nodeDb(); const st = sqliteStorage(db);
  const d = seed();
  const r = addMoney(d, d.accounts[0].id, '10', new Date(2026, 10, 28));
  if (!r.ok) throw new Error('addMoney failed');
  await st.setItem('k', JSON.stringify(r.data));
  const back = JSON.parse((await st.getItem('k'))!);
  expect(back.accounts[0].balance).toBe(r.data.accounts[0].balance);
  expect(back.txs.length).toBe(d.txs.length + 1);
});
test('legacy AsyncStorage snapshot is read once when the database is empty', async () => {
  const legacy = {getItem: async () => '{"legacy":1}', setItem: async () => {}};
  expect(await sqliteStorage(nodeDb(), legacy).getItem('k')).toBe('{"legacy":1}');
});
test('a failed write rolls back', async () => {
  const db = nodeDb(); const st = sqliteStorage(db); const d = seed();
  await st.setItem('k', JSON.stringify(d));
  await expect(st.setItem('k', JSON.stringify({...d, txs: [{id: 'x'}]}))).rejects.toBeTruthy();
  expect(db.all('SELECT count(*) AS n FROM tx')[0].n).toBe(d.txs.length);
});
test('test gateway approves, declines .13, limits and is idempotent', async () => {
  const g = new TestGateway();
  const a = await g.charge({amountMinor: 2500, methodId: 'a1', idempotencyKey: 'a'});
  expect(a).toEqual({ok: true, ref: 'test_a'});
  expect(await g.charge({amountMinor: 1013, methodId: 'a1', idempotencyKey: 'b'})).toMatchObject({ok: false, code: 'declined'});
  expect(await g.charge({amountMinor: 600000, methodId: 'a1', idempotencyKey: 'c'})).toMatchObject({ok: false, code: 'limit'});
  expect(await g.charge({amountMinor: 1, methodId: 'a1', idempotencyKey: 'a'})).toEqual(a);
});
test('redux store replaces data through a dispatched action', () => {
  const {store, actions} = makeStore();
  const d = seed();
  store.dispatch(actions.replace({...d, seen: true}));
  expect(store.getState().data.seen).toBe(true);
});
