/**
 * Formulario de contacto de Visítanos.
 *
 * Apagado en el lanzamiento (dic. 2026): faltan el antispam real (Turnstile), el envío de correos (Resend)
 * y los secretos del Worker (issue #33). Mientras esté apagado, la sección de contacto muestra solo el correo,
 * y `/api/contacto` responde 503 porque no tiene con qué enviar.
 *
 * Para encenderlo: completar #33 y poner `true`.
 */
export const FORMULARIO_CONTACTO = false;
