type Brew = {
  initializeByteBrew(id: string, key: string, version: string): void;
  newCustomEvent(name: string, value: object): void;
};

const env = import.meta.env;
const GAME_ID = env.VITE_BYTEBREW_GAME_ID?.trim();
const KEY = env.VITE_BYTEBREW_SDK_KEY?.trim();
let sdk: Brew | null = null;
const queue: Array<[string, Record<string, string | number>]> = [];

export function initAnalytics(version: string): void {
  if (!GAME_ID || !KEY) {
    return;
  }
  import("bytebrew-web-sdk")
    .then((mod) => {
      const brew = mod.ByteBrew as Brew;
      brew.initializeByteBrew(GAME_ID, KEY, version);
      sdk = brew;
      for (const [name, props] of queue.splice(0)) {
        send(name, props);
      }
    })
    .catch(() => {
      queue.length = 0;
    });
}

export function track(name: string, props: Record<string, string | number> = {}): void {
  if (!GAME_ID || !KEY) {
    return;
  }
  if (sdk) {
    send(name, props);
    return;
  }
  if (queue.length < 40) {
    queue.push([name, props]);
  }
}

function send(name: string, props: Record<string, string | number>): void {
  try {
    sdk?.newCustomEvent(name, props);
  } catch {
    /* analytics never breaks the round */
  }
}
