# Olynk

Link in bio open source que cobra. Tu página con tus enlaces, tus productos y tus servicios, con pagos de Stripe hechos bien y el dinero directo a tu cuenta.

> **Estado: en construcción.** Todavía no hay código en este repositorio. Lo voy construyendo en público y subo cada parte cuando esté lista. Dale Watch o estrella al repo para enterarte.

## Por qué existe

Muchas apps hechas con IA cobran, pero cobran mal: el precio lo manda el navegador, el acceso se da en la página de "gracias", el webhook no verifica la firma y los archivos privados quedan con un link público. Olynk nace como una base pequeña para hacerlo bien desde el inicio, y como punto de partida para proyectos más grandes (SaaS, CRM).

## Lo que va a incluir

Pagos:

- [ ] El precio vive en el servidor, nunca lo manda el cliente
- [ ] El acceso se da cuando llega el webhook de Stripe, no en la página de "gracias"
- [ ] Firma del webhook verificada
- [ ] Archivos privados con links firmados que expiran
- [ ] Revocar acceso en reembolsos y cancelaciones
- [ ] Cada negocio con su propia cuenta de Stripe (sin Stripe Connect y sin comisión extra de la plataforma; Stripe cobra su comisión normal)

Página:

- [ ] Perfil con enlaces
- [ ] Productos digitales y servicios con botón de pago
- [ ] Panel para ver pedidos y su estado

## Stack planeado

- Next.js (React y TypeScript) con Tailwind
- Despliegue en Vercel
- Pagos con Stripe (Checkout y webhooks)
- Base de datos y almacenamiento de archivos privados: por definir

Puede cambiar mientras se construye.

## Progreso

El proceso se documenta en video en Instagram: [@cloepark.dev](https://www.instagram.com/cloepark.dev).

## Licencia

[MIT](LICENSE)
