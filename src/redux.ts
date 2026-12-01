import {configureStore, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Data, seed} from './logic';

// One slice holds the whole app data. The pure logic functions in logic.ts compute each next Data
// and the store replaces it, so every change is a dispatched action and is visible to Redux tooling.
export function makeStore(initial?: Data) {
  const slice = createSlice({
    name: 'velora',
    initialState: (initial ?? seed()) as Data,
    reducers: {
      replace: (_s, a: PayloadAction<Data>) => a.payload,
    },
  });
  const store = configureStore({reducer: {data: slice.reducer}, middleware: g => g({serializableCheck: false, immutableCheck: false})});
  return {store, actions: slice.actions};
}
