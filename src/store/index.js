import { configureStore } from '@reduxjs/toolkit';
import { reducers } from './slices';

export const store = configureStore({ reducer: reducers });

// persist dashboard patient info between visits
store.subscribe(() => {
  try { localStorage.setItem('mrs_patient', JSON.stringify(store.getState().patient)); } catch { /* ignore */ }
});
