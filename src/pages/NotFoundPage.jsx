import { Compass } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/States.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage({ message }) {
  useDocumentTitle('Halaman tidak ditemukan');
  return (
    <div className="container-av py-24">
      <EmptyState
        icon={Compass}
        title="404 — Halaman tidak ditemukan"
        message={message ?? 'Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.'}
        action={
          <div className="flex gap-2">
            <Button to="/" variant="secondary" size="sm">
              Ke beranda
            </Button>
            <Button to="/explore" size="sm">
              Explore Anatomy
            </Button>
          </div>
        }
      />
    </div>
  );
}
