# Spot Me

PWA mobile-first para gestionar préstamos personales: deudores, préstamos, devoluciones y saldos. El acceso está protegido con **Google OAuth 2.0** mediante **Neon Auth (Managed Better Auth)** y los datos de cada cuenta se guardan en el propio dispositivo.

> Cuentas claras, sin enredos.

<p align="center">
  <img src="docs/dashboard.png" alt="Dashboard de deudores de Spot Me" width="320" />
  <img src="docs/detail.png" alt="Detalle de un deudor con historial de movimientos" width="320" />
</p>

## Características

- **Balance total** de todo lo que te deben y **saldo individual** calculado en tiempo real.
- **Buscador** por nombre (tolera acentos y mayúsculas), teléfono o nota.
- **Filtros**: todos, pendientes, saldados y a favor.
- **Deudores**: crear, editar y eliminar; teléfono y nota opcionales.
- **Movimientos**: préstamos y devoluciones con monto, fecha editable (pasada o futura) y motivo.
- **Historial cronológico** agrupado por mes, con edición y eliminación de movimientos.
- **Acceso solo con Google**: inicio y cierre de sesión con Google OAuth 2.0 a través de Neon Auth; toda la app queda detrás del inicio de sesión y no hay formularios de correo/contraseña.
- **Datos por cuenta**: cada usuario autenticado tiene su propia libreta en `localStorage`; los datos antiguos se migran una sola vez a la primera cuenta que inicia sesión.
- **Acciones rápidas**: botón flotante circular abajo a la derecha que difumina la pantalla y despliega opciones para añadir un deudor, registrar un préstamo o registrar una devolución desde Inicio.
- **Persistencia local** con `localStorage`, sincronización entre pestañas y validación de datos guardados.
- **PWA instalable** con manifest, iconos, service worker, precache y aviso de instalación.
- **Diseño de libreta limpia**: mobile-first, CSS puro, sin librerías de UI.
- **Interfaz de escritorio**: a partir de `960px` la cabecera de Inicio y la barra superior del detalle quedan a los bordes, mientras el contenido principal se centra con un ancho máximo de `900px`. La búsqueda y los filtros van en una fila, la lista es unificada, la tipografía es más grande y las acciones rápidas quedan en un botón circular abajo a la derecha. El menú de cuenta usa solo un avatar circular. La vista móvil permanece igual.
- **Tema claro y oscuro**: el menú de cuenta permite alternar el tema con un control sol/luna; la preferencia se guarda en `localStorage` y se aplica al inicio de sesión, al tablero, al detalle y a todos los modales y componentes. El cambio se funde suavemente entre paletas (se desactiva con `prefers-reduced-motion`) y, si no hay preferencia guardada, se usa el tema del sistema.
- **Fotos de perfil**: cada deudor puede usar las iniciales de su nombre o una de las 10 ilustraciones de `src/assets/images/`. Al crear un deudor hay un apartado «Foto de perfil» con modal selector; al editar, se pulsa el avatar y aparece el botón «Cambiar foto de perfil»; en el detalle también se puede pulsar el avatar para cambiarla al instante. Las imágenes quedan precargadas por el service worker para funcionar sin conexión.
- **Tipografía local**: Bebas Neue para títulos y Nunito para texto e interfaz; se incluyen en el bundle y funcionan offline.
- **Accesibilidad**: modales con foco atrapado, cierre con `Escape`, etiquetas, `aria-live` en errores y foco visible.

## Stack

- React 19 + Vite 8 (JavaScript)
- CSS puro con variables de diseño
- `vite-plugin-pwa` (Workbox)
- `@neon/auth` con `BetterAuthReactAdapter` para Managed Better Auth (Google OAuth 2.0)
- `localStorage` encapsulado en el hook `useDebtors(userId)`
- `@fontsource/bebas-neue` y `@fontsource/nunito` para tipografía local
- React Router DOM para la navegación con rutas limpias en inglés (`/` y `/debtor/:id`) y redirecciones desde `/deudor/:id` y enlaces hash antiguos
- `react-day-picker` v10 + `date-fns` para el selector de fecha personalizado
- Componentes propios con CSS puro; sin librerías de UI genéricas

## Requisitos

- Node.js **22.12+**
- npm 10+
- Un proyecto de **Neon** con Managed Better Auth habilitado en una rama (solo regiones AWS; no compatible con IP Allow ni Private Networking)
- Una app de Google OAuth (para producción; en desarrollo se pueden usar las credenciales compartidas de Neon)

## Puesta en marcha

```bash
npm install
cp .env.example .env.local
```

Completa `VITE_NEON_AUTH_URL` en `.env.local` con la **Auth Base URL** de tu rama de Neon (ver [Autenticación con Neon y Google](#autenticación-con-neon-y-google)). Sin esa variable la app muestra una pantalla de configuración pendiente en lugar del login.

```bash
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173`).

## Autenticación con Neon y Google

La app usa `@neon/auth` (**Managed Better Auth**) con `BetterAuthReactAdapter` y `fetchOptions: { credentials: 'include' }`. El cliente se crea en `src/auth/authClient.js` a partir de `VITE_NEON_AUTH_URL`; `src/auth/AuthProvider.jsx` expone la sesión y las acciones `signInWithGoogle` / `signOut`; `src/pages/Login/` muestra el acceso, la carga de sesión y el aviso de configuración faltante. `src/App.jsx` no monta las rutas ni `useDebtors(user.id)` hasta que hay sesión.

Solo existe un botón de Google: no hay UI de correo/contraseña, enlace mágico ni otros proveedores. Para que la restricción sea real, además hay que desactivar correo/contraseña en Neon (paso 3).

### 1. Crear o habilitar Managed Better Auth en Neon

1. Entra en [console.neon.tech](https://console.neon.tech) y abre tu proyecto (o crea uno). Managed Better Auth está incluido en todos los planes: hasta 60 000 MAU en Free y 1 000 000 MAU en Launch/Scale.
2. Selecciona la rama que usarás: `main` para producción o una rama de desarrollo. Cada rama tiene sus propios usuarios, sesiones, URL de Auth y configuración.
3. Ve a **Auth** (o **Better Auth**) y pulsa **Enable Auth** / **Habilitar**. Si ya está habilitado, continúa.
4. Copia la **Auth Base URL** en **Settings → Better Auth → Project Info** (o en la página de Auth). Tiene este formato:

   ```text
   https://ep-xxxx.neonauth.<región>.aws.neon.tech/neondb/auth
   ```

> Requisitos de Neon: Managed Better Auth solo está disponible en regiones **AWS** y falla si el proyecto tiene **IP Allow** o **Private Networking** activados.

### 2. Configurar la variable de entorno

1. Copia `.env.example` a `.env.local` (en PowerShell: `Copy-Item .env.example .env.local`).
2. Pega tu Auth Base URL:

   ```env
   VITE_NEON_AUTH_URL=https://ep-xxxx.neonauth.us-east-2.aws.neon.tech/neondb/auth
   ```

3. Reinicia `npm run dev` o vuelve a ejecutar `npm run build`. Vite incrusta las variables `VITE_*` en tiempo de build; en producción debes configurar `VITE_NEON_AUTH_URL` en el hosting antes de construir.
4. No pongas secretos (`NEON_API_KEY`, `NEON_AUTH_COOKIE_SECRET`, Client Secret de Google) en variables `VITE_*`: se exponen en el navegador. Este SPA no necesita `NEON_AUTH_COOKIE_SECRET` (solo lo usa el SDK de servidor de Next.js).

### 3. Dejar únicamente Google como método de acceso

En desarrollo, Google OAuth ya viene activado con las claves compartidas de Neon (badge **Shared keys**), así que puedes probar el botón sin crear una app de Google. Esas claves muestran la marca de Neon y son solo para desarrollo/preproducción.

Para impedir de verdad el acceso con correo/contraseña:

- **Consola**: abre **Auth → Configuration** en tu proyecto/rama y desactiva **Email & Password** (correo y contraseña); guarda los cambios. No agregues otros proveedores OAuth (GitHub, Microsoft, etc.) ni plugins de Magic Link/Email OTP/Phone.
- **API** (alternativa verificable; sustituye `$PROJECT_ID`, `$BRANCH_ID` y `$NEON_API_KEY`):

  ```bash
  curl -X PATCH "https://console.neon.tech/api/v2/projects/$PROJECT_ID/branches/$BRANCH_ID/auth/email_and_password" \
    -H "Authorization: Bearer $NEON_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"enabled": false}'
  ```

  Comprueba con `GET` al mismo endpoint que `"enabled": false`. Repite el paso en cada rama que uses.

### 4. Probar en local

1. Con `npm run dev` abre `http://localhost:5173`.
2. Pulsa **Continuar con Google** e inicia sesión con una cuenta de Google.
3. Deberías volver a la app y ver tu nombre/avatar en el menú de la esquina superior derecha; **Cerrar sesión** te devuelve al login.

Los orígenes `localhost` (cualquier puerto, incluido `http://localhost:5173`) están preaprobados mientras **Allow Localhost** esté activado (lo está por defecto). Si en local aparece `INVALID_ORIGIN`, revisa que esa opción siga activa en **Settings → Better Auth**.

### 5. Pasar a producción (credenciales propias de Google)

Las claves compartidas de Google no deben usarse con usuarios reales. Para producción:

1. **Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com)):
   - Crea o selecciona un proyecto.
   - Configura **OAuth consent screen**: tipo External (o el que corresponda), nombre de la app (`Spot Me`), correo de soporte, correo del desarrollador y dominios autorizados (`tudominio.com`). En estado **Testing** solo entran los usuarios de prueba; para abrir al público, publica la pantalla de consentimiento y completa la verificación si Google la pide.
   - Ve a **Credentials → Create Credentials → OAuth client ID** y elige **Web application**.
   - En **Authorized JavaScript origins** añade el origen de tu app (`https://tu-app.com`) y, si Google lo solicita, el origen de tu Auth Base URL (`https://ep-xxxx.neonauth.<región>.aws.neon.tech`).
   - En **Authorized redirect URIs** añade exactamente:

     ```text
     {NEON_AUTH_BASE_URL}/callback/google
     ```

     Por ejemplo `https://ep-xxxx.neonauth.us-east-2.aws.neon.tech/neondb/auth/callback/google`. No pongas aquí la URL de tu app ni añadas una barra extra antes de `/callback`.
   - Copia **Client ID** y **Client Secret**.

2. **Neon Console** (rama de producción, p. ej. `main`):
   - Ve a **Settings → Better Auth** (o **Auth**) y en **OAuth providers** reemplaza Google por tus credenciales. La consola no permite cambiar de claves compartidas a propias en el mismo proveedor: elige **Remove Google** y luego **Add OAuth provider → Google** con tu Client ID y Client Secret, o actualiza sin borrar usando la CLI:

     ```bash
     neon neon-auth oauth-provider update --provider-id google --oauth-client-id <client-id> --oauth-client-secret <client-secret>
     ```

     Verifica con `neon neon-auth oauth-provider list`: debe mostrar tipo `standard` (no `shared`) y tu Client ID. Repite por cada rama que uses (cada rama tiene su propia Auth Base URL y credenciales).

3. **Dominios confiables (trusted domains)**:
   - En Neon: **Auth → Configuration → Domains**, añade cada origen donde corre la app con protocolo y sin barra final: `https://tu-app.com` (y `https://www.tu-app.com` si aplica). Este allowlist controla tanto los `callbackURL` de OAuth como los encabezados `Origin`; si falta, el login falla con `INVALID_ORIGIN` o vuelve a la app sin sesión.
   - Para previews con hosts dinámicos puedes usar un wildcard de un solo nivel (`https://*.preview.tudominio.com`), pero **no** agregues `https://*.vercel.app` (confiaría en cualquier sitio de Vercel); es mejor un dominio propio o cada URL exacta.

4. **Ajustes finales recomendados en Neon**:
   - **Settings → Better Auth → Application Name**: pon `Spot Me` para que los mensajes de auth usen ese nombre.
   - Desactiva **Allow Localhost** en **Settings → Better Auth** cuando pases a producción (solo déjalo activo para desarrollo).
   - Repite la desactivación de email/contraseña en la rama de producción (paso 3).
   - No es necesario configurar SMTP propio para un flujo 100 % Google; si habilitas flujos por correo (verificación, reset, etc.), sigue la checklist de producción de Neon con SMTP propio y verificación.

### Comportamiento de sesión y datos

- La sesión la gestiona Neon Auth (tablas en el esquema `neon_auth`); el cliente usa cookies con `credentials: 'include'` y `useSession()`.
- Los deudores y movimientos siguen siendo locales al navegador, pero separados por usuario con claves `spot-me:debtors:user:<id>`.
- Al primer inicio de sesión, si existe la clave antigua `spot-me:debtors:v1`, se copia a la cuenta y se elimina; `spot-me:debtors:legacy-owner:v1` evita que otra cuenta la reclame.
- Cerrar sesión no borra la libreta del usuario; al volver a entrar con la misma cuenta se recuperan sus datos en ese dispositivo.
- El service worker mantiene la app disponible sin conexión una vez cargada y autenticada, pero una recarga completa sin internet no puede verificar la sesión y mostrará el login hasta recuperar conexión.

### Solución de problemas frecuentes

| Síntoma | Causa probable | Solución |
| ------- | -------------- | -------- |
| Pantalla «Neon Auth no está configurado» | Falta `VITE_NEON_AUTH_URL`, la URL no es válida o no se reinició/reconstruyó | Revisa `.env.local`, usa una URL `https://…` completa y reinicia `npm run dev` o ejecuta `npm run build` |
| `redirect_uri_mismatch` en Google | La redirect URI no coincide con la Auth Base URL de la rama | Registra exactamente `{NEON_AUTH_BASE_URL}/callback/google` para la rama usada |
| `INVALID_ORIGIN` o error de CORS | El origen no está en dominios confiables o Allow Localhost está desactivado en desarrollo | Añade el dominio en **Auth → Configuration → Domains** o activa **Allow Localhost** solo en desarrollo |
| Google dice que la app no está verificada o bloquea el acceso | Pantalla de consentimiento en Testing o sin publicar | Añade usuarios de prueba o publica/verifica la consent screen |
| Google vuelve a la app pero no inicia sesión | El origen de `callbackURL` no está en dominios confiables, cookies bloqueadas o URL de otra rama | Revisa dominios confiables y que `VITE_NEON_AUTH_URL` sea la URL de la rama correcta |
| «No se pudo conectar con el servicio de autenticación» | URL incorrecta, sin conexión, proyecto con IP Allow/Private Networking o región no AWS | Revisa la URL y los requisitos de disponibilidad |
| Un usuario no ve sus deudores | Está entrando con otra cuenta de Google (los datos son por usuario en ese dispositivo) | Usa la cuenta original o revisa las claves `spot-me:debtors:user:*` en `localStorage` |

### Build y PWA

El service worker solo se genera en producción:

```bash
npm run build
npm run preview
```

Abre `http://localhost:4173` y verifica en DevTools → **Application**:

- **Manifest**: nombre, iconos y `display: standalone`.
- **Service Workers**: `sw.js` activo y controlando la página.
- **Cache Storage**: precache de Workbox.

Para probar el modo offline, inicia sesión primero, activa **Network → Offline** en DevTools y sigue usando la app sin recargar: el service worker ya sirvió el shell y puedes crear movimientos. Una recarga completa sin conexión no puede verificar la sesión con Neon Auth y mostrará el login hasta recuperar conexión (ver [Comportamiento de sesión y datos](#comportamiento-de-sesión-y-datos)).

> La instalación como app requiere HTTPS (o `localhost`). En iOS usa **Safari → Compartir → Añadir a pantalla de inicio**; el aviso automático solo aparece en navegadores compatibles con `beforeinstallprompt` (Chrome/Edge en Android y escritorio).

## Scripts

| Script            | Descripción                                      |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo con HMR                   |
| `npm run build`   | Build de producción + generación de la PWA       |
| `npm run preview` | Sirve el build de producción para probar la PWA  |

## Organización del código

- Cada vista vive en `src/pages/<View>/` con su propio `.jsx` y `.css`.
- Cada componente reutilizable vive en `src/components/<Component>/` con su propio `.jsx` y `.css`.
- `src/components/Form/` concentra las primitivas compartidas de formularios (`Form`, `FormField`, `FormActions` y `FormError`).
- `src/components/Button/` e `src/components/IconButton/` centralizan los botones y sus variantes.
- `src/components/DatePicker/` envuelve `react-day-picker` y `date-fns` para mostrar un calendario en español que trabaja con fechas `YYYY-MM-DD`.
- Las imágenes y recursos que importa React van en `src/assets/`. Los archivos que necesitan una URL pública (favicon, iconos PWA) permanecen en `public/`.
- La autenticación vive en `src/auth/` (cliente de Neon y proveedor de sesión), la pantalla de acceso en `src/pages/Login/` y el menú de cuenta en `src/components/UserMenu/`.
- El tema claro/oscuro vive en `src/theme/ThemeProvider.jsx` y los tokens de color en `src/styles/global.css`; el script inicial de `index.html` aplica el tema antes de pintar para evitar destellos.
- El código, los nombres de archivos, variables y comentarios están en inglés. Los textos visibles para el usuario están en español.

## Estructura del proyecto

```text
spot-me/
├─ public/
│  ├─ favicon.svg
│  └─ icons/
│     ├─ icon-192.png
│     ├─ icon-512.png
│     ├─ icon-maskable-512.png
│     └─ apple-touch-icon.png
├─ docs/                         # Capturas para la documentación
├─ src/
│  ├─ assets/
│  │  └─ images/                  # 10 ilustraciones: smile, penguin, heart, sunglasses,
│  │                              # piggy-bank, cat, plant, rocket, coffee, rabbit (.webp)
│  ├─ auth/
│  │  ├─ authClient.js           # Cliente @neon/auth y validación de la URL
│  │  └─ AuthProvider.jsx        # Sesión, login con Google y cierre de sesión
│  ├─ components/
│  │  ├─ AppAlert/
│  │  │  ├─ AppAlert.jsx
│  │  │  └─ AppAlert.css
│  │  ├─ Avatar/                  # Iniciales o foto de perfil
│  │  ├─ AvatarPicker/            # Modal para elegir foto de perfil
│  │  ├─ Badge/
│  │  ├─ Button/
│  │  ├─ ConfirmDialog/
│  │  ├─ CustomSelect/           # Desplegable accesible con estilos propios
│  │  ├─ DatePicker/              # Calendario con react-day-picker
│  │  ├─ DebtorForm/
│  │  ├─ DebtorRow/
│  │  ├─ EmptyState/
│  │  ├─ Form/                   # Form, FormField, FormActions y FormError
│  │  ├─ IconButton/
│  │  ├─ Icons/                  # Iconos SVG inline
│  │  ├─ InstallPrompt/
│  │  ├─ Modal/                  # Modal accesible (bottom sheet en móvil)
│  │  ├─ QuickActions/           # Botón flotante y acciones rápidas
│  │  ├─ TopBar/
│  │  ├─ TransactionForm/
│  │  ├─ TransactionItem/
│  │  └─ UserMenu/               # Avatar, cuenta y cerrar sesión
│  ├─ hooks/
│  │  └─ useDebtors.js           # Estado + persistencia por usuario + cálculos
│  ├─ pages/
│  │  ├─ DebtorDetail/           # Detalle del deudor + historial
│  │  │  ├─ DebtorDetail.jsx
│  │  │  └─ DebtorDetail.css
│  │  ├─ Home/                   # Dashboard, resumen, búsqueda y filtros
│  │  │  ├─ Home.jsx
│  │  │  └─ Home.css
│  │  ├─ Login/                  # Acceso con Google y avisos de configuración
│  │  │  ├─ Login.jsx
│  │  │  └─ Login.css
│  │  └─ NotFound/
│  │     ├─ NotFound.jsx
│  │     └─ NotFound.css
│  ├─ styles/
│  │  ├─ global.css              # Reset, tokens claros/oscuros, tipografía y layout base
│  │  └─ index.css
│  ├─ theme/
│  │  └─ ThemeProvider.jsx       # Tema claro/oscuro persistente y sincronizado
│  ├─ utils/
│  │  ├─ avatars.js               # Presets de fotos de perfil y validación del id
│  │  ├─ date.js                 # Fechas locales YYYY-MM-DD sin desfases
│  │  ├─ format.js               # Moneda, iniciales, búsqueda, saldos
│  │  └─ id.js                   # UUID con fallback
│  ├─ App.jsx                    # Puerta de autenticación, rutas y composición
│  ├─ config.js                  # Nombre, moneda, locale y claves de storage
│  └─ main.jsx                   # Entrada, fuentes, AuthProvider y service worker
├─ .env.example                   # Plantilla de VITE_NEON_AUTH_URL
├─ index.html
├─ vite.config.js
├─ package.json
└─ README.md
```

## Modelo de datos

```json
[
  {
    "id": "5f0c2c1e-9a4f-4d88-b8d5-0e7b2d6a1c33",
    "name": "Camila Torres",
    "phone": "300 123 4567",
    "note": "Compañera de trabajo, paga quincenal",
    "avatar": "penguin",
    "createdAt": "2026-12-01T15:20:00.000Z",
    "transactions": [
      {
        "id": "1c7e5a8b-3b2f-4a44-9a9c-9f2c1a7d8e11",
        "type": "loan",
        "amount": 250000,
        "date": "2026-11-20",
        "reason": "Préstamo para el arriendo de noviembre",
        "createdAt": "2026-11-20T14:05:00.000Z"
      },
      {
        "id": "b2d4c6f0-5a1b-4e2d-8f3c-7a9b0c1d2e3f",
        "type": "payment",
        "amount": 50000,
        "date": "2026-12-10",
        "reason": "Abono en efectivo",
        "createdAt": "2026-12-10T18:30:00.000Z"
      }
    ]
  }
]
```

- `type`: `loan` suma a la deuda; `payment` resta.
- `amount`: número redondeado a centavos.
- `date`: `YYYY-MM-DD` en hora local. La vista de detalle ordena por fecha descendente y agrupa por mes.
- `reason`: opcional tanto para préstamos como para devoluciones.
- `avatar`: `''` o ausente usa las iniciales; o uno de `smile`, `penguin`, `heart`, `sunglasses`, `piggy-bank`, `cat`, `plant`, `rocket`, `coffee`, `rabbit`.
- El saldo es **suma de préstamos − suma de devoluciones**. Un saldo negativo se muestra como **A favor** del deudor.

Los datos se guardan en `localStorage` con una clave por cuenta:

```text
spot-me:debtors:user:<userId codificado con encodeURIComponent>
```

- `spot-me:debtors:v1`: clave antigua global anterior al login; se copia a la primera cuenta que inicia sesión y se elimina.
- `spot-me:debtors:legacy-owner:v1`: guarda la clave de la cuenta que reclamó los datos antiguos para que otra cuenta no pueda apropiarse de ellos.
- Las cuentas y sesiones no viven en `localStorage`: las gestiona Neon Auth en el esquema `neon_auth` de la rama.

Para borrar los datos de una cuenta en desarrollo, localiza su clave en DevTools → **Application → Local Storage** y elimínala:

```js
localStorage.removeItem('spot-me:debtors:user:<valor-visible-en-la-clave>')
```

## Persistencia y migración futura

Todo el acceso a datos está concentrado en `src/hooks/useDebtors.js`, que recibe el `userId` de la sesión de Neon Auth (`useDebtors(user.id)` en `src/App.jsx`). Los componentes solo consumen acciones y estado:

```js
const {
  debtors, totalBalance, pendingCount, storageError,
  addDebtor, updateDebtor, removeDebtor,
  addTransaction, updateTransaction, removeTransaction,
} = useDebtors(user.id)
```

El hook aísla los datos por cuenta y ejecuta la migración única de la clave antigua. Para migrar la libreta a Firebase Realtime Database, Supabase u otra API REST:

1. Sustituye `readStoredDebtors(storageKey)` por la carga inicial remota del usuario autenticado.
2. Reemplaza el efecto que escribe en `localStorage` por las llamadas `POST/PUT/DELETE` (verificando la sesión de Neon Auth en el servidor).
3. Mantén las mismas firmas de las acciones para no tocar las vistas.
4. Si usas escrituras optimistas, actualiza el estado local primero y sincroniza después.

La libreta actual funciona sin conexión una vez cargada y autenticada, pero Neon Auth necesita red para verificar una sesión nueva, por lo que una migración a la nube debería incluir una cola de sincronización o una estrategia offline-first (Firestore/Realtime con persistencia local).

## Personalización rápida

En `src/config.js`:

```js
export const APP_NAME = 'Spot Me'
export const APP_TAGLINE = 'Cuentas claras, sin enredos.'
export const CURRENCY_SYMBOL = '$'
export const LOCALE = 'es-CO'
```

- Cambia `CURRENCY_SYMBOL` y `LOCALE` si usas otra moneda o formato numérico.
- La URL de autenticación no va en `src/config.js`: se define con `VITE_NEON_AUTH_URL` en `.env.local` (y en el entorno del hosting para producción).
- Para renombrar la app en la PWA, actualiza también `name` y `short_name` en `vite.config.js` y los textos de `index.html`. Para los mensajes de autenticación, cambia **Application Name** en **Settings → Better Auth** de Neon.

Los colores, radios y tipografías están definidos como variables CSS en `src/styles/global.css`. Usa `--font-display` para títulos (Bebas Neue) y `--font-body` para el resto (Nunito).

Si publicas en un subdirectorio (por ejemplo GitHub Pages), ajusta `base` en `vite.config.js`, `start_url`/`scope` del manifest y añade `basename={import.meta.env.BASE_URL}` al `BrowserRouter` en `src/App.jsx`.

Al usar rutas limpias con `BrowserRouter`, el servidor debe devolver `index.html` para cualquier ruta (SPA fallback). Vite lo hace en desarrollo y `preview`, y el service worker usa `navigateFallback: 'index.html'`; en un hosting estático añade la reescritura correspondiente (por ejemplo, un `404.html` que copie `index.html` en GitHub Pages).

## PWA

Configurada en `vite.config.js` con `vite-plugin-pwa`:

- `registerType: 'autoUpdate'` y registro explícito en `src/main.jsx`.
- Manifest generado en el build como `manifest.webmanifest` (nombre, tema, iconos normales y maskable).
- Precaché de HTML, JS, CSS, SVG, PNG, WOFF y WOFF2 (incluye las fuentes locales).
- `navigateFallback: 'index.html'` para recargas directas.
- Icono maskable con zona segura y `apple-touch-icon` para iOS.

## Verificado

- Build de producción correcto con `npm run build` tras integrar Neon Auth (Vite muestra solo el aviso no fatal de tamaño de chunk).
- Flujos de deudores, movimientos, saldos, búsqueda y filtros: implementados y verificados previamente; deben revisarse de nuevo tras configurar Neon Auth.
- Inicio y cierre de sesión con Google: implementados, pero pendientes de probar en el navegador con un proyecto real de Neon y credenciales configuradas.

---

Proyecto privado de gestión personal. Los datos de deudores no salen del dispositivo; las cuentas y sesiones se gestionan con Neon Auth y Google OAuth 2.0.
