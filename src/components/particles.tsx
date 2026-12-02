function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20270321);

const petals = Array.from({ length: 22 }, (_, index) => {
  const left = rand() * 100;
  const delay = rand() * 8;
  const duration = 9 + rand() * 8;
  const drift = (rand() - 0.5) * 140;
  const size = 10 + rand() * 12;
  const spin = rand() > 0.5 ? 1 : -1;
  return { index, left, delay, duration, drift, size, spin };
});

const dust = Array.from({ length: 36 }, (_, index) => {
  const left = rand() * 100;
  const top = rand() * 100;
  const delay = rand() * 6;
  const duration = 3.5 + rand() * 4.5;
  const size = 2 + rand() * 3.5;
  return { index, left, top, delay, duration, size };
});

export function SakuraField({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {petals.map((petal) => (
        <span
          key={petal.index}
          className="petal"
          style={{
            left: `${petal.left}%`,
            animationDelay: `${petal.delay}s`,
            animationDuration: `${petal.duration}s`,
            width: petal.size,
            height: petal.size * 1.35,
            ["--drift" as string]: `${petal.drift}px`,
            ["--spin" as string]: `${petal.spin * 320}deg`,
          }}
        />
      ))}
      {dust.map((speck) => (
        <span
          key={speck.index}
          className="dust"
          style={{
            left: `${speck.left}%`,
            top: `${speck.top}%`,
            width: speck.size,
            height: speck.size,
            animationDelay: `${speck.delay}s`,
            animationDuration: `${speck.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export function GoldConfetti({ burstId }: { burstId: number }) {
  if (burstId === 0) return null;
  const burst = mulberry32(burstId + 77);
  const pieces = Array.from({ length: 46 }, (_, index) => {
    const x = (burst() - 0.5) * 680;
    const y = -120 - burst() * 420;
    const rotate = (burst() - 0.5) * 540;
    const delay = burst() * 0.18;
    const gold = burst() > 0.35;
    return { index, x, y, rotate, delay, gold };
  });

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {pieces.map((piece) => (
        <span
          key={piece.index}
          className={piece.gold ? "confetti is-gold" : "confetti is-blush"}
          style={{
            left: "50%",
            top: "62%",
            animationDelay: `${piece.delay}s`,
            ["--x" as string]: `${piece.x}px`,
            ["--y" as string]: `${piece.y}px`,
            ["--r" as string]: `${piece.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}
