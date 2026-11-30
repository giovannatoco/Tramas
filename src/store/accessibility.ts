export const ACC_KEY = 'tramas-accessibility';
export const ACC_DEFAULTS = { contrast: false, largeText: false, reducedMotion: false, dark: false, simplified: false, descriptions: false, captions: false };
export const ACC_CHANGED = 'tramas-accessibility-changed';

export function applyAccessibility(settings: typeof ACC_DEFAULTS) {
  document.documentElement.classList.toggle('tramas-contrast', settings.contrast);
  document.documentElement.classList.toggle('tramas-large-text', settings.largeText);
  document.documentElement.classList.toggle('tramas-reduced-motion', settings.reducedMotion);
  document.documentElement.classList.toggle('tramas-dark', settings.dark);
  document.documentElement.classList.toggle('tramas-simplified', settings.simplified);
  document.documentElement.classList.toggle('tramas-descriptions', settings.descriptions);
  document.documentElement.classList.toggle('tramas-captions', settings.captions);
  window.dispatchEvent(new Event(ACC_CHANGED));
}

export function loadAccessibility() {
  try { applyAccessibility({ ...ACC_DEFAULTS, ...JSON.parse(localStorage.getItem(ACC_KEY) ?? '{}') }); }
  catch { applyAccessibility(ACC_DEFAULTS); }
}
