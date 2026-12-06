import { initAnalytics, track } from "@bb/analytics";
import { nullAds } from "./ads/nullAds";
import { playLane, playMiss, setMuted, unlockAudio } from "./audio/blips";
import { localPlatform } from "./platform/localPlatform";
import { levelCount, playConfig } from "./sim/config";
import { createRun, pressLane, shiftRun, tickRun } from "./sim/judge";
import { loadBest, saveBest } from "./sim/save";
import type { Run } from "./sim/types";
import { viewOf } from "./sim/view";
import { mountHud, paintHud } from "./ui/hud";
import { bindKeys } from "./ui/keys";
import { mountGame, StageScene } from "./view/stage";

const ads = nullAds();
const platform = localPlatform();
let best = loadBest();
let level = 1;
let run: Run | null = null;
let live = false;
let hiddenAt = 0;
let hintUntil = 0;
let muted = false;
let progressed = false;
let outcome = "";
let frozenLeft = 0;

function start(): void {
  if (live) {
    return;
  }
  unlockAudio();
  run = createRun(performance.now(), playConfig(level), level);
  live = true;
  hintUntil = performance.now() + 5000;
  progressed = false;
  outcome = "";
  track("level_start", { level });
}

function again(): void {
  if (run?.won && level < levelCount()) {
    level += 1;
  }
  live = false;
  start();
}

function primary(): void {
  if (live) {
    return;
  }
  if (run?.ended) {
    again();
    return;
  }
  start();
}

function press(lane: number): void {
  if (!run || !live) {
    return;
  }
  unlockAudio();
  const result = pressLane(run, lane, performance.now(), playConfig(run.level));
  if (muted) {
    return;
  }
  if (result === "hit") {
    playLane(lane, false);
  } else if (result === "perfect") {
    playLane(lane, true);
  } else if (result === "miss") {
    playMiss();
  }
}

function toggleMute(): void {
  muted = !muted;
  setMuted(muted);
}

function currentView() {
  const now = performance.now();
  const cfg = playConfig(run ? run.level : level);
  if (run && live && !document.hidden) {
    tickRun(run, now, cfg);
    if (!progressed && run.score > 0 && run.score * 2 >= cfg.target) {
      progressed = true;
      track("progress", { level: run.level, score: run.score });
    }
    if (run.ended) {
      frozenLeft = Math.max(0, run.startedAt + cfg.roundMs - now);
      live = false;
      if (run.score > best) {
        best = run.score;
        saveBest(best);
      }
    }
  }
  const shown = run ? run.level : level;
  const view = viewOf(run, now, best, cfg, live, levelCount(), shown, frozenLeft);
  if ((view.phase === "won" || view.phase === "lost") && outcome !== view.phase) {
    const name = view.phase === "won" ? "level_complete" : "level_fail";
    track(name, { level: view.level, score: view.score });
    outcome = view.phase;
  }
  return view;
}

function frame(): void {
  const view = currentView();
  stage.show(view);
  paintHud(view, live && performance.now() < hintUntil, muted);
  requestAnimationFrame(frame);
}

const stage = new StageScene(press);
const critters = playConfig(1).critters;
mountHud(critters, { onStart: start, onLane: press, onAgain: again, onMute: toggleMute });
bindKeys(critters, press, primary, toggleMute);
mountGame(stage);
initAnalytics("0.1.0");

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    hiddenAt = performance.now();
    return;
  }
  if (hiddenAt > 0 && run && live) {
    shiftRun(run, performance.now() - hiddenAt);
  }
  hiddenAt = 0;
});

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    live = false;
  }
});

frame();
