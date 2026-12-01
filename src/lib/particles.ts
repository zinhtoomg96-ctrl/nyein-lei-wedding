function unit(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const dust = Array.from({ length: 34 }, (_, id) => {
  const rand = unit(id + 3);
  return {
    id,
    left: rand() * 100,
    top: rand() * 100,
    size: 1.4 + rand() * 2.6,
    opacity: 0.28 + rand() * 0.55,
    duration: 8 + rand() * 10,
    delay: rand() * -12,
    drift: -14 + rand() * 28,
  };
});

export const sparkles = Array.from({ length: 26 }, (_, id) => {
  const rand = unit(id + 80);
  const angle = (Math.PI * 2 * id) / 26 + rand() * 0.4;
  const distance = 70 + rand() * 130;
  return {
    id,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * 0.72,
    size: 3 + rand() * 5,
    delay: rand() * 0.12,
    duration: 0.9 + rand() * 0.45,
  };
});

function round(value: number) {
  return Math.round(value * 10) / 10;
}

export const petals = Array.from({ length: 22 }, (_, id) => {
  const rand = unit(id + 510);
  return {
    id,
    left: round(rand() * 100),
    size: round(12 + rand() * 18),
    delay: round(rand() * -16),
    duration: round(11 + rand() * 12),
    drift: round(-46 + rand() * 92),
    spin: round(-20 + rand() * 50),
    opacity: round(0.42 + rand() * 0.48),
    front: id % 3 === 0,
  };
});

const CONFETTI_COLORS = ["#e8d5a3", "#d4af37", "#f7f1e3", "#b8956a", "#fff8ea", "#c4a46a", "#f3e2b0"];

export const confetti = Array.from({ length: 46 }, (_, id) => {
  const rand = unit(id + 240);
  return {
    id,
    x: rand() * 100,
    w: 5 + rand() * 6,
    h: 8 + rand() * 10,
    color: CONFETTI_COLORS[id % CONFETTI_COLORS.length],
    delay: rand() * 0.35,
    duration: 2.4 + rand() * 1.6,
    spin: 180 + rand() * 540,
    round: rand() > 0.72,
    drift: -40 + rand() * 80,
  };
});
