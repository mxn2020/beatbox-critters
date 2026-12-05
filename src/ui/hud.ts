import type { RunView } from "../sim/types";

export interface HudCritter {
  name: string;
  color: string;
}

export interface HudHooks {
  onLane: (lane: number) => void;
  onStart: () => void;
}

interface HudNodes {
  time: HTMLElement;
  score: HTMLElement;
  combo: HTMLElement;
  best: HTMLElement;
  hint: HTMLElement;
  panel: HTMLElement;
}

let nodes: HudNodes | null = null;
let mode = "";

export function mountHud(critters: HudCritter[], hooks: HudHooks): void {
  const top = must("#top");
  const time = stat("60s");
  const score = stat("Score 0");
  const combo = stat("Combo 0");
  const best = stat("Best 0");
  top.appendChild(time);
  top.appendChild(score);
  top.appendChild(combo);
  top.appendChild(best);
  const bar = must("#bar");
  critters.forEach((critter, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${index + 1} ${critter.name}`;
    button.style.background = critter.color;
    button.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      hooks.onLane(index);
    });
    bar.appendChild(button);
  });
  const panel = must("#panel");
  panel.addEventListener("click", (ev) => {
    const target = ev.target;
    if (target instanceof HTMLElement && target.dataset.act === "start") {
      hooks.onStart();
    }
  });
  nodes = {
    time,
    score,
    combo,
    best,
    hint: must("#hint"),
    panel,
  };
}

export function paintHud(view: RunView): void {
  if (!nodes) {
    return;
  }
  nodes.time.textContent = `${formatLeft(view.leftMs)}`;
  nodes.score.textContent = `Score ${view.score}`;
  nodes.combo.textContent = `Combo ${view.combo}`;
  nodes.best.textContent = `Best ${view.best}`;
  const next = view.live ? "play" : view.ended ? "end" : "start";
  if (next === mode) {
    return;
  }
  mode = next;
  nodes.hint.textContent = hintFor(next);
  nodes.panel.hidden = next === "play";
  if (next !== "play") {
    fillPanel(nodes.panel, view, next === "end");
  }
}

function hintFor(next: string): string {
  if (next === "play") {
    return "Hit the gold ring. 1–4 or arrows.";
  }
  if (next === "end") {
    return "Round over. Play again?";
  }
  return "Tap Start, then match the flashing critter.";
}

function fillPanel(panel: HTMLElement, view: RunView, ended: boolean): void {
  panel.replaceChildren();
  panel.appendChild(heading(ended ? "Round over" : "Beatbox Critters"));
  if (ended) {
    panel.appendChild(para(`Score ${view.score}`));
    panel.appendChild(para(`Best ${view.best}`));
    panel.appendChild(para(`Max combo ${view.bestCombo}`));
    panel.appendChild(para(`Hits ${view.hits} · Perfect ${view.perfects} · Misses ${view.misses}`));
  } else {
    panel.appendChild(para("Match the flashing critter on the beat."));
    panel.appendChild(para("Keys 1–4, arrow keys, or the buttons."));
  }
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.act = "start";
  button.textContent = ended ? "Play again" : "Start";
  panel.appendChild(button);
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

function heading(text: string): HTMLElement {
  const node = document.createElement("h2");
  node.textContent = text;
  return node;
}

function para(text: string): HTMLElement {
  const node = document.createElement("p");
  node.textContent = text;
  return node;
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}
