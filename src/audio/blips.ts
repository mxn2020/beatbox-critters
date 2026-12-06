let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(next: boolean): void {
  muted = next;
}

export function unlockAudio(): void {
  const audio = context();
  if (audio.state === "suspended") {
    void audio.resume();
  }
}

export function playLane(lane: number, perfect: boolean): void {
  if (muted) {
    return;
  }
  const tones = [98, 180, 246, 520];
  const freq = tones[lane] ?? 180;
  const type: OscillatorType = lane === 1 || lane === 3 ? "square" : "sine";
  const drop = lane === 0 ? 48 : null;
  const dur = lane === 3 ? 0.07 : 0.15;
  buzz(type, freq, dur, perfect ? 0.2 : 0.14, drop);
}

export function playMiss(): void {
  if (muted) {
    return;
  }
  buzz("sawtooth", 72, 0.1, 0.07, null);
}

function buzz(type: OscillatorType, freq: number, dur: number, peak: number, drop: number | null): void {
  const audio = context();
  if (audio.state !== "running") {
    return;
  }
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (drop !== null) {
    osc.frequency.exponentialRampToValueAtTime(drop, now + dur);
  }
  gain.gain.setValueAtTime(peak, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function context(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
  }
  return ctx;
}
