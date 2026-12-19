/**
 * Compras recientes guardadas SOLO en el navegador de quien pagó
 * (localStorage). La página pública sigue saliendo de caché igual para todos;
 * esto solo cambia el botón en este navegador. Nada de aquí da acceso: la
 * descarga se vuelve a validar en el servidor con el id de la sesión de Stripe.
 */
export type StoredPurchase = { slug: string; session: string; paidAt: string };

const KEY = "olynk:compras";
/** Igual que la ventana del botón de la página de gracias. */
const HOURS = 24;
const listeners = new Set<() => void>();

function read(): StoredPurchase[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const isFresh = (purchase: StoredPurchase) =>
  Date.now() - new Date(purchase.paidAt).getTime() < HOURS * 3_600_000;

export function rememberPurchase(purchase: StoredPurchase) {
  const others = read().filter((item) => item.session !== purchase.session && isFresh(item));
  try {
    window.localStorage.setItem(KEY, JSON.stringify([purchase, ...others].slice(0, 20)));
  } catch {
    return; // Modo privado o almacenamiento lleno: el correo sigue funcionando.
  }
  listeners.forEach((listener) => listener());
}

/** Compra vigente de un producto en este navegador, o null. */
export function findPurchase(slug: string): StoredPurchase | null {
  return read().find((item) => item.slug === slug && isFresh(item)) ?? null;
}

export function subscribePurchases(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => event.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
