import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play } from 'lucide-react';
import { bingoContent } from '../data/bingoContent';
import type { SongPlayer } from '../utils/useSongPlayer';

interface MediaPanelProps {
  currentNumber: number | null;
  player: SongPlayer;
}

const formatTime = (time: number) => {
  if (!Number.isFinite(time)) return '0:00';
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

// Controls never keep keyboard focus, so Enter / Space always go to the game shortcuts.
const noFocus = (e: React.MouseEvent | React.PointerEvent) => e.preventDefault();

export const MediaPanel: React.FC<MediaPanelProps> = ({ currentNumber, player }) => {
  const [loaded, setLoaded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => setLoaded(false), [currentNumber]);

  const content = currentNumber ? bingoContent[currentNumber] : null;
  const pct = player.duration ? Math.min(100, (player.progress / player.duration) * 100) : 0;

  const seekFromPointer = (clientX: number) => {
    const bar = barRef.current;
    if (!bar || !player.duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    player.seek(ratio * player.duration);
  };

  return (
    <section className="card media-card">
      <div className="card-title">{currentNumber ? `Cançó ${currentNumber}` : 'Cançó'}</div>

      <div className="media-frame">
        {content ? (
          <>
            <img
              key={currentNumber}
              src={content.image}
              alt={`Número ${currentNumber}`}
              className={`media-img ${loaded ? 'is-loaded' : ''}`}
              onLoad={() => setLoaded(true)}
            />
            {!loaded && <div className="media-spinner" />}
          </>
        ) : (
          <div className="media-empty">
            <Music size={40} strokeWidth={1.5} />
            <span>
              Prem <kbd>Enter</kbd> per començar
            </span>
          </div>
        )}
      </div>

      <div className="player">
        <button
          type="button"
          className={`play-btn ${player.playing ? 'is-playing' : ''}`}
          tabIndex={-1}
          onMouseDown={noFocus}
          onClick={player.toggle}
          disabled={!content}
          aria-label={player.playing ? 'Pausa' : 'Reproduir'}
        >
          {player.playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        <div
          ref={barRef}
          className={`progress ${content ? 'is-active' : ''} ${dragging ? 'is-dragging' : ''}`}
          onPointerDown={(e) => {
            if (!content) return;
            noFocus(e);
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            seekFromPointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging) seekFromPointer(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          <div className="progress__fill" style={{ width: `${pct}%` }} />
          <div className="progress__thumb" style={{ left: `${pct}%` }} />
        </div>
        <span className="time">
          {formatTime(player.progress)} / {formatTime(player.duration)}
        </span>
        <kbd>P</kbd>
      </div>
    </section>
  );
};

export default MediaPanel;
