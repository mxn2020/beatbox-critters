import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { levelCount, playConfig } from "../src/sim/config.ts";
import { createRun, pressLane, tickRun } from "../src/sim/judge.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const difficulty = JSON.parse(readFileSync(join(root, "config/difficulty.json"), "utf8"));
const beat = JSON.parse(readFileSync(join(root, "config/beat.json"), "utf8"));
const RUNS = 12;
const STEP = 20;
const LATE = 220;

function whole(value, label) {
  if (!Number.isInteger(value)) {
    console.error(`${label} is not a whole number`);
    process.exit(1);
  }
}

function walk(value, label) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, `${label}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      walk(item, `${label}.${key}`);
    }
    return;
  }
  if (typeof value === "number") {
    whole(value, label);
  }
}

walk(difficulty, "difficulty");
walk(beat.patterns, "patterns");
whole(beat.flashMs, "flashMs");
whole(beat.patternLength, "patternLength");

function pick(run, now, cfg, late) {
  for (const note of run.notes) {
    if (note.state !== "pending") continue;
    if (now < note.at + late) continue;
    if (now > note.at + cfg.windowMs) continue;
    return note;
  }
  return null;
}

function simulate(level, policy, seed) {
  const cfg = playConfig(level);
  const start = seed;
  const run = createRun(start, cfg, level);
  let now = start;
  const end = start + cfg.roundMs + cfg.windowMs + 40;
  while (!run.ended && now < end) {
    now += STEP;
    tickRun(run, now, cfg);
    if (policy === "idle" || run.ended) continue;
    const note = pick(run, now, cfg, policy === "late" ? LATE : 0);
    if (note) pressLane(run, note.lane, now, cfg);
  }
  return run.won === true;
}

function report(level, policy) {
  let wins = 0;
  for (let i = 0; i < RUNS; i += 1) {
    if (simulate(level, policy, i + 1)) wins += 1;
  }
  const rate = Math.round((100 * wins) / RUNS);
  console.log(`level ${level} ${policy} win ${wins}/${RUNS} (${rate}%)`);
  return wins;
}

let onTime = 0;
let late = 0;
let idle = 0;
const levels = levelCount();
for (let level = 1; level <= levels; level += 1) {
  onTime += report(level, "on-time");
  late += report(level, "late");
  idle += report(level, "idle");
}
const trials = levels * RUNS;
const rate = (wins) => Math.round((100 * wins) / trials);
console.log(`on-time win rate ${rate(onTime)}% late win rate ${rate(late)}% idle win rate ${rate(idle)}%`);
