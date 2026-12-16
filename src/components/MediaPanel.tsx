import React, { useEffect, useState } from 'react';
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

export const MediaPanel: React.FC<MediaPanelProps> = ({ currentNumber, player }) => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(false), [currentNumber]);

  const content = currentNumber ? bingoContent[currentNumber] : null;
  const pct = player.duration ? Math.min(100, (player.progress / player.duration) * 100) : 0;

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
        <span className={`play-state ${player.playing ? 'is-playing' : ''}`}>
          {player.playing ? <Pause size={18} /> : <Play size={18} />}
        </span>
        <div className="progress">
          <div className="progress__fill" style={{ width: `${pct}%` }} />
          <div className="progress__thumb" style={{ left: `${pct}%` }} />
        </div>
        <span className="time">
          {formatTime(player.progress)} / {formatTime(player.duration)}
        </span>
      </div>
    </section>
  );
};

export default MediaPanel;
