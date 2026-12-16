import React, { useEffect } from 'react';
import { celebrateLinia, celebrateQuina } from '../utils/confetti';
import { Logo } from './Logo';

export type CelebrationType = 'linia' | 'quina';

interface CelebrationProps {
  type: CelebrationType;
  count: number;
  lastNumber: number | null;
}

const TEXT: Record<CelebrationType, { eyebrow: string; title: string; subtitle: string }> = {
  linia: { eyebrow: 'Atenció, atenció!', title: 'LÍNIA!', subtitle: 'Han cantat línia' },
  quina: { eyebrow: 'Tenim guanyador!', title: 'QUINA!', subtitle: 'Han cantat quina' },
};

const SYMBOLS = ['♪', '♫', '★', '♬', '✦', '♩'];

// Deterministic "random" floating symbols.
const FLOATERS = Array.from({ length: 18 }, (_, i) => ({
  symbol: SYMBOLS[i % SYMBOLS.length],
  left: (i * 53) % 100,
  size: 2 + ((i * 7) % 5),
  delay: (i * 0.37) % 4,
  duration: 5 + ((i * 3) % 5),
}));

export const Celebration: React.FC<CelebrationProps> = ({ type, count, lastNumber }) => {
  useEffect(() => (type === 'quina' ? celebrateQuina() : celebrateLinia()), [type]);

  const text = TEXT[type];

  return (
    <div className={`celebration celebration--${type}`} role="dialog" aria-label={text.subtitle}>
      <div className="celebration__rays" />
      {type === 'quina' && (
        <>
          <div className="celebration__spot celebration__spot--left" />
          <div className="celebration__spot celebration__spot--right" />
          <div className="celebration__bulbs" />
        </>
      )}
      <div className="celebration__rings">
        <span />
        <span />
        <span />
      </div>

      {FLOATERS.map((f, i) => (
        <span
          key={i}
          className="celebration__floater"
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}vmin`,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.duration}s`,
          }}
        >
          {f.symbol}
        </span>
      ))}

      <div className="celebration__content">
        <div className="celebration__eyebrow">{text.eyebrow}</div>
        <h1 className="celebration__title">
          {Array.from(text.title).map((ch, i) => (
            <span key={i} style={{ '--d': `${0.15 + i * 0.09}s` } as React.CSSProperties}>
              {ch}
            </span>
          ))}
        </h1>
        <div className="celebration__subtitle">{text.subtitle}</div>
        {lastNumber !== null && (
          <div className="celebration__meta">
            Després de <strong>{count}</strong> números · Últim número{' '}
            <strong>{lastNumber.toString().padStart(2, '0')}</strong>
          </div>
        )}
      </div>

      <div className="celebration__logo">
        <Logo />
      </div>

      <div className="celebration__hint">
        <kbd>{type === 'quina' ? 'Q' : 'L'}</kbd> per tancar
      </div>
    </div>
  );
};
