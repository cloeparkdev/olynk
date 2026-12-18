# Olynk v1: alcance y plan

Link in bio con productos digitales puntuales (tipo Gumroad). Cada creador instala su propia copia. El dinero llega directo a su cuenta de Stripe, sin comisión extra de Olynk; Stripe cobra su comisión normal.

## Qué incluye la v1

**Página pública**
- Perfil: nombre, foto, bio y redes.
- Lista de links ordenable.
- Productos: portada, título, descripción, precio y botón de compra.

**Compra**
- El precio se lee de la base de datos en el servidor. El navegador solo manda el id del producto.
- Stripe Checkout.
- El pedido se marca como pagado **solo** cuando llega el webhook con la firma verificada.
- La página de "gracias" no da acceso: consulta el estado del pedido hasta que el webhook lo confirma.
- Entrega por correo: un link de descarga firmado que expira (24 h) y tiene un límite de descargas. Se puede pedir uno nuevo con el correo de compra.
- Reembolso en Stripe: el pedido pasa a reembolsado y se cierran sus descargas.

**Panel del creador**
- Inicio de sesión solo para el dueño, cuyo correo va en una variable de entorno.
- Editar perfil, links y productos, y subir el archivo privado de cada producto.
- Ver pedidos y su estado.
- Configurar Stripe: se pega la llave secreta y el webhook se registra solo.

**Instalación**
- Botón de Deploy en Vercel con Supabase.
- Guía paso a paso en el README.

## Fuera de la v1

- Suscripciones, contenido VIP y membresías.
- Mercado Pago. La capa de pagos se diseña para sumarlo en la v2.
- Versión alojada para muchos creadores.
- Infraestructura propia (R2, VPS, Docker, Redis). No se publica: es servicio de pago.
- Cupones, impuestos, afiliados y analítica avanzada.

## Stack

- Next.js (App Router) + TypeScript + Tailwind.
- Supabase: Postgres, Auth y Storage (un bucket privado para archivos y uno público para portadas).
- Stripe Checkout y webhooks.
- Resend para el correo de entrega.
- Vercel.

## Modelo de datos

| Tabla | Campos principales |
|---|---|
| `profile` | una fila: nombre, bio, avatar, redes, tema |
| `links` | título, url, posición, activo |
| `products` | título, descripción, precio en centavos, moneda, portada, ruta del archivo privado, activo, posición |
| `orders` | producto, correo, monto, moneda, estado (`pending`, `paid`, `refunded`), id de la sesión de Stripe, id del pago |
| `downloads` | pedido, hash del token, expira, descargas usadas, límite |
| `stripe_events` | id del evento de Stripe, para no procesar dos veces el mismo |
| `settings` | secreto del webhook e id del endpoint, cifrados, solo para el servidor |

**RLS:** el público solo puede leer el perfil, los links activos y una vista de productos sin la ruta del archivo. Los pedidos, las descargas, los eventos y la configuración solo los toca el servidor.

## Lista de seguridad (también va en el README)

- [ ] El precio vive en el servidor.
- [ ] Webhook con firma verificada.
- [ ] Idempotencia por id de evento.
- [ ] El acceso se da por webhook, nunca en la página de "gracias".
- [ ] Archivos en un bucket privado y links firmados que expiran.
- [ ] Revocación en reembolsos.
- [ ] Límite de peticiones en el checkout y en la descarga.
- [ ] Panel protegido solo para el correo del dueño.

## Plan de 3 semanas

**Semana 1: base y página**
- Proyecto Next + Tailwind + Supabase, con migraciones SQL y RLS.
- Login del dueño y panel para el perfil y los links.
- Página pública con perfil y links.

**Semana 2: productos y pagos**
- Productos en el panel, portada pública y archivo privado.
- Checkout de Stripe con el precio del servidor.
- Webhook con firma e idempotencia, pedidos, página de "gracias" que consulta el estado.
- Links de descarga firmados y correo de entrega.

**Semana 3: cierre y lanzamiento**
- Reembolsos y panel de pedidos.
- Registro automático del webhook al pegar la llave.
- Botón de Deploy, README con la guía y pruebas del flujo completo en modo de prueba.
- Demo en vivo y video de lanzamiento.

## Lo que necesita el dueño del repo

- Una cuenta de Supabase (plan gratis) con un proyecto para la demo.
- Llaves de prueba de Stripe (modo test).
- Una cuenta de Resend para el correo (plan gratis).
- Opcional: Stripe CLI, para probar webhooks en local.
