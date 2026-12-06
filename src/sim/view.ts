import type { PlayConfig } from "./config";
import type { LaneView, Note, Run, RunView } from "./types";

export function viewOf(
  run: Run | null,
  now: number,
  best: number,
  cfg: PlayConfig,
  live: boolean,
  levels: number,
  level: number,
  frozenLeft: number,
): RunView {
  const lanes: LaneView[] = [];
  for (let i = 0; i < cfg.critters.length; i += 1) {
    lanes.push(laneState(run, i, now, cfg));
  }
  const score = run ? run.score : 0;
  const phase = phaseOf(run, live);
  return {
    score,
    combo: run ? run.combo : 0,
    bestCombo: run ? run.bestCombo : 0,
    best: Math.max(best, score),
    hits: run ? run.hits : 0,
    perfects: run ? run.perfects : 0,
    misses: run ? run.misses : 0,
    leftMs: leftOf(run, now, cfg, live, frozenLeft),
    ended: run ? run.ended : false,
    live,
    level: run ? run.level : level,
    levels,
    target: cfg.target,
    phase,
    lanes,
  };
}

function phaseOf(run: Run | null, live: boolean): RunView["phase"] {
  if (run && live && !run.ended) {
    return "play";
  }
  if (run && run.ended) {
    return run.won ? "won" : "lost";
  }
  return "gate";
}

function leftOf(run: Run | null, now: number, cfg: PlayConfig, live: boolean, frozenLeft: number): number {
  if (run && live) {
    return Math.max(0, run.startedAt + cfg.roundMs - now);
  }
  if (run && run.ended) {
    return frozenLeft;
  }
  return cfg.roundMs;
}

function nextForLane(notes: Note[], lane: number): Note | null {
  for (const note of notes) {
    if (note.lane === lane && note.state === "pending") {
      return note;
    }
  }
  return null;
}

function laneState(run: Run | null, lane: number, now: number, cfg: PlayConfig): LaneView {
  const flash = run ? run.flashes[lane] : undefined;
  let kind: LaneView["flash"] = "none";
  if (flash && flash.until > now) {
    kind = flash.kind;
  }
  const note = run ? nextForLane(run.notes, lane) : null;
  let hot = 0;
  let ring = 0;
  let ready = false;
  if (note) {
    const lead = note.at - now;
    if (lead <= cfg.approachMs && lead >= -cfg.windowMs) {
      ring = Math.max(0, lead / Math.max(1, cfg.approachMs));
      hot = 1 - ring;
      ready = lead <= cfg.windowMs && lead >= -cfg.windowMs;
    }
  }
  return { hot, ring, ready, flash: kind };
}
