import Phaser from "phaser";
import type { LaneView } from "../sim/types";

export interface Actor {
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  meter: Phaser.GameObjects.Graphics;
}

export function makeActor(scene: Phaser.Scene, index: number, onLane: (lane: number) => void): Actor {
  const ring = scene.add.image(0, 0, "ring");
  ring.setAlpha(0);
  const sprite = scene.add.image(0, 0, `critter-${index}`);
  sprite.setInteractive({ useHandCursor: true });
  sprite.on("pointerdown", () => {
    onLane(index);
  });
  const label = scene.add.text(0, 0, String(index + 1), {
    fontFamily: "Inter, Helvetica Neue, Arial, sans-serif",
    fontSize: "28px",
    color: "#ffffff",
    fontStyle: "700",
  });
  label.setOrigin(0.5);
  label.setStroke("#121a2b", 5);
  const meter = scene.add.graphics();
  return { sprite, ring, label, meter };
}

export function placeActor(actor: Actor, x: number, y: number, size: number, lane: LaneView | undefined): void {
  actor.sprite.setPosition(x, y);
  actor.ring.setPosition(x, y);
  actor.label.setPosition(x, y + size * 0.34);
  actor.label.setFontSize(Math.max(22, Math.round(size * 0.28)));
  const hot = lane ? lane.hot : 0;
  let pop = 1 + hot * 0.08;
  if (lane && (lane.flash === "hit" || lane.flash === "perfect")) {
    pop = 1.16;
  }
  if (lane && lane.flash === "miss") {
    pop = 0.86;
  }
  actor.sprite.setScale((size / 160) * pop);
  tintSprite(actor, lane);
  const show = lane ? lane.hot > 0 : false;
  actor.ring.setAlpha(show ? (lane && lane.ready ? 1 : 0.5) : 0);
  const ringT = lane ? lane.ring : 1;
  actor.ring.setScale((size * (1.05 + ringT * 1.15)) / 128);
  actor.ring.setTint(lane && lane.ready ? 0xffe27a : 0xe7eefc);
  drawMeter(actor, x, y, size, lane);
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

function drawMeter(actor: Actor, x: number, y: number, size: number, lane: LaneView | undefined): void {
  const g = actor.meter;
  g.clear();
  const width = size * 0.72;
  const height = Math.max(10, size * 0.07);
  const left = x - width / 2;
  const top = y + size * 0.5;
  g.fillStyle(0x0e1628, 0.92);
  g.fillRoundedRect(left, top, width, height, 5);
  if (!lane || lane.hot <= 0) {
    return;
  }
  g.fillStyle(lane.ready ? 0xffe27a : 0xc5d4f5, 1);
  g.fillRoundedRect(left, top, Math.max(8, width * lane.hot), height, 5);
}
