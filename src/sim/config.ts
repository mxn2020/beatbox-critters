import beat from "../../config/beat.json" with { type: "json" };
import difficulty from "../../config/difficulty.json" with { type: "json" };

export interface Critter {
  name: string;
  key: string;
  arrow: string;
  color: string;
}

export interface LevelTune {
  roundMs: number;
  beatMs: number;
  windowMs: number;
  perfectMs: number;
  approachMs: number;
  target: number;
  missLimit: number;
}

export interface PlayConfig extends LevelTune {
  flashMs: number;
  patternLength: number;
  baseScore: number;
  perfectBonus: number;
  comboStep: number;
  patterns: number[][];
  critters: Critter[];
}

export function levelCount(): number {
  return difficulty.levels.length;
}

export function playConfig(level: number): PlayConfig {
  const tune = tuneAt(level);
  return {
    flashMs: beat.flashMs,
    patternLength: beat.patternLength,
    patterns: beat.patterns,
    critters: beat.critters,
    baseScore: difficulty.baseScore,
    perfectBonus: difficulty.perfectBonus,
    comboStep: difficulty.comboStep,
    roundMs: tune.roundMs,
    beatMs: tune.beatMs,
    windowMs: tune.windowMs,
    perfectMs: tune.perfectMs,
    approachMs: tune.approachMs,
    target: tune.target,
    missLimit: tune.missLimit,
  };
}

function tuneAt(level: number): LevelTune {
  const index = Math.min(difficulty.levels.length, Math.max(1, level)) - 1;
  const tune = difficulty.levels[index];
  if (!tune) {
    throw new Error("level");
  }
  return tune;
}
