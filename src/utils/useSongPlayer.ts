import { useCallback, useEffect, useRef, useState } from 'react';
import { bingoContent } from '../data/bingoContent';

export interface SongPlayer {
  playing: boolean;
  progress: number;
  duration: number;
  /** Play / pause the current song. */
  toggle: () => void;
  /** Jump to a time in seconds. */
  seek: (time: number) => void;
}

/** Plays the song of the current number automatically and exposes simple controls. */
export function useSongPlayer(number: number | null): SongPlayer {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    setProgress(0);
    setDuration(0);
    setPlaying(false);
    if (number === null) return;

    const audio = new Audio(bingoContent[number].song);
    audio.volume = 0.5;
    audioRef.current = audio;

    const onMeta = () => setDuration(audio.duration);
    const onTime = () => setProgress(audio.currentTime);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      audio.currentTime = 0;
      setProgress(0);
    };

    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    audio.play().catch((error) => {
      // AbortError just means the next number was drawn before this song started.
      if (error?.name !== 'AbortError') console.error('Error playing audio:', error);
    });

    return () => {
      audio.pause();
      audio.currentTime = 0;
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      if (audioRef.current === audio) audioRef.current = null;
    };
  }, [number]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    const max = Number.isFinite(audio.duration) ? audio.duration : time;
    const t = Math.max(0, Math.min(max, time));
    audio.currentTime = t;
    setProgress(t);
  }, []);

  return { playing, progress, duration, toggle, seek };
}
