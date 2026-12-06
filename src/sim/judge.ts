import { buildChart, mulberry32 } from "./chart";
import type { PlayConfig } from "./config";
import type { Flash, Note, Run } from "./types";

export type PressResult = "hit" | "perfect" | "miss" | "early" | "idle";

export function createRun(start: number, cfg: PlayConfig, level: number): Run {
  const flashes: Flash[] = [];
  for (let i = 0; i < cfg.critters.length; i += 1) {
    flashes.push({ kind: "hit", until: 0 });
  }
  const rng = mulberry32(Math.floor(start) >>> 0);
  return {
    score: 0,
    combo: 0,
    bestCombo: 0,
    hits: 0,
    perfects: 0,
    misses: 0,
    startedAt: start,
    ended: false,
    won: false,
    level,
    notes: buildChart(start, cfg, rng),
    flashes,
  };
}

export function pressLane(run: Run, lane: number, now: number, cfg: PlayConfig): PressResult {
  if (run.ended) {
    return "idle";
  }
  const note = nearestPending(run.notes, now);
  if (!note) {
    fail(run, lane, now, cfg);
    return "miss";
  }
  const delta = now - note.at;
  const abs = Math.abs(delta);
  if (abs <= cfg.windowMs) {
    if (note.lane !== lane) {
      note.state = "miss";
      fail(run, lane, now, cfg);
      return "miss";
    }
    return award(run, note, lane, abs, now, cfg);
  }
  if (delta < 0 && abs <= cfg.approachMs && note.lane === lane) {
    return "early";
  }
  if (delta > 0) {
    note.state = "miss";
  }
  fail(run, lane, now, cfg);
  return "miss";
}

export function tickRun(run: Run, now: number, cfg: PlayConfig): void {
  if (run.ended) {
    return;
  }
  for (const note of run.notes) {
    if (note.state === "pending" && now > note.at + cfg.windowMs) {
      note.state = "miss";
      run.combo = 0;
      run.misses += 1;
      mark(run, note.lane, "miss", now, cfg);
    }
  }
  if (run.misses >= cfg.missLimit) {
    run.ended = true;
    run.won = false;
    return;
  }
  if (now >= run.startedAt + cfg.roundMs) {
    run.ended = true;
    run.won = run.score >= cfg.target;
  }
}

export function shiftRun(run: Run, drift: number): void {
  run.startedAt += drift;
  for (const note of run.notes) {
    note.at += drift;
  }
  for (const flash of run.flashes) {
    flash.until += drift;
  }
}

function award(run: Run, note: Note, lane: number, abs: number, now: number, cfg: PlayConfig): "hit" | "perfect" {
  note.state = "hit";
  const perfect = abs <= cfg.perfectMs;
  run.combo += 1;
  run.hits += 1;
  if (perfect) {
    run.perfects += 1;
  }
  if (run.combo > run.bestCombo) {
    run.bestCombo = run.combo;
  }
  const bonus = perfect ? cfg.perfectBonus : 0;
  run.score += cfg.baseScore + (run.combo - 1) * cfg.comboStep + bonus;
  mark(run, lane, perfect ? "perfect" : "hit", now, cfg);
  return perfect ? "perfect" : "hit";
}

function fail(run: Run, lane: number, now: number, cfg: PlayConfig): void {
  run.combo = 0;
  run.misses += 1;
  mark(run, lane, "miss", now, cfg);
}

function mark(run: Run, lane: number, kind: Flash["kind"], now: number, cfg: PlayConfig): void {
  const flash = run.flashes[lane];
  if (!flash) {
    return;
  }
  flash.kind = kind;
  flash.until = now + cfg.flashMs;
}

function nearestPending(notes: Note[], now: number): Note | null {
  let best: Note | null = null;
  let bestAbs = Number.POSITIVE_INFINITY;
  for (const note of notes) {
    if (note.state !== "pending") {
      continue;
    }
    const abs = Math.abs(now - note.at);
    if (abs < bestAbs) {
      best = note;
      bestAbs = abs;
    }
  }
  return best;
}
