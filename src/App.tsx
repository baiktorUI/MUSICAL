import React, { useState, useEffect, useRef } from 'react';
import { Logo } from './components/Logo';
import { BingoBoard } from './components/BingoBoard';
import { MediaPanel } from './components/MediaPanel';
import { Celebration } from './components/Celebration';
import { useNumberStore } from './utils/numberGenerator';
import { useSongPlayer } from './utils/useSongPlayer';
import './index.css';

const pad = (n: number) => n.toString().padStart(2, '0');

const toggleFullscreen = () => {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
    return;
  }
  document.documentElement
    .requestFullscreen()
    .then(() => {
      // Chrome: keep Esc for "Tancar premi" while in full screen (hold Esc to leave it).
      const kb = (navigator as Navigator & { keyboard?: { lock?: (keys: string[]) => Promise<void> } }).keyboard;
      kb?.lock?.(['Escape']).catch(() => {});
    })
    .catch(() => {});
};

// Background texture: the same words over and over, filling the whole screen with no gaps.
const GHOST_WORDS = ['LA MILLOR QUINA', 'COSTA BRAVA', 'QUINA MUSICAL', 'uUH QUINA'];
const GHOST_LINES = Array.from({ length: 10 }, (_, i) =>
  Array.from({ length: 4 }, (_, j) => GHOST_WORDS[(i + j) % GHOST_WORDS.length]).join(' '),
);

const SHORTCUTS: [string, string][] = [
  ['Enter', 'Següent número'],
  ['L', 'Línia'],
  ['Q', 'Quina'],
  ['P', 'Reproduir / Pausa'],
  ['F', 'Pantalla completa'],
  ['N', 'Nova partida'],
  ['Esc', 'Tancar premi'],
];

const App: React.FC = () => {
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [previousNumbers, setPreviousNumbers] = useState<number[]>([]);
  const [showLiniaCantada, setShowLiniaCantada] = useState(false);
  const [showQuinaMessage, setShowQuinaMessage] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const confirmTimer = useRef<number | null>(null);

  const numberStore = useNumberStore();
  const player = useSongPlayer(currentNumber);

  useEffect(() => {
    numberStore.initialize();
  }, []);

  // Enter is blocked while the Quina screen is open (same as before).
  const enterEnabled = !showQuinaMessage;

  const resetGame = () => {
    numberStore.reset();
    setCurrentNumber(null);
    setPreviousNumbers([]);
    setShowLiniaCantada(false);
    setShowQuinaMessage(false);
  };

  const generateRandomNumber = () => {
    if (!enterEnabled) return;

    const nextNumber = numberStore.getNextNumber();
    if (nextNumber === null) {
      resetGame();
      return;
    }

    setCurrentNumber(nextNumber);
    setPreviousNumbers((prev) => [nextNumber, ...prev]);
    setAnimKey((k) => k + 1);
  };

  // N asks to be pressed twice, so a slip of the finger never wipes a game.
  const requestNewGame = () => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    if (confirmNewGame) {
      setConfirmNewGame(false);
      resetGame();
      return;
    }
    setConfirmNewGame(true);
    confirmTimer.current = window.setTimeout(() => setConfirmNewGame(false), 3000);
  };

  // Always call the latest handlers from the single key listener.
  const keyHandler = useRef<(event: KeyboardEvent) => void>(() => {});
  keyHandler.current = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();

    if (event.key === 'Enter') {
      event.preventDefault();
      generateRandomNumber();
    } else if (key === 'l') {
      // L and Q only open the prize screens; Esc closes them.
      setShowLiniaCantada(true);
    } else if (key === 'q') {
      setShowQuinaMessage(true);
    } else if (key === 'p' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) player.toggle();
    } else if (key === 'f') {
      toggleFullscreen();
    } else if (key === 'n') {
      if (!event.repeat) requestNewGame();
    } else if (event.key === 'Escape') {
      setShowLiniaCantada(false);
      setShowQuinaMessage(false);
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keyHandler.current(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const lastNumbers = previousNumbers.slice(0, 5);
  const pending = 90 - previousNumbers.length;
  const celebration = showQuinaMessage ? 'quina' : showLiniaCantada ? 'linia' : null;

  return (
    <div className="app">
      <div className="ghost" aria-hidden="true">
        {GHOST_LINES.map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </div>

      <header className="header">
        <div className="header__brand">
          <Logo />
        </div>
        <div className="header__actions">
          {showLiniaCantada && !showQuinaMessage && <span className="pill pill--linia">Línia cantada</span>}
          {showQuinaMessage && <span className="pill pill--quina">Quina cantada</span>}
          <span className="pill">
            <span className="pill__dot" /> Quina musical
          </span>
        </div>
      </header>

      <main className="main">
        <div className="col col--left">
          <section className="card now-card">
            <div className="card-title">El número</div>
            <div className="now-number-wrap">
              <div key={animKey} className={`now-number ${currentNumber ? 'pop' : 'is-empty'}`}>
                {currentNumber ? pad(currentNumber) : '?'}
              </div>
            </div>
          </section>

          <MediaPanel currentNumber={currentNumber} player={player} />
        </div>

        <div className="col col--right">
          <section className="card last-card">
            <div className="card-head">
              <div className="card-title">Últims números</div>
            </div>
            <div className="last-row">
              {Array.from({ length: 5 }, (_, i) => {
                const n = lastNumbers[i];
                return (
                  <div
                    key={i === 0 ? `first-${animKey}` : i}
                    className={`last-cell ${i === 0 && n ? 'is-latest' : ''} ${n ? '' : 'is-empty'}`}
                  >
                    {n ? pad(n) : '–'}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card board-card">
            <div className="card-head">
              <div className="card-title">El repertori</div>
              <span className="board-pending">{pending} pendents</span>
              <div className="counter">
                <strong>{previousNumbers.length}</strong> / 90
              </div>
            </div>
            <BingoBoard markedNumbers={previousNumbers} currentNumber={currentNumber} />
            <div className="board-foot">
              <div className="legend">
                <span>
                  <i className="dot dot--current" /> Actual
                </span>
                <span>
                  <i className="dot dot--marked" /> Ja ha sortit
                </span>
              </div>
              <div className="board-claim">90 TEMES. UNA SOLA VEU.</div>
            </div>
          </section>
        </div>
      </main>

      <footer className="shortcuts">
        <div className="shortcuts__label">
          Dreceres
          <br />
          de teclat
        </div>
        {SHORTCUTS.map(([key, label]) => (
          <div key={key} className="shortcut">
            <kbd>{key}</kbd> {label}
          </div>
        ))}
      </footer>

      {confirmNewGame && (
        <div className="toast" role="status">
          Prem <kbd>N</kbd> un altre cop per començar una nova partida
        </div>
      )}

      {celebration && (
        <Celebration type={celebration} count={previousNumbers.length} lastNumber={currentNumber} />
      )}
    </div>
  );
};

export default App;
