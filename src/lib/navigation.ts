export interface NavItem {
  href: string;
  label: string;
}

export const mainNav: NavItem[] = [
  { href: '/quienes-somos', label: 'Quiénes somos' },
  { href: '/que-creemos', label: 'Qué creemos' },
  { href: '/culto-y-sacramentos', label: 'Culto y sacramentos' },
  { href: '/vida-de-iglesia', label: 'Vida de iglesia' },
  { href: '/recursos', label: 'Recursos' },
];

export const visitLink: NavItem = { href: '/visitanos', label: 'Visítanos' };

export const footerNav: NavItem[] = [
  ...mainNav,
  { href: '/actividades', label: 'Actividades' },
  visitLink,
  { href: '/privacidad', label: 'Privacidad' },
];

/**
 * Ruta pública de una página. Con `build.format: 'file'`, Astro entrega en el build la ruta del archivo
 * (`/index.html`, `/visitanos.html`), pero el sitio se sirve sin extensión (`/`, `/visitanos`).
 */
export const rutaLimpia = (pathname: string) => pathname.replace(/\.html$/, '').replace(/(^|\/)index$/, '/') || '/';

/** Marca como activo el ítem cuya ruta coincide o es prefijo de la actual. */
export const isActive = (href: string, pathname: string) => pathname === href || pathname.startsWith(`${href}/`);
