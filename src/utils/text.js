/** Memecah teks menjadi kalimat untuk subtitle & narasi Web Speech. */
export function splitSentences(text) {
  if (!text) return [];
  const parts = text
    .replace(/\s+/g, ' ')
    .match(/[^.!?…]+(?:[.!?…]+|$)/g);
  return (parts || [text]).map((s) => s.trim()).filter(Boolean);
}

/** Parser WebVTT sederhana → [{ start, end, text }] (detik). */
export function parseVtt(raw) {
  const toSec = (t) => {
    const p = t.trim().split(':').map(Number);
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
  };
  const cues = [];
  raw.replace(/\r/g, '').split('\n\n').forEach((block) => {
    const lines = block.split('\n').filter(Boolean);
    const idx = lines.findIndex((l) => l.includes('-->'));
    if (idx === -1) return;
    const [a, b] = lines[idx].split('-->');
    cues.push({ start: toSec(a), end: toSec(b.trim().split(' ')[0]), text: lines.slice(idx + 1).join(' ') });
  });
  return cues;
}

/** Estimasi cue subtitle proporsional panjang kalimat bila VTT tidak tersedia. */
export function estimateCues(sentences, duration) {
  const total = sentences.reduce((n, s) => n + s.length, 0) || 1;
  let t = 0;
  return sentences.map((text) => {
    const d = (text.length / total) * duration;
    const cue = { start: t, end: t + d, text };
    t += d;
    return cue;
  });
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
