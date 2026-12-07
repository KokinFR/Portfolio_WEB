export const COLOR_MODE_COOKIE = 'portfolio-color-mode';

export function readColorMode(value?: string) {
  return value === 'light' || value === 'dark' ? value : undefined;
}
