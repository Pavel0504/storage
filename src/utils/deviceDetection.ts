export function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;

  const userAgent = window.navigator.userAgent.toLowerCase();
  const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;

  return (
    mobileRegex.test(userAgent) ||
    ('ontouchstart' in window) ||
    (window.innerWidth <= 768)
  );
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;

  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    (navigator as any).msMaxTouchPoints > 0
  );
}

export function triggerHapticFeedback(style: 'light' | 'medium' | 'heavy' = 'medium'): void {
  if (typeof window === 'undefined') return;

  if ('vibrate' in navigator) {
    const duration = style === 'light' ? 10 : style === 'medium' ? 20 : 30;
    navigator.vibrate(duration);
  }

  if ((window as any).TapticEngine) {
    (window as any).TapticEngine.impact({
      style: style
    });
  }
}
