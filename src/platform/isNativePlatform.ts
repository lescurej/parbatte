type CapacitorWindow = Window & {
  Capacitor?: {
    isNativePlatform?: () => boolean;
  };
};

export function isNativePlatform(): boolean {
  const capacitor = (window as CapacitorWindow).Capacitor;
  return capacitor?.isNativePlatform?.() ?? false;
}
