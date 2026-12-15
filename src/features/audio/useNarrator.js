import { useCallback, useEffect, useRef, useState } from 'react';
import { checkAsset } from '../../services/assetService.js';
import { recordNarration } from '../../services/storage.js';
import { AUDIO_CONFIG } from '../../config/assets.js';
import { estimateCues, parseVtt, splitSentences } from '../../utils/text.js';

const speechSupported =
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

function pickVoice() {
  if (!speechSupported) return null;
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang?.toLowerCase().startsWith('id')) || null;
}

/**
 * Narator dengan dua mode:
 *  - 'audio'  : memutar file rekaman /public/audio/<organ>/<track>.mp3 bila tersedia
 *  - 'speech' : fallback Web Speech API (dibacakan per kalimat agar subtitle sinkron)
 * Tidak pernah memutar otomatis — hanya dipanggil dari aksi pengguna.
 */
export function useNarrator() {
  const [status, setStatus] = useState('idle'); // idle | loading | playing | paused | ended | error
  const [mode, setMode] = useState(null);
  const [track, setTrack] = useState(null);
  const [cues, setCues] = useState([]);
  const [cueIndex, setCueIndex] = useState(-1);
  const [rate, setRateState] = useState(1);
  const [error, setError] = useState(null);
  const [hasIdVoice, setHasIdVoice] = useState(() => !!pickVoice());

  const audioRef = useRef(null);
  const tokenRef = useRef(0);
  const statusRef = useRef('idle');
  const rateRef = useRef(1);
  const sentencesRef = useRef([]);
  const sentenceIdxRef = useRef(0);
  const cuesRef = useRef([]);

  const setStatusBoth = (s) => {
    statusRef.current = s;
    setStatus(s);
  };

  useEffect(() => {
    if (!speechSupported) return undefined;
    const update = () => setHasIdVoice(!!pickVoice());
    window.speechSynthesis.addEventListener?.('voiceschanged', update);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', update);
  }, []);

  const teardown = useCallback(() => {
    tokenRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.ontimeupdate = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    }
    if (speechSupported) window.speechSynthesis.cancel();
  }, []);

  const speakFrom = useCallback((index, token) => {
    if (token !== tokenRef.current) return;
    const sentences = sentencesRef.current;
    if (index >= sentences.length) {
      sentenceIdxRef.current = 0;
      setCueIndex(-1);
      setStatusBoth('ended');
      return;
    }
    sentenceIdxRef.current = index;
    setCueIndex(index);
    const u = new SpeechSynthesisUtterance(sentences[index]);
    u.lang = AUDIO_CONFIG.speechLang;
    const voice = pickVoice();
    if (voice) u.voice = voice;
    u.rate = rateRef.current;
    u.onend = () => {
      if (token === tokenRef.current && statusRef.current === 'playing') speakFrom(index + 1, token);
    };
    u.onerror = (e) => {
      if (token !== tokenRef.current) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      setError('Narasi suara gagal diputar oleh browser. Silakan baca transkrip di bawah.');
      setStatusBoth('error');
    };
    // jeda kecil setelah cancel() untuk menghindari utterance terlewat di Chrome
    setTimeout(() => {
      if (token === tokenRef.current) window.speechSynthesis.speak(u);
    }, 60);
  }, []);

  const startSpeech = useCallback(
    (t, token) => {
      if (!speechSupported) {
        setMode(null);
        setError('Browser ini tidak mendukung audio narasi (Web Speech API) dan file audio belum tersedia. Silakan baca transkrip.');
        setStatusBoth('error');
        return;
      }
      const sentences = splitSentences(t.text);
      sentencesRef.current = sentences;
      cuesRef.current = sentences.map((text) => ({ text }));
      setCues(cuesRef.current);
      setMode('speech');
      setStatusBoth('playing');
      speakFrom(0, token);
    },
    [speakFrom],
  );

  const play = useCallback(
    async (t) => {
      teardown();
      const token = tokenRef.current;
      setTrack(t);
      setError(null);
      setCueIndex(-1);
      setCues([]);
      setStatusBoth('loading');
      recordNarration();

      const hasAudio = await checkAsset(t.src);
      if (token !== tokenRef.current) return;

      if (!hasAudio) {
        startSpeech(t, token);
        return;
      }

      const sentences = splitSentences(t.text);
      let vttCues = null;
      if (await checkAsset(t.subtitleSrc)) {
        try {
          vttCues = parseVtt(await (await fetch(t.subtitleSrc)).text());
        } catch {
          vttCues = null;
        }
      }
      if (token !== tokenRef.current) return;

      const audio = new Audio(t.src);
      audio.playbackRate = rateRef.current;
      audioRef.current = audio;
      audio.onloadedmetadata = () => {
        cuesRef.current = vttCues?.length ? vttCues : estimateCues(sentences, audio.duration || 1);
        setCues(cuesRef.current);
      };
      audio.ontimeupdate = () => {
        const time = audio.currentTime;
        const i = cuesRef.current.findIndex((c) => time >= c.start && time < c.end);
        setCueIndex(i);
      };
      audio.onended = () => {
        setCueIndex(-1);
        setStatusBoth('ended');
      };
      audio.onerror = () => {
        if (token !== tokenRef.current) return;
        audioRef.current = null;
        startSpeech(t, token); // fallback bila file rusak
      };
      setMode('audio');
      try {
        await audio.play();
        if (token === tokenRef.current) setStatusBoth('playing');
      } catch {
        if (token === tokenRef.current) {
          audioRef.current = null;
          startSpeech(t, token);
        }
      }
    },
    [startSpeech, teardown],
  );

  const pause = useCallback(() => {
    if (statusRef.current !== 'playing') return;
    if (audioRef.current) {
      audioRef.current.pause();
    } else if (speechSupported) {
      tokenRef.current += 1; // hentikan rantai kalimat, posisi kalimat disimpan
      window.speechSynthesis.cancel();
    }
    setStatusBoth('paused');
  }, []);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
      setStatusBoth('playing');
    } else if (speechSupported) {
      tokenRef.current += 1;
      setStatusBoth('playing');
      speakFrom(sentenceIdxRef.current, tokenRef.current);
    }
  }, [speakFrom]);

  const stop = useCallback(() => {
    teardown();
    sentenceIdxRef.current = 0;
    setCueIndex(-1);
    setStatusBoth('idle');
  }, [teardown]);

  const setRate = useCallback(
    (r) => {
      rateRef.current = r;
      setRateState(r);
      if (audioRef.current) {
        audioRef.current.playbackRate = r;
      } else if (statusRef.current === 'playing' && speechSupported) {
        // ulangi kalimat saat ini dengan kecepatan baru
        tokenRef.current += 1;
        window.speechSynthesis.cancel();
        speakFrom(sentenceIdxRef.current, tokenRef.current);
      }
    },
    [speakFrom],
  );

  useEffect(() => () => teardown(), [teardown]);

  return {
    status,
    mode,
    track,
    cues,
    cueIndex,
    currentText: cueIndex >= 0 ? cues[cueIndex]?.text : '',
    rate,
    error,
    speechSupported,
    hasIdVoice,
    play,
    pause,
    resume,
    stop,
    setRate,
  };
}
