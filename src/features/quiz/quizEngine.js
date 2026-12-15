import { QUIZ_BANK } from '../../data/quiz.js';
import { getOrgan, ORGANS } from '../../data/organs/index.js';
import { shuffle } from '../../utils/text.js';

/** Mengacak urutan opsi sambil menjaga indeks jawaban benar. */
function shuffleOptions(options, answer) {
  const tagged = options.map((text, i) => ({ text, correct: i === answer }));
  const mixed = shuffle(tagged);
  return { options: mixed.map((o) => o.text), answer: mixed.findIndex((o) => o.correct) };
}

/** Kuis pilihan ganda. organId = 'all' → campuran 10 soal acak dari semua organ. */
export function buildMcqQuiz(organId) {
  const pool =
    organId === 'all'
      ? shuffle(Object.entries(QUIZ_BANK).flatMap(([id, qs]) => qs.map((q) => ({ ...q, organId: id })))).slice(0, 10)
      : shuffle((QUIZ_BANK[organId] ?? []).map((q) => ({ ...q, organId })));
  return pool.map((q, i) => ({ id: `${q.organId}-${i}`, organId: q.organId, question: q.q, explanation: q.explanation, ...shuffleOptions(q.options, q.answer) }));
}

/** Mode "Tebak bagian organ": soal dibangkitkan dari data hotspot. */
export function buildPartsQuiz(organId) {
  const organs = organId === 'all' ? ORGANS : [getOrgan(organId)].filter(Boolean);
  const candidates = organs.flatMap((o) => o.hotspots.map((h) => ({ organ: o, hotspot: h })));
  const picked = shuffle(candidates).slice(0, organId === 'all' ? 8 : Math.min(6, candidates.length));
  return picked.map(({ organ, hotspot }, i) => {
    const distractors = shuffle(organ.hotspots.filter((h) => h.id !== hotspot.id)).slice(0, 3).map((h) => h.name);
    const { options, answer } = shuffleOptions([hotspot.name, ...distractors], 0);
    return {
      id: `parts-${organ.id}-${hotspot.id}-${i}`,
      organId: organ.id,
      question: `Bagian ${organ.name} manakah yang memiliki fungsi berikut?`,
      clue: hotspot.function,
      hint: hotspot.description,
      options,
      answer,
      explanation: `${hotspot.name}: ${hotspot.description} Fungsinya: ${hotspot.function}`,
    };
  });
}
