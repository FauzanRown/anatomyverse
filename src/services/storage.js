/**
 * Penyimpanan lokal (LocalStorage) untuk progres belajar dan skor kuis.
 * Tidak ada data yang dikirim ke server.
 */
const KEY = 'anatomyverse:v1';

const DEFAULT_STATE = {
  visitedOrgans: [],
  lastOrgan: null, // { id, at } organ terakhir yang dibuka (widget "Lanjutkan belajar")
  quizAttempts: [], // { id, mode, organId, score, total, date }
  bestScores: {}, // key: `${mode}:${organId}` → persentase terbaik
  arDetections: 0,
  narrationsPlayed: 0,
  simulationsPlayed: [],
};

const listeners = new Set();

function safeParse(raw) {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadState() {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_STATE };
  const parsed = safeParse(localStorage.getItem(KEY));
  return { ...DEFAULT_STATE, ...(parsed || {}) };
}

function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // penyimpanan penuh atau diblokir (mode privat) — abaikan dengan aman
  }
  listeners.forEach((fn) => fn(state));
}

export function updateState(updater) {
  const next = updater(loadState());
  saveState(next);
  return next;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function markOrganVisited(organId) {
  return updateState((s) => ({
    ...s,
    visitedOrgans: s.visitedOrgans.includes(organId) ? s.visitedOrgans : [...s.visitedOrgans, organId],
    lastOrgan: { id: organId, at: Date.now() },
  }));
}

export function recordQuizAttempt({ mode, organId, score, total }) {
  const pct = total ? Math.round((score / total) * 100) : 0;
  const key = `${mode}:${organId}`;
  return updateState((s) => ({
    ...s,
    quizAttempts: [
      { id: Date.now(), mode, organId, score, total, pct, date: new Date().toISOString() },
      ...s.quizAttempts,
    ].slice(0, 50),
    bestScores: { ...s.bestScores, [key]: Math.max(s.bestScores[key] ?? 0, pct) },
  }));
}

export function recordArDetection() {
  return updateState((s) => ({ ...s, arDetections: s.arDetections + 1 }));
}

export function recordNarration() {
  return updateState((s) => ({ ...s, narrationsPlayed: s.narrationsPlayed + 1 }));
}

export function recordSimulation(id) {
  return updateState((s) =>
    s.simulationsPlayed.includes(id) ? s : { ...s, simulationsPlayed: [...s.simulationsPlayed, id] },
  );
}

export function resetProgress() {
  saveState({ ...DEFAULT_STATE });
}
