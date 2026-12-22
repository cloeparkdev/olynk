# Olynk

Link in bio open source que cobra. Tu página con tus links y tus productos digitales (guías, plantillas, presets, cursos), con pagos de Stripe hechos bien y el dinero directo a tu cuenta. Sin comisión extra: solo la comisión normal de Stripe.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fcloeparkdev%2Folynk&project-name=olynk&repository-name=olynk&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,SUPABASE_SECRET_KEY,OWNER_EMAIL,STRIPE_SECRET_KEY,RESEND_API_KEY&envDescription=Llaves%20de%20Supabase%2C%20Stripe%20y%20Resend%2C%20y%20el%20correo%20del%20due%C3%B1o&envLink=https%3A%2F%2Fgithub.com%2Fcloeparkdev%2Folynk%23instalaci%C3%B3n)

Demo: [olynk-demo.vercel.app](https://olynk-demo.vercel.app)

## Por qué existe

Muchas apps hechas con IA cobran, pero cobran mal: el precio lo manda el navegador, el acceso se da en la página de "gracias", el webhook no verifica la firma y los archivos privados quedan con un link público. Olynk es una base pequeña que lo hace bien desde el inicio y sirve como punto de partida para proyectos más grandes.

## Qué incluye

Pagos:

- [x] El precio vive en el servidor: el navegador solo manda qué producto quiere
- [x] El pedido se entrega cuando llega el webhook de Stripe, con la firma verificada
- [x] Cada evento se procesa una sola vez aunque Stripe reintente
- [x] Pagos que se confirman después (OXXO, transferencias)
- [x] Archivos privados: links de descarga personales que vencen en 7 días y sirven 5 veces
- [x] Descarga inmediata en la página de gracias durante 24 horas, por si el correo tarda
- [x] Reembolsos desde el panel: devuelve el dinero y desactiva el link
- [x] Webhook conectado en un clic desde el panel, con el secreto guardado cifrado
- [x] Cada creador con su propia cuenta de Stripe (sin Stripe Connect)

Página y panel:

- [x] Perfil con foto, bio, redes y links
- [x] Página de cada producto con su botón de compra
- [x] Panel del dueño: perfil, links, productos, pedidos y Stripe
- [x] Login sin contraseña, solo para el correo del dueño
- [x] Página pública servida desde caché: miles de visitas casi no tocan la base de datos

## Stack

- Next.js 16 (React y TypeScript) con Tailwind
- Supabase: Postgres con RLS, login con link mágico y almacenamiento (bucket privado para lo que vendes)
- Stripe: Checkout y webhooks
- Resend: correo con el link de descarga
- Vercel: despliegue

## Instalación

Necesitas cuentas gratis en [Supabase](https://supabase.com), [Stripe](https://stripe.com), [Resend](https://resend.com) y [Vercel](https://vercel.com). Toma unos 15 minutos.

### 1. Supabase

1. Crea un proyecto.
2. Abre [`supabase/setup.sql`](supabase/setup.sql), cópialo completo, pégalo en **SQL Editor** y presiona **Run**. Crea las tablas, los permisos y los buckets de una sola vez.
3. En **Project Settings > API Keys** copia la URL del proyecto, la *publishable key* y la *secret key*.

### 2. Stripe y Resend

1. En Stripe, en **Developers > API keys**, copia la *secret key*. Empieza con la de prueba (`sk_test_...`).
2. En Resend, en **API Keys**, crea una llave con permiso de envío.

### 3. Vercel

1. Dale al botón **Deploy with Vercel** de arriba y llena las variables:

   | Variable | Qué es |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL de tu proyecto de Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key de Supabase |
   | `SUPABASE_SECRET_KEY` | Secret key de Supabase (solo la usa el servidor) |
   | `OWNER_EMAIL` | Tu correo: la única cuenta que puede entrar al panel |
   | `STRIPE_SECRET_KEY` | Secret key de Stripe |
   | `RESEND_API_KEY` | Llave de Resend |

2. Cuando termine, agrega `NEXT_PUBLIC_SITE_URL` con la dirección que te dio Vercel (por ejemplo `https://tu-proyecto.vercel.app`) y vuelve a desplegar.

### 4. Login

En Supabase, en **Authentication > URL Configuration**:

- **Site URL**: tu dirección de Vercel.
- **Redirect URLs**: `https://tu-proyecto.vercel.app/**`

El link mágico solo funciona en el mismo navegador donde lo pediste.

**Después de entrar por primera vez**, apaga **Allow new users to sign up** en **Authentication > Sign In / Providers**. Tu cuenta ya existe y sigue funcionando; así ningún extraño puede crear cuentas ni gastar tus correos.

### 5. Panel

Entra a `/panel` con tu correo y ve a **Stripe > Conectar webhook**. Listo: crea tu primer producto y pruébalo con la tarjeta `4242 4242 4242 4242`.

### Correo a cualquier comprador

Con el remitente de prueba de Resend solo te llegan correos a ti. Para enviar a tus compradores, verifica un dominio en Resend (mejor un subdominio, como `mail.tudominio.com`) y agrega `EMAIL_FROM`, por ejemplo `Tu Nombre <descargas@mail.tudominio.com>`.

Agrega también `CONTACT_EMAIL` con el correo al que quieres que te respondan. Sin esa variable no se muestra ninguno: `OWNER_EMAIL` nunca se expone.

Con la llave de prueba de Stripe (`sk_test_...`) los correos de compra solo le llegan al dueño. Pagar es gratis en ese modo, y así nadie usa tu dominio para escribirle a desconocidos. Los demás descargan desde la página de gracias.

### Actualizar una instalación

`setup.sql` es solo para proyectos nuevos. Si ya tienes Olynk instalado, corre en **SQL Editor** únicamente los archivos de [`supabase/migrations`](supabase/migrations) que se agregaron después de tu versión, en orden.

### Límites del plan gratis

- Supabase acepta archivos de hasta 50 MB. Para archivos más pesados necesitas el plan Pro u otro almacenamiento.
- El servicio de correo propio de Supabase envía muy pocos correos por hora. Conecta Resend como SMTP en **Authentication > Emails > SMTP Settings** para el login.

## Probarlo en local

```bash
npm install
npm run dev
```

Sin variables de entorno, la página abre en **modo demo** con datos de ejemplo. Para conectarla, copia `.env.example` a `.env.local`, llena los valores y agrega `http://localhost:3000/**` a las Redirect URLs de Supabase.

Stripe no puede avisarle a `localhost`; para probar pagos completos usa tu sitio en Vercel o el [Stripe CLI](https://docs.stripe.com/stripe-cli).

## Seguridad

- La llave secreta de Supabase y la de Stripe solo existen en el servidor.
- RLS en todas las tablas: el público solo lee el perfil, los links activos y las columnas públicas de los productos publicados. La ruta del archivo nunca se expone.
- Las descargas se canjean en la base de datos en una sola operación, así que no se puede pasar del límite con peticiones simultáneas.

¿Encontraste un problema de seguridad? Escríbeme por privado en lugar de abrir un issue público.

## Si tu proyecto crece

Olynk funciona bien para un creador con los planes gratis. Esto es lo primero que vas a necesitar cambiar:

- **Archivos de más de 50 MB:** sube a Supabase Pro o guarda los archivos en Cloudflare R2.
- **Muchos correos:** revisa el límite diario de tu plan de Resend.
- **Varios creadores en una misma instalación:** hoy no está soportado; cada quien instala su copia.

Puedes hacerlo por tu cuenta, el código es tuyo. Si prefieres un stack con más control y escalamiento, escríbeme: [contacto@cloepark.com](mailto:contacto@cloepark.com)

## Licencia

[MIT](LICENSE)

Iconos: [Solar Icons](https://solar-icons.dev) por 480 Design (CC BY 4.0) y logos de plataformas de [Simple Icons](https://simpleicons.org) (CC0). Las marcas pertenecen a sus dueños.
