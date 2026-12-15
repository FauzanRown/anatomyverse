# Audio narator

Struktur: `public/audio/<organ>/<trackId>.mp3` (+ opsional `<trackId>.vtt` untuk subtitle tersinkron).

trackId: `overview`, `structure`, `function`, `how-it-works`, `diseases`, dan `part-<hotspotId>` untuk setiap bagian organ.

Contoh: `public/audio/heart/overview.mp3`. Tanpa file audio, aplikasi memakai Web Speech API sebagai fallback.
