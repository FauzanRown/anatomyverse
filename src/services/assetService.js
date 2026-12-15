/**
 * Mendeteksi apakah sebuah file aset benar-benar ada.
 * Server pengembangan / hosting SPA sering mengembalikan index.html (200) untuk path
 * yang tidak ada, jadi selain status kita juga memeriksa content-type.
 */
const cache = new Map();

async function probe(url) {
  const attempt = async (method) => {
    const res = await fetch(url, { method, cache: 'no-cache', headers: method === 'GET' ? { Range: 'bytes=0-0' } : {} });
    return res;
  };
  try {
    let res = await attempt('HEAD');
    if (res.status === 405 || res.status === 501) res = await attempt('GET');
    if (!res.ok) return false;
    const type = (res.headers.get('content-type') || '').toLowerCase();
    if (type.includes('text/html')) return false;
    const length = res.headers.get('content-length');
    if (length !== null && Number(length) === 0) return false;
    return true;
  } catch {
    return false;
  }
}

export function checkAsset(url) {
  if (!url) return Promise.resolve(false);
  if (!cache.has(url)) cache.set(url, probe(url));
  return cache.get(url);
}

export function clearAssetCache() {
  cache.clear();
}
