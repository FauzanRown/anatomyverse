import { Component } from 'react';
import { ErrorState } from './ui/States.jsx';

/** Menangkap error render agar aplikasi tidak menampilkan layar kosong. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('[AnatomyVerse] Error tak terduga:', error, info);
  }

  render() {
    if (this.state.error) {
      const chunkError = /dynamically imported module|Failed to fetch/i.test(this.state.error.message);
      return (
        <div className="container-av py-24">
          <ErrorState
            title={chunkError ? 'Gagal memuat halaman' : 'Terjadi kesalahan pada aplikasi'}
            message={chunkError ? 'Periksa koneksi internet Anda lalu muat ulang halaman.' : this.state.error.message}
            action={
              <button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">
                Muat ulang
              </button>
            }
          />
        </div>
      );
    }
    return this.props.children;
  }
}
