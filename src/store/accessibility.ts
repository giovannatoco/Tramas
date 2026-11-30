export const ACC_KEY = 'tramas-accessibility';
export const ACC_DEFAULTS = { contrast: false, largeText: false, reducedMotion: false };

export function applyAccessibility(settings: typeof ACC_DEFAULTS) {
  document.documentElement.classList.toggle('tramas-contrast', settings.contrast);
  document.documentElement.classList.toggle('tramas-large-text', settings.largeText);
  document.documentElement.classList.toggle('tramas-reduced-motion', settings.reducedMotion);
}

export function loadAccessibility() {
  try { applyAccessibility({ ...ACC_DEFAULTS, ...JSON.parse(localStorage.getItem(ACC_KEY) ?? '{}') }); }
  catch { applyAccessibility(ACC_DEFAULTS); }
}
