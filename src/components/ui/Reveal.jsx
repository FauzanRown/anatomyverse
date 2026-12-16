import { useInView } from '../../hooks/useInView.js';
import { cn } from '../../utils/text.js';

/** Membungkus konten agar muncul halus (fade + naik) saat pertama kali masuk layar. */
export default function Reveal({ as: Tag = 'div', delay = 0, threshold = 0.15, className, children, ...rest }) {
  const [ref, inView] = useInView({ threshold });
  return (
    <Tag ref={ref} className={cn('reveal', inView && 'is-visible', className)} style={{ '--reveal-delay': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}
