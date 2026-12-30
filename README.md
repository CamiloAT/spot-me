# Spot Me

PWA mobile-first para gestionar préstamos personales: deudores, préstamos, devoluciones y saldos. El acceso está protegido con **Google OAuth 2.0** mediante **Neon Auth (Managed Better Auth)** y los datos de cada cuenta se guardan en **Neon Postgres** a través de la **Neon Data API**, por lo que se sincronizan entre dispositivos.

> Cuentas claras, sin enredos.

## Características

- **Balance total** de todo lo que te deben y **saldo individual** calculado en tiempo real.
- **Buscador** por nombre (tolera acentos y mayúsculas), teléfono o nota.
- **Filtros**: todos, pendientes, saldados y a favor.
- **Deudores**: crear, editar y eliminar; teléfono y nota opcionales.
- **Movimientos**: préstamos y devoluciones con monto, fecha editable (pasada o futura) y motivo.
- **Historial cronológico** agrupado por mes, con edición y eliminación de movimientos.
- **Acceso solo con Google**: inicio y cierre de sesión con Google OAuth 2.0 a través de Neon Auth; toda la app queda detrás del inicio de sesión y no hay formularios de correo/contraseña.
- **Datos por cuenta en la nube**: cada usuario autenticado tiene su propia libreta en `public.debtors`, protegida con Row Level Security (`auth.user_id() = user_id`). Los datos guardados antes en `localStorage` se migran una sola vez cuando la nube está vacía.
- **Sincronización entre dispositivos**: la libreta se vuelve a cargar al enfocar la app o al recuperar conexión, así que los cambios hechos en el celular aparecen en el computador (y viceversa).
- **Acciones rápidas**: botón flotante circular abajo a la derecha que difumina la pantalla y despliega opciones para añadir un deudor, registrar un préstamo o registrar una devolución desde Inicio.
- **Persistencia en Neon Data API** con estados de carga, reintento y mensajes de error claros; las acciones de crear, editar, eliminar y registrar movimientos esperan la confirmación de la nube antes de cerrar el formulario.
- **PWA instalable** con manifest, iconos (generados a partir de `src/assets/images/logo.png`), service worker, precache y aviso de instalación.
- **Marca Spot Me**: el logo de la mano con dinero aparece en el inicio de sesión, en el tablero y en los iconos de la PWA, con fondo verde sólido y esquinas redondeadas.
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
- `@neon/neon-js` con `BetterAuthReactAdapter` para Managed Better Auth (Google OAuth 2.0) y la Neon Data API
- Neon Postgres (`public.debtors`) con Row Level Security por usuario
- `localStorage` solo para el tema y como respaldo legado de una única migración a la nube
- `@fontsource/bebas-neue` y `@fontsource/nunito` para tipografía local
- React Router DOM para la navegación con rutas limpias en inglés (`/` y `/debtor/:id`) y redirecciones desde `/deudor/:id` y enlaces hash antiguos
- `react-day-picker` v10 + `date-fns` para el selector de fecha personalizado
- Componentes propios con CSS puro; sin librerías de UI genéricas

## Requisitos

- Node.js **22.12+**
- npm 10+
- Un proyecto de **Neon** (Postgres 18 o anterior) con Managed Better Auth y la **Data API** habilitados en una rama (solo regiones AWS; no compatible con IP Allow ni Private Networking)
- La tabla `public.debtors` con RLS creada con `src/database/neon-schema.sql`
- Una app de Google OAuth (para producción; en desarrollo se pueden usar las credenciales compartidas de Neon)

## Puesta en marcha

```bash
npm install
cp .env.example .env.local
```

Completa en `.env.local`:

- `VITE_NEON_AUTH_URL` con la **Auth Base URL** de tu rama de Neon.
- `VITE_NEON_DATA_API_URL` con la **API URL** de la Data API de tu rama. Si solo defines la de Auth y sigue el formato estándar `https://ep-xxxx.neonauth.<región>.aws.neon.tech/neondb/auth`, la app deduce la de Data API automáticamente.

Antes de probar la app, habilita la Data API y ejecuta `src/database/neon-schema.sql` (ver [Base de datos en Neon (Data API)](#base-de-datos-en-neon-data-api) y [Autenticación con Neon y Google](#autenticación-con-neon-y-google)). Sin las variables la app muestra una pantalla de configuración pendiente en lugar del login.

```bash
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173`).

## Despliegue en Vercel

El repositorio incluye `vercel.json` con la reescritura SPA para que rutas como `/debtor/:id` funcionen al recargar o abrir un enlace directo, y con `Cache-Control` de revalidación para `sw.js`.

1. Sube el proyecto a GitHub e impórtalo en [Vercel](https://vercel.com/new). Vercel detecta Vite y usa `npm run build` con salida en `dist`.
2. En **Project Settings → Environment Variables**, agrega para **Production** (y **Preview** si aplica):
   - `VITE_NEON_AUTH_URL`
   - `VITE_NEON_DATA_API_URL`

   Son las mismas URLs públicas de tu rama de Neon. Vite las incrusta en el build, así que después de cambiarlas hay que hacer **Redeploy**.
3. En Neon Console → tu rama → **Auth → Configuration → Domains**, agrega el dominio de Vercel con protocolo y sin barra final: `https://tu-proyecto.vercel.app` (y tu dominio propio si lo agregas). Sin ese dominio en la lista, el login redirige con error o responde `INVALID_ORIGIN`.
4. Opcional pero recomendado: en **Postgres database → Data API → Settings → Advanced settings → CORS allowed origins**, agrega `https://tu-proyecto.vercel.app` para limitar el acceso a tu dominio.
5. Para producción con Google OAuth propio (las claves compartidas de Neon son solo para desarrollo):
   - En Google Cloud Console → **Google Auth Platform → Clients** (o **APIs & Services → Credentials**), edita tu cliente OAuth Web y agrega en **Authorized redirect URIs** exactamente `{VITE_NEON_AUTH_URL}/callback/google` (la URL de Neon Auth, no la de Vercel). En **Authorized JavaScript origins** agrega `https://tu-proyecto.vercel.app` y el origen de tu Auth Base URL si Google lo solicita.
   - En Neon Console → tu rama → **Auth → OAuth providers**, reemplaza Google (claves compartidas) por tus credenciales: Client ID y Client Secret.
   - En la pantalla de consentimiento de Google, agrega tu dominio en **Authorized domains** y publica la app si la usarán usuarios fuera de tu lista de pruebas.
6. Abre `https://tu-proyecto.vercel.app`, inicia sesión con Google, crea un deudor y comprueba que aparece en otro dispositivo con la misma cuenta. Vercel ya sirve la app por HTTPS, necesario para el service worker y OAuth.

## Base de datos en Neon (Data API)

La app habla directamente con Neon desde el navegador mediante `@neon/neon-js` y la Data API (PostgREST + JWT de Neon Auth). No hay backend propio: la seguridad depende de RLS y de los permisos de Postgres.

### 1. Activar la Data API

1. En [Neon Console](https://console.neon.tech) abre tu proyecto y selecciona la rama correcta (`main` para producción).
2. Ve a **Postgres database → Data API**.
3. Marca **Use Neon Auth** para que la Data API acepte los JWT de Managed Better Auth.
4. Deja marcada **Grant public schema access** para que el rol `authenticated` pueda leer y escribir en `public` (el SQL de abajo también incluye los `GRANT` necesarios).
5. Pulsa **Enable Data API**.
6. En la pestaña **API** copia la **API URL**. Tiene este formato:

   ```text
   https://ep-xxxx.apirest.<región>.aws.neon.tech/neondb/rest/v1
   ```

> Requisitos de Neon: la Data API se activa por rama, no funciona con Postgres 19, y no es compatible con proyectos que tengan **IP Allow** o **Private Networking**. Si cambias de rama, repite la activación y usa sus propias URLs.

### 2. Crear la tabla, RLS y permisos

1. En Neon Console abre **SQL Editor** sobre la misma rama.
2. Copia y ejecuta el contenido completo de [`src/database/neon-schema.sql`](src/database/neon-schema.sql). El script:
   - crea `public.debtors` con una fila por deudor y los movimientos en `transactions jsonb`;
   - crea un índice por `user_id` y fecha;
   - activa Row Level Security con la política `manage_own_debtors` (`auth.user_id() = user_id`);
   - concede `USAGE` en `public` y `SELECT/INSERT/UPDATE/DELETE` sobre `debtors` al rol `authenticated`.
3. Vuelve a **Postgres database → Data API** y pulsa **Refresh schema cache** para que la API reconozca la tabla y sus columnas.
4. Revisa que la sección de seguridad de la Data API no muestre advertencias de tablas sin RLS.

> La política usa `user_id text DEFAULT (auth.user_id())`: al insertar, la app no envía `user_id` y Postgres lo rellena con el `sub` del JWT. Así cada fila queda ligada a la cuenta de Google que la creó y ningún usuario puede leer ni modificar filas de otro.

### 3. Configurar las variables de entorno

En `.env.local` (desarrollo) o en el panel del hosting (producción):

```env
VITE_NEON_AUTH_URL=https://ep-xxxx.neonauth.<región>.aws.neon.tech/neondb/auth
VITE_NEON_DATA_API_URL=https://ep-xxxx.apirest.<región>.aws.neon.tech/neondb/rest/v1
```

- Ambas son URLs públicas de tu rama; no son secretos, pero tampoco pongas en variables `VITE_*` claves privadas como `NEON_API_KEY` o el Client Secret de Google.
- Si cambias de rama, cambia también las URLs y ejecuta el SQL en la nueva rama.
- Reinicia `npm run dev` o vuelve a ejecutar `npm run build` después de cambiar `.env.local`.

### 4. Probar la sincronización

1. Inicia sesión con Google en el computador y crea un deudor con un movimiento.
2. Abre la app en el celular (o en otra ventana/incógnito) e inicia sesión con la **misma cuenta de Google**: debe aparecer la misma libreta.
3. Haz un cambio en un dispositivo y vuelve a enfocar la app en el otro (o recarga): la lista se actualiza al recuperar el foco.
4. Si algo falla, la app muestra el error en el formulario, en la pantalla de carga o como alerta superior. Los errores técnicos completos quedan en la consola del navegador.

## Autenticación con Neon y Google

La app usa `@neon/neon-js` con `BetterAuthReactAdapter` (**Managed Better Auth**) y la Data API en un único cliente. El cliente se crea en `src/auth/authClient.js` a partir de `VITE_NEON_AUTH_URL` y `VITE_NEON_DATA_API_URL` (o deriva la segunda de la primera); `src/auth/AuthProvider.jsx` expone la sesión y las acciones `signInWithGoogle` / `signOut`; `src/pages/Login/` muestra el acceso, la carga de sesión y el aviso de configuración faltante. `src/App.jsx` no monta las rutas ni `useDebtors(user.id)` hasta que hay sesión.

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

### 2. Configurar las variables de entorno

1. Copia `.env.example` a `.env.local` (en PowerShell: `Copy-Item .env.example .env.local`).
2. Pega tu Auth Base URL y la API URL de la Data API:

   ```env
   VITE_NEON_AUTH_URL=https://ep-xxxx.neonauth.us-east-2.aws.neon.tech/neondb/auth
   VITE_NEON_DATA_API_URL=https://ep-xxxx.apirest.us-east-2.aws.neon.tech/neondb/rest/v1
   ```

3. Reinicia `npm run dev` o vuelve a ejecutar `npm run build`. Vite incrusta las variables `VITE_*` en tiempo de build; en producción debes configurarlas en el hosting antes de construir.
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

- La sesión la gestiona Neon Auth (tablas en el esquema `neon_auth`); el cliente usa cookies con `credentials: 'include'` y `useSession()`. `@neon/neon-js` inyecta automáticamente el JWT en cada petición a la Data API.
- Los deudores y movimientos viven en `public.debtors` (Neon Postgres), aislados por usuario mediante RLS. Cualquier dispositivo con la misma cuenta de Google ve los mismos datos.
- La app carga la libreta al iniciar sesión y la vuelve a consultar al enfocar la ventana, al cambiar de pestaña visible o al recuperar conexión. Si hay una mutación en curso, no pisa el cambio local.
- Migración única desde versiones anteriores: si la nube está vacía, se importan los deudores de `spot-me:debtors:user:<id>` y de la clave global antigua `spot-me:debtors:v1`; solo después de que la inserción tenga éxito se limpian las claves locales. `spot-me:debtors:legacy-owner:v1` evita que otra cuenta reclame los datos globales antiguos. Si la nube ya tiene datos, las copias locales obsoletas se descartan para que no reaparezcan si luego se borra todo.
- Cerrar sesión no borra la libreta; al volver a entrar con la misma cuenta se recuperan los datos desde Neon. Otra cuenta de Google distinta tiene su propia libreta vacía.
- El service worker mantiene el shell de la PWA en caché, pero la libreta necesita conexión para leer y escribir en Neon. Sin internet, la app muestra un estado de error con botón **Reintentar** (o una alerta si ya había datos cargados); una recarga completa sin conexión tampoco puede verificar la sesión.

### Solución de problemas frecuentes

| Síntoma | Causa probable | Solución |
| ------- | -------------- | -------- |
| Pantalla «Neon Auth y Data API no están configurados» | Falta `VITE_NEON_AUTH_URL`, falta `VITE_NEON_DATA_API_URL` (y no se pudo deducir), alguna URL no es válida o no se reinició/reconstruyó | Revisa `.env.local`, usa URLs `https://…` completas y reinicia `npm run dev` o ejecuta `npm run build` |
| `redirect_uri_mismatch` en Google | La redirect URI no coincide con la Auth Base URL de la rama | Registra exactamente `{NEON_AUTH_BASE_URL}/callback/google` para la rama usada |
| `INVALID_ORIGIN` o error de CORS | El origen no está en dominios confiables o Allow Localhost está desactivado en desarrollo | Añade el dominio en **Auth → Configuration → Domains** o activa **Allow Localhost** solo en desarrollo |
| Google dice que la app no está verificada o bloquea el acceso | Pantalla de consentimiento en Testing o sin publicar | Añade usuarios de prueba o publica/verifica la consent screen |
| Google vuelve a la app pero no inicia sesión | El origen de `callbackURL` no está en dominios confiables, cookies bloqueadas o URL de otra rama | Revisa dominios confiables y que `VITE_NEON_AUTH_URL` sea la URL de la rama correcta |
| «No se pudo conectar con el servicio de autenticación» | URL incorrecta, sin conexión, proyecto con IP Allow/Private Networking o región no AWS | Revisa la URL y los requisitos de disponibilidad |
| «La tabla `debtors` no está disponible en Neon» | No se ejecutó el SQL, la rama es otra o la caché de esquema está desactualizada | Ejecuta `src/database/neon-schema.sql` en la rama correcta y pulsa **Refresh schema cache** en **Postgres database → Data API** |
| «No tienes permiso para acceder a la tabla `debtors`» | Faltan permisos para `authenticated`, RLS mal configurado o la Data API no usa Neon Auth | Vuelve a ejecutar `src/database/neon-schema.sql`, revisa que **Use Neon Auth** esté activo y que la política `manage_own_debtors` exista |
| «No se pudo conectar con la nube de Neon» | Data API desactivada, `VITE_NEON_DATA_API_URL` incorrecta, sin internet o CORS bloqueado | Revisa **Postgres database → Data API**, la API URL de la rama y la conexión; en producción, permite el origen en la configuración de CORS de la Data API |
| «Tu sesión expiró o no es válida» | El JWT venció (≈15 min) o la sesión se invalidó | Cierra sesión y vuelve a entrar con Google |
| Un usuario no ve sus deudores | Está entrando con otra cuenta de Google, la Data API apunta a otra rama o RLS no devuelve filas | Usa la cuenta original, revisa que las URLs sean de la misma rama y que `user_id` de las filas coincida con `auth.user_id()` |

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

El service worker mantiene el shell de la app en caché, pero la libreta se lee y escribe en Neon, así que sin conexión las operaciones fallan con un mensaje claro y la opción de reintentar cuando vuelva internet. Una recarga completa sin conexión tampoco puede verificar la sesión con Neon Auth y mostrará el login hasta recuperar conexión (ver [Comportamiento de sesión y datos](#comportamiento-de-sesión-y-datos)).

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
- La autenticación y el cliente de Neon viven en `src/auth/` (cliente `@neon/neon-js` y proveedor de sesión), el esquema SQL de la base en `src/database/neon-schema.sql`, el acceso a la Data API en `src/data/debtorApi.js`, la normalización del modelo en `src/utils/debtors.js`, la pantalla de acceso en `src/pages/Login/` y el menú de cuenta en `src/components/UserMenu/`.
- El tema claro/oscuro vive en `src/theme/ThemeProvider.jsx` y los tokens de color en `src/styles/global.css`; el script inicial de `index.html` aplica el tema antes de pintar para evitar destellos.
- El código, los nombres de archivos, variables y comentarios están en inglés. Los textos visibles para el usuario están en español.

## Estructura del proyecto

```text
spot-me/
├─ public/
│  ├─ favicon.ico
│  └─ icons/
│     ├─ icon-192.png
│     ├─ icon-512.png
│     ├─ icon-maskable-512.png
│     └─ apple-touch-icon.png
├─ src/
│  ├─ assets/
│  │  └─ images/                  # logo.png y 10 ilustraciones: smile, penguin, heart,
│  │                              # sunglasses, piggy-bank, cat, plant, rocket, coffee, rabbit (.webp)
│  ├─ auth/
│  │  ├─ authClient.js           # Cliente @neon/neon-js (Auth + Data API) y URLs
│  │  └─ AuthProvider.jsx        # Sesión, login con Google y cierre de sesión
│  ├─ database/
│  │  └─ neon-schema.sql         # Tabla public.debtors + índice + RLS + permisos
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
│  │  ├─ Icons/                  # Iconos SVG inline y componente LogoMark
│  │  ├─ InstallPrompt/
│  │  ├─ Modal/                  # Modal accesible (bottom sheet en móvil)
│  │  ├─ QuickActions/           # Botón flotante y acciones rápidas
│  │  ├─ TopBar/
│  │  ├─ TransactionForm/
│  │  ├─ TransactionItem/
│  │  └─ UserMenu/               # Avatar, cuenta y cerrar sesión
│  ├─ data/
│  │  └─ debtorApi.js            # CRUD contra public.debtors vía Neon Data API
│  ├─ hooks/
│  │  └─ useDebtors.js           # Estado, carga/sincronización, migración y cálculos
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
│  │  ├─ debtors.js              # Normalización/validación de deudores y movimientos
│  │  ├─ format.js               # Moneda, iniciales, búsqueda, saldos
│  │  └─ id.js                   # UUID con fallback
│  ├─ App.jsx                    # Puerta de autenticación, rutas y composición
│  ├─ config.js                  # Nombre, moneda, locale y claves locales legadas
│  └─ main.jsx                   # Entrada, fuentes, AuthProvider y service worker
├─ .env.example                   # Plantilla de VITE_NEON_AUTH_URL y VITE_NEON_DATA_API_URL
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

### Tabla `public.debtors`

Cada deudor es una fila; sus movimientos se guardan como un arreglo JSONB en `transactions`, no en una tabla aparte. El JSON de arriba es el formato que maneja la app; en Postgres se mapea así:

| Columna | Tipo | Notas |
| ------- | ---- | ----- |
| `id` | `text` PK | UUID generado en el cliente |
| `user_id` | `text` NOT NULL | `DEFAULT (auth.user_id())`; liga la fila al usuario del JWT |
| `name` | `text` NOT NULL | Nombre del deudor |
| `phone` | `text` NOT NULL | `''` si no se indicó |
| `note` | `text` NOT NULL | `''` si no se indicó |
| `avatar` | `text` NOT NULL | `''` (iniciales) o id de una ilustración |
| `transactions` | `jsonb` NOT NULL | Arreglo de movimientos (`[]` por defecto) |
| `created_at` | `timestamptz` NOT NULL | Se mapea a `createdAt` en la app |
| `updated_at` | `timestamptz` NOT NULL | Se actualiza en cada escritura |

La política RLS `manage_own_debtors` (`auth.user_id() = user_id`) aplica a `SELECT`, `INSERT`, `UPDATE` y `DELETE`, así que la Data API solo devuelve y acepta filas del usuario autenticado.

Para borrar todas las filas de una cuenta en desarrollo, usa el SQL Editor de Neon (sustituye el UUID por el `sub` del usuario):

```sql
DELETE FROM public.debtors WHERE user_id = '<user-id>';
```

### Claves locales heredadas

`localStorage` ya no almacena la libreta activa. Solo se conservan estas claves para la migración única desde versiones anteriores y para el tema:

- `spot-me:debtors:user:<userId codificado con encodeURIComponent>`: respaldo por usuario de versiones previas; se importa a Neon si la nube está vacía y se elimina al terminar.
- `spot-me:debtors:v1`: clave global anterior al login; se importa a la primera cuenta que inicia sesión y se elimina.
- `spot-me:debtors:legacy-owner:v1`: marca qué cuenta reclamó los datos globales antiguos para que otra no se apropie de ellos.
- `spot-me:theme`: preferencia local de tema claro/oscuro.

Las cuentas y sesiones no viven en `localStorage`: las gestiona Neon Auth en el esquema `neon_auth` de la rama.

## Persistencia y sincronización

Todo el acceso a datos está concentrado en `src/hooks/useDebtors.js` (estado, carga, sincronización, migración y cálculos) y `src/data/debtorApi.js` (CRUD contra la Data API). El hook recibe el `userId` de la sesión de Neon Auth (`useDebtors(user.id)` en `src/App.jsx`). Los componentes solo consumen estado y acciones:

```js
const {
  debtors, totalBalance, pendingCount,
  isLoading, loadError, storageError, reload,
  addDebtor, updateDebtor, removeDebtor,
  addTransaction, updateTransaction, removeTransaction,
} = useDebtors(user.id)
```

- `isLoading` y `loadError` controlan la carga inicial y la pantalla de reintento; `reload()` vuelve a consultar la nube.
- `storageError` muestra una alerta superior si falla una sincronización en segundo plano.
- Todas las acciones de escritura son asíncronas: esperan la respuesta de Neon, actualizan el estado con la fila devuelta y lanzan un `Error` con mensaje en español si algo falla. Los formularios, el diálogo de borrado y el selector de avatar esperan esa promesa, deshabilitan sus botones y muestran el error sin cerrarse.
- Si dos dispositivos editan al mismo tiempo, gana la última escritura completa de la fila (last-write-wins). Al enfocar el otro dispositivo, se recarga la lista desde la nube.
- La migración local solo se ejecuta cuando la consulta remota devuelve una lista vacía; si la inserción masiva falla, las claves locales se conservan para reintentar. Si la nube ya tiene filas, se descartan los respaldos locales obsoletos.

La libreta necesita conexión con Neon para leer y escribir. El service worker mantiene el shell en caché, pero no hay cola de sincronización offline: si no hay red, las operaciones muestran el error y se pueden reintentar cuando vuelva la conexión.

## Personalización rápida

En `src/config.js`:

```js
export const APP_NAME = 'Spot Me'
export const APP_TAGLINE = 'Cuentas claras, sin enredos.'
export const CURRENCY_SYMBOL = '$'
export const LOCALE = 'es-CO'
```

- Cambia `CURRENCY_SYMBOL` y `LOCALE` si usas otra moneda o formato numérico.
- Las URLs de Neon no van en `src/config.js`: se definen con `VITE_NEON_AUTH_URL` y `VITE_NEON_DATA_API_URL` en `.env.local` (y en el entorno del hosting para producción). Si cambias el esquema de la base, actualiza también `src/database/neon-schema.sql` y pulsa **Refresh schema cache** en la consola de Neon.
- Para renombrar la app en la PWA, actualiza también `name` y `short_name` en `vite.config.js` y los textos de `index.html`. Para los mensajes de autenticación, cambia **Application Name** en **Settings → Better Auth** de Neon.

Los colores, radios y tipografías están definidos como variables CSS en `src/styles/global.css`. Usa `--font-display` para títulos (Bebas Neue) y `--font-body` para el resto (Nunito).

Si publicas en un subdirectorio (por ejemplo GitHub Pages), ajusta `base` en `vite.config.js`, `start_url`/`scope` del manifest y añade `basename={import.meta.env.BASE_URL}` al `BrowserRouter` en `src/App.jsx`.

Al usar rutas limpias con `BrowserRouter`, el servidor debe devolver `index.html` para cualquier ruta (SPA fallback). Vite lo hace en desarrollo y `preview`, y el service worker usa `navigateFallback: 'index.html'`; en un hosting estático añade la reescritura correspondiente (por ejemplo, un `404.html` que copie `index.html` en GitHub Pages).

## PWA

Configurada en `vite.config.js` con `vite-plugin-pwa`:

- `registerType: 'autoUpdate'` y registro explícito en `src/main.jsx`.
- Manifest generado en el build como `manifest.webmanifest` (nombre, tema, iconos normales y maskable).
- Precaché de HTML, JS, CSS, SVG, PNG, WEBP, WOFF y WOFF2 (incluye las fuentes locales y las fotos de perfil).
- `navigateFallback: 'index.html'` para recargas directas.
- Iconos PWA (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` y `favicon.ico`) derivados de `src/assets/images/logo.png`: fondo verde sólido, esquinas redondeadas en los iconos normales y zona segura en el maskable.

## Verificado

- Build de producción correcto con `npm run build` tras integrar `@neon/neon-js` y la Data API (Vite muestra solo el aviso no fatal de tamaño de chunk).
- Flujos de deudores, movimientos, saldos, búsqueda y filtros: implementados; la persistencia en la nube y la migración local requieren probarse en el navegador una vez habilitadas la Data API y la tabla en Neon.
- Inicio y cierre de sesión con Google: implementados, pero pendientes de probar en el navegador con un proyecto real de Neon y credenciales configuradas.

---

Proyecto privado de gestión personal. Los deudores y movimientos se guardan en Neon Postgres y se protegen con RLS; las cuentas y sesiones se gestionan con Neon Auth y Google OAuth 2.0.
