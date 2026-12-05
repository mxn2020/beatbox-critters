export const SAVE_VERSION = 1;

export interface SaveData {
  version: number;
  best: number;
}

export interface Note {
  lane: number;
  at: number;
  state: "pending" | "hit" | "miss";
}

export interface Flash {
  kind: "hit" | "perfect" | "miss";
  until: number;
}

export interface Run {
  score: number;
  combo: number;
  bestCombo: number;
  hits: number;
  perfects: number;
  misses: number;
  startedAt: number;
  ended: boolean;
  notes: Note[];
  flashes: Flash[];
}

export interface LaneView {
  hot: number;
  ring: number;
  ready: boolean;
  flash: "none" | "hit" | "perfect" | "miss";
}

export interface RunView {
  score: number;
  combo: number;
  bestCombo: number;
  best: number;
  hits: number;
  perfects: number;
  misses: number;
  leftMs: number;
  ended: boolean;
  live: boolean;
  lanes: LaneView[];
}
