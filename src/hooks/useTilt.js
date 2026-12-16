import { useCallback, useRef } from 'react';

const MAX_DEG = 6;

/**
 * Efek miring 3D halus mengikuti kursor (hanya mouse/pen; tidak aktif untuk sentuhan
 * atau bila pengguna memilih "kurangi gerakan").
 */
export function useTilt() {
  const ref = useRef(null);
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const onPointerMove = useCallback((e) => {
    const el = ref.current;
    if (!el || reduce || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; // 0..1
    const y = (e.clientY - r.top) / r.height;
    el.style.transition = 'transform 120ms ease-out';
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * MAX_DEG * 2}deg) rotateY(${(x - 0.5) * MAX_DEG * 2}deg) translateY(-4px)`;
    el.style.setProperty('--gx', `${x * 100}%`);
    el.style.setProperty('--gy', `${y * 100}%`);
  }, [reduce]);

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = '';
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
