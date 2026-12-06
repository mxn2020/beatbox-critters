interface ImportMetaEnv {
  readonly VITE_BYTEBREW_GAME_ID?: string;
  readonly VITE_BYTEBREW_SDK_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "bytebrew-web-sdk" {
  export const ByteBrew: {
    initializeByteBrew(id: string, key: string, version: string): void;
    newCustomEvent(name: string, value: object): void;
  };
}
