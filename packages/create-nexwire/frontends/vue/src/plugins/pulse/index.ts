// ./src/resources/src/plugins/pulse.ts

import type { App } from "vue";
import { type PulseClient, pulse } from "./core";

export type { PulseClient, PulseToken } from "./core";
export { pulse } from "./core";

export const PulsePlugin = {
  install(app: App) {
    app.config.globalProperties.$pulse = pulse;
  }
};

declare module "vue" {
  interface ComponentCustomProperties {
    $pulse: PulseClient;
  }
}
