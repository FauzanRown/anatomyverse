import { useEffect, useState } from 'react';
import { checkAsset } from '../services/assetService.js';

/** @returns {'checking'|'available'|'missing'} */
export function useAssetStatus(url) {
  const [status, setStatus] = useState('checking');
  useEffect(() => {
    let alive = true;
    setStatus('checking');
    checkAsset(url).then((ok) => alive && setStatus(ok ? 'available' : 'missing'));
    return () => {
      alive = false;
    };
  }, [url]);
  return status;
}
