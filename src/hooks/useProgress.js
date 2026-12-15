import { useEffect, useState } from 'react';
import { loadState, subscribe } from '../services/storage.js';

/** State progres belajar dari LocalStorage, ikut ter-update bila berubah. */
export function useProgress() {
  const [state, setState] = useState(() => loadState());
  useEffect(() => {
    const unsub = subscribe(setState);
    const onStorage = (e) => {
      if (e.key && e.key.startsWith('anatomyverse')) setState(loadState());
    };
    window.addEventListener('storage', onStorage);
    return () => {
      unsub();
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  return state;
}
