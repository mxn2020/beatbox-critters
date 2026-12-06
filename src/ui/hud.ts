import type { RunView } from "../sim/types";

export interface HudCritter {
  name: string;
  color: string;
}

export interface HudHooks {
  onLane: (lane: number) => void;
  onStart: () => void;
  onAgain: () => void;
  onMute: () => void;
}

interface Nodes {
  time: HTMLElement;
  score: HTMLElement;
  combo: HTMLElement;
  best: HTMLElement;
  hint: HTMLElement;
  gate: HTMLElement;
  result: HTMLElement;
  title: HTMLElement;
  detail: HTMLElement;
  again: HTMLButtonElement;
  mute: HTMLButtonElement;
}

let nodes: Nodes | null = null;

export function mountHud(critters: HudCritter[], hooks: HudHooks): void {
  const top = must("#top");
  const time = stat("L1 Ready");
  const score = stat("Score 0");
  const combo = stat("x0");
  const best = stat("Best 0");
  const legend = stat("Gold = now");
  legend.id = "legend";
  top.append(time, score, combo, best, legend);
  const bar = must("#bar");
  critters.forEach((critter, index) => {
    bar.appendChild(laneButton(critter, index, hooks.onLane));
  });
  must("#start").addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    hooks.onStart();
  });
  const again = button("#again");
  again.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    hooks.onAgain();
  });
  const mute = button("#mute");
  mute.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    hooks.onMute();
  });
  nodes = {
    time,
    score,
    combo,
    best,
    hint: must("#hint"),
    gate: must("#gate"),
    result: must("#result"),
    title: must("#result-title"),
    detail: must("#result-score"),
    again,
    mute,
  };
}

export function paintHud(view: RunView, hintOn: boolean, muted: boolean): void {
  if (!nodes) {
    return;
  }
  const clock = view.phase === "gate" ? "Ready" : `${formatLeft(view.leftMs)}`;
  nodes.time.textContent = `L${view.level} ${clock}`;
  nodes.score.textContent = `Score ${view.score}/${view.target}`;
  nodes.combo.textContent = `x${view.combo}`;
  nodes.best.textContent = `Best ${view.best}`;
  nodes.hint.hidden = !hintOn;
  nodes.gate.hidden = view.phase !== "gate";
  const done = view.phase === "won" || view.phase === "lost";
  nodes.result.hidden = !done;
  nodes.mute.textContent = muted ? "Muted" : "Sound";
  nodes.mute.setAttribute("aria-pressed", muted ? "true" : "false");
  if (!done) {
    return;
  }
  const next = view.phase === "won" && view.level < view.levels;
  nodes.title.textContent = view.phase === "won" ? `Level ${view.level} clear` : `Level ${view.level} missed`;
  nodes.detail.textContent = `Score ${view.score} / ${view.target} · Hits ${view.hits} · Misses ${view.misses}`;
  nodes.again.textContent = next ? "Next" : "Play again";
}

function laneButton(critter: HudCritter, index: number, onLane: (lane: number) => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.style.background = critter.color;
  const num = document.createElement("span");
  num.className = "keynum";
  num.textContent = String(index + 1);
  const name = document.createElement("span");
  name.textContent = critter.name;
  button.append(num, name);
  button.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    onLane(index);
  });
  return button;
}

function formatLeft(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${sec}s`;
}

function stat(text: string): HTMLElement {
  const node = document.createElement("span");
  node.textContent = text;
  return node;
}

function button(sel: string): HTMLButtonElement {
  const node = must(sel);
  if (!(node instanceof HTMLButtonElement)) {
    throw new Error(sel);
  }
  return node;
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}
