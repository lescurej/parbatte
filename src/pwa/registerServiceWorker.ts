import { registerSW } from "virtual:pwa-register";
import { isNativePlatform } from "../platform/isNativePlatform";

export function registerServiceWorker(): void {
  if (isNativePlatform() || !("serviceWorker" in navigator)) {
    return;
  }

  registerSW({ immediate: true });
}
