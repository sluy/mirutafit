# MiRutaFit · Plataforma Editorial, Libro Digital y Recursos

Plataforma web **One-Page + Lector Digital + Pasarela Mixta Venezuela/Internacional + Panel Admin**, construida con **Next.js 16 (App Router), TypeScript, Tailwind CSS, Prisma y PostgreSQL**, lista para desplegar con `Dockerfile` en **EasyPanel**.

## ¿Qué incluye?

1. **One-Page Editorial Cálida (Vibra A — Mobile-First):**
   - Hero humano con tu proceso (+40 kg a tu propio ritmo) y presentación 3D del libro **DEJAR DE ESPERAR**.
   - Tu historia en 3 actos y adelanto de tus **8 Reglas de Oro**.
   - **Calculadora interactiva de gasto calórico diario (Mifflin-St Jeor)** con tu enfoque humano y sin ansiedad.
   - **Guía base 100% gratuita** desplegable en la misma página + captura opcional de correos.
   - Bloque de comunidad (TikTok, YouTube, Instagram) y **Media Kit / Formulario directo para Sponsors**.
2. **Lector Web tipo Kindle (`/leer`) + PDF con Marca de Agua (`/api/book/pdf`):**
   - **Capítulo 1 abierto gratis** sin registro.
   - Temas **Papel, Sepia y Noche**, selector de tamaño de fuente (`A`, `A+`, `A++`) y guardado automático de progreso.
   - Generación dinámica de **PDF formato 6×9" ideal para teléfono** con ex-libris y pie de página en cada hoja: *"Copia personal de Nombre (email) - Orden #MRF-XXXXXX"*.
3. **Acceso sin contraseñas que olvidar:**
   - Botón **"Entrar con Google en 1 toque"** (`mirutafit.oficial@gmail.com` OAuth).
   - Código de **6 dígitos + Link Mágico** enviados con **Resend** (`@mirutafit.com`).
   - Sesión persistente por 6 meses con límite inteligente de hasta **3 dispositivos simultáneos**.
4. **Pagos adaptados a Venezuela y el mundo:**
   - **Pago Móvil y Transferencia en Bs.** calculados automáticamente a **Tasa Oficial BCV del día**.
   - **Binance Pay / USDT** con referencia y subida de capture.
   - **PayPal REST API** con desbloqueo 100% automático al pagar.
   - **Bot de Telegram** opcional para aprobar Pagos Móviles/Binance desde tu celular con 1 toque (`[✅ Aprobar y dar acceso]`).

---

## Cómo correr en local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.
- Si aún no configuras `DATABASE_URL`, la app funciona inmediatamente en modo local guardando datos de prueba en `.local-store.json`.
- Para entrar al panel de administración entra directamente a `/admin` con tu `ADMIN_MASTER_KEY` o tu cuenta Google de administrador.

---

## Cómo desplegar en EasyPanel (4 pasos)

1. Sube este repositorio a tu GitHub/GitLab y conéctalo a una App en **EasyPanel** (detectará el `Dockerfile` automáticamente).
2. Copia las variables de `.env.example` en la pestaña **Environment** de EasyPanel (poniendo el `DATABASE_URL` interno de tu servicio Postgres en EasyPanel). Al arrancar el contenedor, sincronizará las tablas con `prisma db push` automáticamente.
3. **Para activar "Entrar con Google" (`mirutafit.oficial@gmail.com`):**
   - Entra a [Google Cloud Console](https://console.cloud.google.com/apis/credentials) con `mirutafit.oficial@gmail.com`.
   - Crea un proyecto **MiRutaFit** -> *Pantalla de consentimiento OAuth (Externo)* -> *Crear credenciales -> ID de cliente de OAuth -> Aplicación web*.
   - En **URI de redireccionamiento autorizados** agrega:
     `https://mirutafit.com/api/auth/google/callback`
   - Pega `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` en EasyPanel.
4. **Para activar el Bot de Telegram de aprobación en 1 toque (opcional):**
   - Habla con `@BotFather` en Telegram -> `/newbot` -> copia tu `TELEGRAM_BOT_TOKEN`.
   - Escríbele "hola" a tu bot y obtén tu `TELEGRAM_ADMIN_CHAT_ID` (ej. con `@userinfobot`).
   - Registra el webhook abriendo una vez en tu navegador:
     `https://api.telegram.org/bot<TU_TOKEN>/setWebhook?url=https://mirutafit.com/api/webhooks/telegram&secret_token=<TU_TELEGRAM_WEBHOOK_SECRET>`
