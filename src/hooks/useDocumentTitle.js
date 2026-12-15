import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · AnatomyVerse` : 'AnatomyVerse — Explore The Human Body in 3D';
  }, [title]);
}
