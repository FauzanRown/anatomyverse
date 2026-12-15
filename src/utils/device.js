/** Pemeriksaan kemampuan perangkat/browser untuk 3D dan AR. */
export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

export function getArSupport() {
  const secure = window.isSecureContext;
  const media = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const webgl = hasWebGL();
  return { secure, media, webgl, supported: secure && media && webgl };
}

/** Menerjemahkan error getUserMedia menjadi pesan yang mudah dipahami. */
export function describeCameraError(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') {
    return { code: 'denied', title: 'Izin kamera ditolak', message: 'Izinkan akses kamera melalui ikon gembok/kamera di address bar browser, lalu coba lagi.' };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return { code: 'unavailable', title: 'Kamera tidak ditemukan', message: 'Perangkat ini tidak memiliki kamera yang dapat digunakan. Coba gunakan smartphone atau sambungkan webcam.' };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return { code: 'busy', title: 'Kamera sedang digunakan', message: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.' };
  }
  if (name === 'NotSupportedError' || name === 'TypeError') {
    return { code: 'unsupported', title: 'Akses kamera tidak didukung', message: 'Browser atau konteks halaman ini tidak mendukung akses kamera. Gunakan browser terbaru melalui HTTPS.' };
  }
  return { code: 'unknown', title: 'Kamera gagal dimulai', message: err?.message || 'Terjadi kesalahan tidak dikenal saat membuka kamera.' };
}
