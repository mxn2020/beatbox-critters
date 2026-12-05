import Phaser from "phaser";

export function paintCritters(scene: Phaser.Scene, colors: string[]): void {
  colors.forEach((color, index) => {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    drawCritter(g, hex(color), index);
    g.generateTexture(`critter-${index}`, 160, 160);
    g.destroy();
  });
}

export function paintRing(scene: Phaser.Scene): void {
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.lineStyle(10, 0xffffff, 1);
  g.strokeCircle(64, 64, 50);
  g.generateTexture("ring", 128, 128);
  g.destroy();
}

function drawCritter(g: Phaser.GameObjects.Graphics, color: number, kind: number): void {
  if (kind === 0) {
    drawFrog(g, color);
    return;
  }
  if (kind === 1) {
    drawBunny(g, color);
    return;
  }
  if (kind === 2) {
    drawBird(g, color);
    return;
  }
  drawCat(g, color);
}

function drawFrog(g: Phaser.GameObjects.Graphics, color: number): void {
  g.fillStyle(color, 1);
  g.fillCircle(52, 50, 20);
  g.fillCircle(108, 50, 20);
  g.fillEllipse(80, 104, 108, 76);
  eyes(g, 48, 28);
  g.lineStyle(4, 0x121a2b, 1);
  g.beginPath();
  g.arc(80, 110, 20, 0.15 * Math.PI, 0.85 * Math.PI, false);
  g.strokePath();
}

function drawBunny(g: Phaser.GameObjects.Graphics, color: number): void {
  g.fillStyle(color, 1);
  g.fillEllipse(58, 48, 22, 64);
  g.fillEllipse(102, 48, 22, 64);
  g.fillStyle(0xffb7c8, 1);
  g.fillEllipse(58, 52, 10, 36);
  g.fillEllipse(102, 52, 10, 36);
  g.fillStyle(color, 1);
  g.fillCircle(80, 108, 44);
  eyes(g, 100, 16);
  g.fillStyle(0x121a2b, 1);
  g.fillCircle(80, 116, 5);
}

function drawBird(g: Phaser.GameObjects.Graphics, color: number): void {
  g.fillStyle(color, 1);
  g.fillEllipse(68, 112, 84, 52);
  g.fillCircle(100, 78, 32);
  g.fillStyle(0xff9a3c, 1);
  g.fillTriangle(124, 76, 154, 86, 124, 98);
  g.fillStyle(color, 1);
  g.fillEllipse(58, 116, 34, 20);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(110, 72, 10);
  g.fillStyle(0x121a2b, 1);
  g.fillCircle(112, 72, 5);
}

function drawCat(g: Phaser.GameObjects.Graphics, color: number): void {
  g.fillStyle(color, 1);
  g.fillTriangle(50, 78, 64, 30, 84, 74);
  g.fillTriangle(112, 74, 132, 30, 146, 78);
  g.fillCircle(80, 106, 46);
  g.fillStyle(0xffb7c8, 1);
  g.fillTriangle(58, 70, 66, 44, 76, 68);
  g.fillTriangle(104, 68, 114, 44, 124, 70);
  eyes(g, 98, 16);
  g.fillStyle(0x121a2b, 1);
  g.fillTriangle(80, 110, 74, 118, 86, 118);
  g.lineStyle(2, 0x121a2b, 0.85);
  g.beginPath();
  g.moveTo(36, 108);
  g.lineTo(66, 104);
  g.moveTo(36, 118);
  g.lineTo(66, 114);
  g.moveTo(122, 104);
  g.lineTo(150, 108);
  g.moveTo(122, 114);
  g.lineTo(150, 118);
  g.strokePath();
}

function eyes(g: Phaser.GameObjects.Graphics, y: number, gap: number): void {
  g.fillStyle(0xffffff, 1);
  g.fillCircle(80 - gap, y, 11);
  g.fillCircle(80 + gap, y, 11);
  g.fillStyle(0x121a2b, 1);
  g.fillCircle(80 - gap + 2, y + 1, 5);
  g.fillCircle(80 + gap + 2, y + 1, 5);
}

function hex(color: string): number {
  return Phaser.Display.Color.HexStringToColor(color).color;
}
