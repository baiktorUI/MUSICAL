import React, { useState, useEffect } from 'react';
import { Logo } from './components/Logo';
import { BingoBoard } from './components/BingoBoard';
import { MediaPanel } from './components/MediaPanel';
import { Celebration } from './components/Celebration';
import { useNumberStore } from './utils/numberGenerator';
import { useSongPlayer } from './utils/useSongPlayer';
import './index.css';

const pad = (n: number) => n.toString().padStart(2, '0');

const App: React.FC = () => {
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [previousNumbers, setPreviousNumbers] = useState<number[]>([]);
  const [showLiniaCantada, setShowLiniaCantada] = useState(false);
  const [showQuinaMessage, setShowQuinaMessage] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [enterEnabled, setEnterEnabled] = useState(true);

  const numberStore = useNumberStore();
  const player = useSongPlayer(currentNumber);

  useEffect(() => {
    numberStore.initialize();
  }, []);

  const generateRandomNumber = () => {
    if (!enterEnabled) return;

    const nextNumber = numberStore.getNextNumber();
    if (nextNumber === null) {
      numberStore.reset();
      setCurrentNumber(null);
      setPreviousNumbers([]);
      return;
    }

    setCurrentNumber(nextNumber);
    setPreviousNumbers((prev) => [nextNumber, ...prev]);
    setAnimKey((k) => k + 1);
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && enterEnabled) {
        generateRandomNumber();
      }
      if (event.key.toLowerCase() === 'l') {
        setShowLiniaCantada((prev) => !prev);
      }
      if (event.key.toLowerCase() === 'q') {
        setShowQuinaMessage((prev) => !prev);
        setEnterEnabled((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [enterEnabled]);

  const lastNumbers = previousNumbers.slice(0, 5);
  const pending = 90 - previousNumbers.length;
  const celebration = showQuinaMessage ? 'quina' : showLiniaCantada ? 'linia' : null;

  return (
    <div className="app">
      <div className="ghost" aria-hidden="true">
        <span>LA MILLOR</span>
        <span>QUINA</span>
        <span>MUSICAL</span>
        <span>COSTA BRAVA</span>
      </div>

      <header className="header">
        <div className="header__brand">
          <Logo />
          <div className="header__tagline">
            LA QUINA DELS
            <strong>Uuhquexungu!</strong>
          </div>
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
            <div className="card-title">ARA SONA /</div>
            <div className="now-number-wrap">
              <div key={animKey} className={`now-number ${currentNumber ? 'pop' : 'is-empty'}`}>
                {currentNumber ? pad(currentNumber) : '?'}
              </div>
            </div>
            <div className="now-caption">Escolta, marca i canta.</div>
          </section>

          <MediaPanel currentNumber={currentNumber} player={player} />
        </div>

        <div className="col col--right">
          <section className="card last-card">
            <div className="card-head">
              <div className="card-title">Últims números</div>
              <div className="card-note">Del més recent a l&apos;anterior</div>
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
        <div className="shortcut">
          <kbd>Enter</kbd> Següent número
        </div>
        <div className="shortcut">
          <kbd>L</kbd> Línia
        </div>
        <div className="shortcut">
          <kbd>Q</kbd> Quina
        </div>
      </footer>

      {celebration && (
        <Celebration type={celebration} count={previousNumbers.length} lastNumber={currentNumber} />
      )}
    </div>
  );
};

export default App;
