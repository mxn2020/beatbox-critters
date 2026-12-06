import Phaser from "phaser";
import { playConfig } from "../sim/config";
import type { RunView } from "../sim/types";
import { makeActor, placeActor, type Actor } from "./actor";
import { paintCritters, paintRing } from "./textures";

interface Bag {
  actors: Actor[];
  view: RunView | null;
  onLane: (lane: number) => void;
  floor: Phaser.GameObjects.Ellipse | null;
}

export class StageScene extends Phaser.Scene {
  private bag: Bag;

  constructor(onLane: (lane: number) => void) {
    super("stage");
    this.bag = { actors: [], view: null, onLane, floor: null };
  }

  create(): void {
    buildStage(this, this.bag);
  }

  update(): void {
    layoutStage(this, this.bag);
  }

  show(view: RunView): void {
    this.bag.view = view;
  }
}

export function mountGame(scene: StageScene): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: "stage",
    backgroundColor: "#121a2b",
    banner: false,
    audio: { noAudio: true },
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: 1280,
      height: 720,
    },
    scene,
  });
}

function buildStage(scene: Phaser.Scene, bag: Bag): void {
  const colors = playConfig(1).critters.map((critter) => critter.color);
  paintCritters(scene, colors);
  paintRing(scene);
  bag.floor = scene.add.ellipse(0, 0, 20, 20, 0x1a2744, 1);
  for (let index = 0; index < colors.length; index += 1) {
    bag.actors.push(makeActor(scene, index, bag.onLane));
  }
}

function layoutStage(scene: Phaser.Scene, bag: Bag): void {
  const w = scene.scale.width;
  const h = scene.scale.height;
  if (w < 2 || h < 2) {
    return;
  }
  const pad = insets();
  const spanH = Math.max(120, h - pad.top - pad.bottom);
  if (bag.floor) {
    bag.floor.setPosition(w / 2, pad.top + spanH * 0.78);
    bag.floor.setSize(w * 0.8, Math.max(28, spanH * 0.18));
  }
  const narrow = w < 720;
  const cols = narrow ? 2 : 4;
  const rows = narrow ? 2 : 1;
  const cellW = w / cols;
  const cellH = spanH / rows;
  bag.actors.forEach((actor, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = cellW * (col + 0.5);
    const y = pad.top + cellH * (row + 0.42);
    const size = Math.min(cellW, cellH) * 0.8;
    const lane = bag.view ? bag.view.lanes[index] : undefined;
    placeActor(actor, x, y, size, lane);
  });
}

function insets(): { top: number; bottom: number } {
  return { top: heightOf("#top") + 40, bottom: heightOf("#dock") + 8 };
}

function heightOf(sel: string): number {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    return 0;
  }
  return node.getBoundingClientRect().height;
}
