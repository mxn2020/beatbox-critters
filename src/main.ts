import { nullAds } from "./ads/nullAds";
import { playLane, playMiss, unlockAudio } from "./audio/blips";
import { localPlatform } from "./platform/localPlatform";
import { beatConfig } from "./sim/config";
import { createRun, pressLane, shiftRun, tickRun, viewOf } from "./sim/judge";
import { loadBest, saveBest } from "./sim/save";
import type { Run, RunView } from "./sim/types";
import { mountHud, paintHud } from "./ui/hud";
import { bindKeys } from "./ui/keys";
import { mountGame, StageScene } from "./view/stage";

const ads = nullAds();
const platform = localPlatform();
let best = loadBest();
let run: Run | null = null;
let live = false;
let hiddenAt = 0;

function start(): void {
  if (live) {
    return;
  }
  unlockAudio();
  run = createRun(performance.now(), beatConfig);
  live = true;
}

function press(lane: number): void {
  if (!run) {
    start();
    return;
  }
  if (!live) {
    return;
  }
  unlockAudio();
  const result = pressLane(run, lane, performance.now(), beatConfig);
  if (result === "hit") {
    playLane(lane, false);
  } else if (result === "perfect") {
    playLane(lane, true);
  } else if (result === "miss") {
    playMiss();
  }
}

function currentView(): RunView {
  const now = performance.now();
  if (run && live) {
    tickRun(run, now, beatConfig);
    if (run.ended) {
      live = false;
      if (run.score > best) {
        best = run.score;
        saveBest(best);
      }
    }
  }
  return viewOf(run, now, best, beatConfig, live);
}

function frame(): void {
  const view = currentView();
  stage.show(view);
  paintHud(view);
  requestAnimationFrame(frame);
}

const stage = new StageScene(press);

mountHud(beatConfig.critters, { onStart: start, onLane: press });
bindKeys(beatConfig.critters, press, start);
mountGame(stage);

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
