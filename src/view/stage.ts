import Phaser from "phaser";
import { beatConfig } from "../sim/config";
import type { LaneView, RunView } from "../sim/types";
import { paintCritters, paintRing } from "./textures";

interface Actor {
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  color: number;
}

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
      width: 360,
      height: 480,
    },
    scene,
  });
}

function buildStage(scene: Phaser.Scene, bag: Bag): void {
  const colors = beatConfig.critters.map((critter) => critter.color);
  paintCritters(scene, colors);
  paintRing(scene);
  bag.floor = scene.add.ellipse(0, 0, 20, 20, 0x1a2744, 1);
  for (let index = 0; index < colors.length; index += 1) {
    const color = Phaser.Display.Color.HexStringToColor(colors[index] ?? "#ffffff").color;
    const ring = scene.add.image(0, 0, "ring");
    ring.setAlpha(0);
    const sprite = scene.add.image(0, 0, `critter-${index}`);
    sprite.setInteractive({ useHandCursor: true });
    sprite.on("pointerdown", () => {
      bag.onLane(index);
    });
    const label = scene.add.text(0, 0, String(index + 1), {
      fontFamily: "Inter, Helvetica Neue, Arial, sans-serif",
      fontSize: "22px",
      color: "#ffffff",
    });
    label.setOrigin(0.5);
    bag.actors.push({ sprite, ring, label, color });
  }
}

function layoutStage(scene: Phaser.Scene, bag: Bag): void {
  const w = scene.scale.width;
  const h = scene.scale.height;
  if (w < 2 || h < 2) {
    return;
  }
  if (bag.floor) {
    bag.floor.setPosition(w / 2, h * 0.62);
    bag.floor.setSize(w * 0.72, Math.max(24, h * 0.16));
  }
  const narrow = w < 520;
  const cols = narrow ? 2 : 4;
  const rows = narrow ? 2 : 1;
  const cellW = w / cols;
  const cellH = h / rows;
  bag.actors.forEach((actor, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = cellW * (col + 0.5);
    const y = cellH * (row + 0.46);
    const size = Math.min(cellW, cellH) * 0.62;
    const lane = bag.view ? bag.view.lanes[index] : undefined;
    placeActor(actor, x, y, size, lane);
  });
}

function placeActor(actor: Actor, x: number, y: number, size: number, lane: LaneView | undefined): void {
  actor.sprite.setPosition(x, y);
  actor.ring.setPosition(x, y);
  actor.label.setPosition(x, y + size * 0.42);
  actor.label.setFontSize(Math.max(16, Math.round(size * 0.2)));
  const hot = lane ? lane.hot : 0;
  let pop = 1 + hot * 0.05;
  if (lane && (lane.flash === "hit" || lane.flash === "perfect")) {
    pop = 1.14;
  }
  if (lane && lane.flash === "miss") {
    pop = 0.88;
  }
  actor.sprite.setScale((size / 160) * pop);
  tintSprite(actor, lane);
  const show = lane ? lane.hot > 0 : false;
  actor.ring.setAlpha(show ? 0.4 + (lane ? lane.hot : 0) * 0.6 : 0);
  const ringT = lane ? lane.ring : 1;
  actor.ring.setScale((size * (1.08 + ringT * 1.35)) / 128);
  actor.ring.setTint(lane && lane.ready ? 0xffe27a : actor.color);
}

function tintSprite(actor: Actor, lane: LaneView | undefined): void {
  if (lane && lane.flash === "miss") {
    actor.sprite.setTint(0xb61537);
    return;
  }
  if (lane && lane.flash === "perfect") {
    actor.sprite.setTint(0xfff1a8);
    return;
  }
  actor.sprite.clearTint();
}
