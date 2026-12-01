export type PianoHandle = {
  mute: (muted: boolean) => void;
  stop: () => void;
};

const MELODY = [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 698.46];

export function startSoftPiano(existing?: AudioContext): PianoHandle {
  const ctx =
    existing && existing.state !== "closed" ? existing : new AudioContext();
  void ctx.resume();

  const master = ctx.createGain();
  const now = ctx.currentTime;
  master.gain.setValueAtTime(0.001, now);
  master.gain.exponentialRampToValueAtTime(0.09, now + 1.8);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1600;

  const delay = ctx.createDelay();
  delay.delayTime.value = 0.32;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.22;
  const echo = ctx.createGain();
  echo.gain.value = 0.35;

  master.connect(filter);
  filter.connect(ctx.destination);
  filter.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(echo);
  echo.connect(ctx.destination);

  let step = 0;
  let stopped = false;

  const tick = () => {
    if (stopped || ctx.state === "closed") return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(MELODY[step % MELODY.length], now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.42, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 2.2);
    step += 1;
  };

  tick();
  const timer = window.setInterval(tick, 1700);

  return {
    mute(muted: boolean) {
      if (ctx.state === "closed") return;
      master.gain.setTargetAtTime(muted ? 0.0001 : 0.09, ctx.currentTime, 0.05);
    },
    stop() {
      stopped = true;
      window.clearInterval(timer);
      void ctx.close();
    },
  };
}
