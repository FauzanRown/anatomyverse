import { useId, useState } from 'react';
import { AudioLines, Captions, FileText, Pause, Play, Square, StepForward } from 'lucide-react';
import { AUDIO_CONFIG } from '../../config/assets.js';
import { cn } from '../../utils/text.js';
import Badge from '../../components/ui/Badge.jsx';

/**
 * Panel narator. `narrator` berasal dari hook useNarrator().
 * `tracks` = daftar trek; `extraTrack` = trek bagian organ yang sedang dipilih (opsional).
 */
export default function NarratorPanel({ narrator, tracks, extraTrack, className }) {
  const allTracks = extraTrack ? [extraTrack, ...tracks] : tracks;
  const [selectedId, setSelectedId] = useState(allTracks[0]?.id);
  const selected = allTracks.find((t) => t.id === selectedId) ?? allTracks[0];
  const [showTranscript, setShowTranscript] = useState(false);
  const transcriptId = useId();

  const { status, mode, track, cues, cueIndex, currentText, rate, error, speechSupported, hasIdVoice } = narrator;
  const isActiveTrack = track?.id === selected?.id;
  const playing = status === 'playing' && isActiveTrack;
  const paused = status === 'paused' && isActiveTrack;
  const loading = status === 'loading' && isActiveTrack;

  const selectTrack = (id) => {
    if (track && track.id !== id && (status === 'playing' || status === 'paused')) narrator.stop();
    setSelectedId(id);
  };

  // kalau trek bagian organ baru muncul, pilih otomatis (tanpa memutar)
  const [lastExtra, setLastExtra] = useState(extraTrack?.id);
  if (extraTrack?.id !== lastExtra) {
    setLastExtra(extraTrack?.id);
    if (extraTrack) setSelectedId(extraTrack.id);
    else if (selectedId?.startsWith('part-')) setSelectedId(tracks[0]?.id);
  }

  return (
    <section className={cn('card-av p-5', className)} aria-labelledby="narrator-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-pulse-400/25 to-tealx-400/10 text-pulse-300">
            <AudioLines className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="narrator-title" className="text-base font-semibold">Voice Narrator</h3>
            <p className="text-xs text-slate-400">Tidak diputar otomatis — tekan Play untuk mendengarkan.</p>
          </div>
        </div>
        {mode && isActiveTrack && (
          <Badge tone={mode === 'audio' ? 'green' : 'amber'}>{mode === 'audio' ? 'Rekaman narator' : 'Suara sintesis browser (fallback)'}</Badge>
        )}
      </div>

      <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-400" htmlFor={`${transcriptId}-select`}>
        Pilih materi narasi
      </label>
      <select
        id={`${transcriptId}-select`}
        value={selected?.id}
        onChange={(e) => selectTrack(e.target.value)}
        className="mt-2 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white focus:border-pulse-400"
      >
        {allTracks.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <CtrlButton onClick={() => narrator.play(selected)} icon={Play} label="Play" disabled={loading || playing} primary />
        <CtrlButton onClick={narrator.pause} icon={Pause} label="Pause" disabled={!playing} />
        <CtrlButton onClick={narrator.resume} icon={StepForward} label="Resume" disabled={!paused} />
        <CtrlButton onClick={narrator.stop} icon={Square} label="Stop" disabled={!(playing || paused || loading)} />
        <div className="ml-auto flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1" role="group" aria-label="Kecepatan narasi">
          {AUDIO_CONFIG.rates.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => narrator.setRate(r)}
              aria-pressed={rate === r}
              aria-label={`Kecepatan ${r}x`}
              className={cn('rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors', rate === r ? 'bg-pulse-400 text-ink-950' : 'text-slate-300 hover:bg-white/10')}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {/* subtitle */}
      <div className="mt-4 min-h-[76px] rounded-xl border border-white/10 bg-ink-950/70 p-4" aria-live="polite">
        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <Captions className="h-3.5 w-3.5" aria-hidden="true" /> Subtitle
        </p>
        {loading && <p className="text-sm text-slate-400">Menyiapkan narasi…</p>}
        {!loading && isActiveTrack && currentText && <p className="text-[15px] leading-relaxed text-white">{currentText}</p>}
        {!loading && isActiveTrack && status === 'paused' && <p className="mt-1 text-xs text-amber-200">Dijeda</p>}
        {!loading && isActiveTrack && status === 'ended' && <p className="text-sm text-slate-400">Narasi selesai. Tekan Play untuk mengulang.</p>}
        {(!isActiveTrack || status === 'idle') && <p className="text-sm text-slate-500">Subtitle akan tampil mengikuti narasi.</p>}
        {error && isActiveTrack && <p role="alert" className="mt-1 text-sm text-rose-200">{error}</p>}
        {isActiveTrack && cues.length > 0 && cueIndex >= 0 && (
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-gradient-to-r from-pulse-400 to-tealx-400 transition-all" style={{ width: `${((cueIndex + 1) / cues.length) * 100}%` }} />
          </div>
        )}
      </div>

      {!speechSupported && (
        <p className="mt-2 text-xs text-amber-200">Browser ini tidak mendukung Web Speech API. Narasi hanya tersedia jika file audio rekaman ditambahkan; transkrip selalu tersedia.</p>
      )}
      {speechSupported && !hasIdVoice && (
        <p className="mt-2 text-xs text-slate-500">Catatan: suara Bahasa Indonesia tidak terdeteksi di perangkat ini; browser akan memakai suara bawaan.</p>
      )}

      <button
        type="button"
        onClick={() => setShowTranscript((v) => !v)}
        aria-expanded={showTranscript}
        aria-controls={transcriptId}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-pulse-300 hover:text-pulse-200"
      >
        <FileText className="h-4 w-4" aria-hidden="true" />
        {showTranscript ? 'Sembunyikan transkrip' : 'Tampilkan transkrip lengkap'}
      </button>
      {showTranscript && (
        <div id={transcriptId} className="mt-2 max-h-60 overflow-auto rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-300">
          {selected?.text}
        </div>
      )}
    </section>
  );
}

function CtrlButton({ onClick, icon: Icon, label, disabled, primary }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-35',
        primary ? 'bg-gradient-to-r from-pulse-400 to-tealx-400 text-ink-950 hover:brightness-110' : 'border border-white/10 bg-white/5 text-white hover:bg-white/10',
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
