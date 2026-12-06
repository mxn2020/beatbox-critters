export interface KeyCritter {
  key: string;
  arrow: string;
}

export function bindKeys(
  critters: KeyCritter[],
  onLane: (lane: number) => void,
  onPrimary: () => void,
  onMute: () => void,
): void {
  window.addEventListener("keydown", (ev) => {
    if (ev.repeat) {
      return;
    }
    if (ev.key === "m" || ev.key === "M") {
      ev.preventDefault();
      onMute();
      return;
    }
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      onPrimary();
      return;
    }
    const lane = laneFor(critters, ev.key);
    if (lane < 0) {
      return;
    }
    ev.preventDefault();
    onLane(lane);
  });
}

function laneFor(critters: KeyCritter[], key: string): number {
  for (let i = 0; i < critters.length; i += 1) {
    const critter = critters[i];
    if (!critter) {
      continue;
    }
    if (critter.key === key || critter.arrow === key) {
      return i;
    }
  }
  return -1;
}
