import type { PlayConfig } from "./config";
import type { Note } from "./types";

export function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildChart(start: number, cfg: PlayConfig, rng: () => number): Note[] {
  const notes: Note[] = [];
  const count = Math.floor((cfg.roundMs - cfg.windowMs) / cfg.beatMs);
  const lanes = cfg.critters.length;
  let pattern = 0;
  for (let i = 1; i <= count; i += 1) {
    const step = i - 1;
    if (step % cfg.patternLength === 0) {
      pattern = Math.floor(rng() * cfg.patterns.length);
    }
    const row = cfg.patterns[pattern] ?? [0, 1, 2, 3];
    const raw = row[step % row.length] ?? 0;
    const lane = ((raw % lanes) + lanes) % lanes;
    notes.push({
      lane,
      at: start + cfg.beatMs * i,
      state: "pending",
    });
  }
  return notes;
}
