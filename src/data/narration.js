import { AUDIO_CONFIG, assetUrl } from '../config/assets.js';

/**
 * Membangun daftar trek narasi untuk sebuah organ dari data kontennya.
 * Teks narasi = teks yang ditampilkan, sehingga subtitle & transkrip selalu tersedia.
 * File audio rekaman (opsional) : /public/audio/<organ>/<trackId>.mp3
 * Subtitle tersinkron (opsional): /public/audio/<organ>/<trackId>.vtt
 */
export function buildNarrationTracks(organ) {
  const c = organ.content;
  const base = organ.assets.audio.basePath;
  const make = (id, title, text) => ({
    id,
    title,
    text,
    src: assetUrl(`${base}/${id}.${AUDIO_CONFIG.extension}`),
    subtitleSrc: assetUrl(`${base}/${id}.${AUDIO_CONFIG.subtitleExtension}`),
  });

  const tracks = [
    make('overview', 'Penjelasan umum', `${organ.name}. ${c.definition} ${c.location}`),
    make('structure', 'Struktur anatomi', c.structure),
    make('function', 'Fungsi', c.functions.map((f) => `${f.title}: ${f.text}`).join(' ')),
    make(
      'how-it-works',
      'Cara kerja',
      `${c.mechanism.intro} ${c.mechanism.steps.map((s, i) => `Tahap ${i + 1}, ${s.title}. ${s.text}`).join(' ')}`,
    ),
    make('diseases', 'Gangguan & penyakit', c.diseases.map((d) => `${d.name}. ${d.description}`).join(' ')),
  ];
  return tracks;
}

export function buildHotspotTrack(organ, hotspot) {
  const base = organ.assets.audio.basePath;
  const id = `part-${hotspot.id}`;
  return {
    id,
    title: `Bagian: ${hotspot.name}`,
    text: `${hotspot.name}. ${hotspot.description} Fungsi: ${hotspot.function}`,
    src: assetUrl(`${base}/${id}.${AUDIO_CONFIG.extension}`),
    subtitleSrc: assetUrl(`${base}/${id}.${AUDIO_CONFIG.subtitleExtension}`),
  };
}

/** Daftar seluruh nama file audio yang diharapkan untuk satu organ (dipakai README & halaman About). */
export function expectedAudioFiles(organ) {
  return [
    ...buildNarrationTracks(organ).map((t) => t.id),
    ...organ.hotspots.map((h) => `part-${h.id}`),
  ].map((id) => `${organ.assets.audio.basePath}/${id}.${AUDIO_CONFIG.extension}`);
}
