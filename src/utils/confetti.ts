import confetti from 'canvas-confetti';

export type StopFn = () => void;

const LINIA_COLORS = ['#2563eb', '#60a5fa', '#93c5fd', '#ffffff', '#facc15'];
const QUINA_COLORS = ['#facc15', '#fde68a', '#f59e0b', '#ffffff', '#2563eb', '#ef4444', '#a855f7'];
const Z = 1000;

/** Línia: big central burst + side cannons every couple of seconds while open. */
export function celebrateLinia(): StopFn {
  confetti({
    particleCount: 220,
    spread: 120,
    startVelocity: 55,
    origin: { x: 0.5, y: 0.65 },
    colors: LINIA_COLORS,
    scalar: 1.2,
    zIndex: Z,
  });

  const cannons = () => {
    confetti({ particleCount: 90, angle: 60, spread: 65, startVelocity: 70, origin: { x: 0, y: 0.9 }, colors: LINIA_COLORS, zIndex: Z });
    confetti({ particleCount: 90, angle: 120, spread: 65, startVelocity: 70, origin: { x: 1, y: 0.9 }, colors: LINIA_COLORS, zIndex: Z });
  };
  cannons();
  const id = window.setInterval(cannons, 1800);

  return () => {
    clearInterval(id);
    confetti.reset();
  };
}

/** Quina: huge burst, endless side streams and fireworks until closed. */
export function celebrateQuina(): StopFn {
  let running = true;
  let raf = 0;
  let frame = 0;

  confetti({
    particleCount: 350,
    spread: 170,
    startVelocity: 75,
    origin: { x: 0.5, y: 0.7 },
    colors: QUINA_COLORS,
    shapes: ['star', 'circle', 'square'],
    scalar: 1.4,
    zIndex: Z,
  });

  const stream = () => {
    if (!running) return;
    if (frame++ % 2 === 0) {
      confetti({ particleCount: 5, angle: 60, spread: 60, startVelocity: 60, origin: { x: 0, y: 0.75 }, colors: QUINA_COLORS, zIndex: Z });
      confetti({ particleCount: 5, angle: 120, spread: 60, startVelocity: 60, origin: { x: 1, y: 0.75 }, colors: QUINA_COLORS, zIndex: Z });
    }
    raf = requestAnimationFrame(stream);
  };
  stream();

  const firework = () => {
    confetti({
      particleCount: 120,
      spread: 360,
      startVelocity: 32,
      ticks: 180,
      gravity: 0.7,
      origin: { x: 0.1 + Math.random() * 0.8, y: 0.1 + Math.random() * 0.35 },
      colors: QUINA_COLORS,
      shapes: ['star', 'circle'],
      scalar: 1.1,
      zIndex: Z,
    });
  };
  firework();
  const id = window.setInterval(firework, 500);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    clearInterval(id);
    confetti.reset();
  };
}
