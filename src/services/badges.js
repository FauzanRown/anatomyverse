import { Activity, ClipboardCheck, Compass, Footprints, GraduationCap, Headphones, ScanLine, ScanSearch, Trophy } from 'lucide-react';
import { ORGANS } from '../data/organs/index.js';

/** Definisi badge. `check(state)` mengembalikan true bila badge diraih. */
export const BADGES = [
  { id: 'first-step', title: 'Langkah Pertama', description: 'Membuka halaman detail organ pertama.', icon: Footprints, check: (s) => s.visitedOrgans.length >= 1 },
  { id: 'explorer', title: 'Penjelajah Tubuh', description: 'Menjelajahi seluruh 8 organ.', icon: Compass, check: (s) => ORGANS.every((o) => s.visitedOrgans.includes(o.id)) },
  { id: 'first-quiz', title: 'Pemula Kuis', description: 'Menyelesaikan kuis pertama.', icon: ClipboardCheck, check: (s) => s.quizAttempts.length >= 1 },
  { id: 'perfect', title: 'Skor Sempurna', description: 'Mendapat nilai 100% pada sebuah kuis.', icon: Trophy, check: (s) => s.quizAttempts.some((a) => a.pct === 100) },
  { id: 'detective', title: 'Detektif Anatomi', description: 'Nilai ≥ 80% pada mode Tebak Bagian Organ.', icon: ScanSearch, check: (s) => s.quizAttempts.some((a) => a.mode === 'parts' && a.pct >= 80) },
  { id: 'scholar', title: 'Cendekia Organ', description: 'Nilai ≥ 80% pada kuis 4 organ berbeda.', icon: GraduationCap, check: (s) => new Set(s.quizAttempts.filter((a) => a.mode === 'mcq' && a.organId !== 'all' && a.pct >= 80).map((a) => a.organId)).size >= 4 },
  { id: 'listener', title: 'Pendengar Setia', description: 'Memutar narasi sebanyak 5 kali.', icon: Headphones, check: (s) => s.narrationsPlayed >= 5 },
  { id: 'ar-pioneer', title: 'Pionir AR', description: 'Berhasil mendeteksi marker AR.', icon: ScanLine, check: (s) => s.arDetections >= 1 },
  { id: 'simulator', title: 'Pengamat Simulasi', description: 'Menjalankan semua simulasi ilustratif.', icon: Activity, check: (s) => ['heart', 'lungs', 'kidneys'].every((id) => s.simulationsPlayed.includes(id)) },
];

export function evaluateBadges(state) {
  return BADGES.map((b) => ({ ...b, earned: !!b.check(state) }));
}
