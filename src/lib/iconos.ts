/**
 * Íconos que el community manager puede elegir en el panel (campo "Ícono").
 * Los nombres existen en src/components/Icon.astro; las etiquetas en español están en
 * public/admin/config.yml. tests/cms-config.test.ts comprueba que las tres listas coincidan.
 */
export const ICONOS_PANEL = [
  'heart',
  'book',
  'users',
  'sparkle',
  'church',
  'hands',
  'music',
  'scroll',
  'megaphone',
  'calendar',
  'clock',
  'mapPin',
  'mail',
  'phone',
  'crown',
  'droplet',
  'shield',
  'check',
] as const;

export type IconoPanel = (typeof ICONOS_PANEL)[number];
