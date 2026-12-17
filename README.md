# Spot Me

PWA mobile-first para gestionar préstamos personales: deudores, préstamos, devoluciones y saldos. Funciona **100 % offline** y guarda los datos en el propio dispositivo.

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
- **Persistencia local** con `localStorage`, sincronización entre pestañas y validación de datos guardados.
- **PWA instalable** con manifest, iconos, service worker, precache y aviso de instalación.
- **Diseño de libreta limpia**: mobile-first, CSS puro, sin librerías de UI.
- **Interfaz de escritorio**: a partir de `960px` la vista se centra en una sola columna más ancha, con cabecera con acción rápida, búsqueda y filtros en una fila, lista unificada y tipografía más grande. La vista móvil permanece igual.
- **Tipografía local**: Bebas Neue para títulos y Nunito para texto e interfaz; se incluyen en el bundle y funcionan offline.
- **Accesibilidad**: modales con foco atrapado, cierre con `Escape`, etiquetas, `aria-live` en errores y foco visible.

## Stack

- React 19 + Vite 8 (JavaScript)
- CSS puro con variables de diseño
- `vite-plugin-pwa` (Workbox)
- `localStorage` encapsulado en el hook `useDebtors`
- `@fontsource/bebas-neue` y `@fontsource/nunito` para tipografía local
- React Router DOM para la navegación con rutas limpias en inglés (`/` y `/debtor/:id`) y redirecciones desde `/deudor/:id` y enlaces hash antiguos
- `react-day-picker` v10 + `date-fns` para el selector de fecha personalizado
- Componentes propios con CSS puro; sin librerías de UI genéricas

## Requisitos

- Node.js **22.12+**
- npm 10+

## Puesta en marcha

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173`).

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

Para probar el modo offline, activa **Network → Offline** en DevTools y recarga. La app debe seguir funcionando y permitir crear movimientos.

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
│  ├─ assets/                    # Imágenes y recursos importados por React
│  ├─ components/
│  │  ├─ AppAlert/
│  │  │  ├─ AppAlert.jsx
│  │  │  └─ AppAlert.css
│  │  ├─ Avatar/
│  │  ├─ Badge/
│  │  ├─ Button/
│  │  ├─ ConfirmDialog/
│  │  ├─ DatePicker/              # Calendario con react-day-picker
│  │  ├─ DebtorForm/
│  │  ├─ DebtorRow/
│  │  ├─ EmptyState/
│  │  ├─ Form/                   # Form, FormField, FormActions y FormError
│  │  ├─ IconButton/
│  │  ├─ Icons/                  # Iconos SVG inline
│  │  ├─ InstallPrompt/
│  │  ├─ Modal/                  # Modal accesible (bottom sheet en móvil)
│  │  ├─ TopBar/
│  │  ├─ TransactionForm/
│  │  └─ TransactionItem/
│  ├─ hooks/
│  │  └─ useDebtors.js           # Estado + persistencia + cálculos
│  ├─ pages/
│  │  ├─ DebtorDetail/           # Detalle del deudor + historial
│  │  │  ├─ DebtorDetail.jsx
│  │  │  └─ DebtorDetail.css
│  │  ├─ Home/                   # Dashboard, resumen, búsqueda y filtros
│  │  │  ├─ Home.jsx
│  │  │  └─ Home.css
│  │  └─ NotFound/
│  │     ├─ NotFound.jsx
│  │     └─ NotFound.css
│  ├─ styles/
│  │  ├─ global.css              # Reset, tokens, tipografía y layout base
│  │  └─ index.css
│  ├─ utils/
│  │  ├─ date.js                 # Fechas locales YYYY-MM-DD sin desfases
│  │  ├─ format.js               # Moneda, iniciales, búsqueda, saldos
│  │  └─ id.js                   # UUID con fallback
│  ├─ App.jsx                    # Rutas con React Router y composición de vistas
│  ├─ config.js                  # Nombre, moneda, locale y clave de storage
│  └─ main.jsx                   # Entrada, fuentes y registro del service worker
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
- El saldo es **suma de préstamos − suma de devoluciones**. Un saldo negativo se muestra como **A favor** del deudor.

Los datos se guardan en la clave:

```text
spot-me:debtors:v1
```

Para empezar de cero en desarrollo:

```js
localStorage.removeItem('spot-me:debtors:v1')
```

## Persistencia y migración futura

Todo el acceso a datos está concentrado en `src/hooks/useDebtors.js`. Los componentes solo consumen acciones y estado:

```js
const {
  debtors, totalBalance, pendingCount, storageError,
  addDebtor, updateDebtor, removeDebtor,
  addTransaction, updateTransaction, removeTransaction,
} = useDebtors()
```

Para migrar a Firebase Realtime Database, Supabase u otra API REST:

1. Sustituye `readStoredDebtors()` por la carga inicial remota.
2. Reemplaza el efecto que escribe en `localStorage` por las llamadas `POST/PUT/DELETE`.
3. Mantén las mismas firmas de las acciones para no tocar las vistas.
4. Si usas escrituras optimistas, actualiza el estado local primero y sincroniza después.

La app funciona sin conexión, por lo que una migración a la nube debería incluir una cola de sincronización o una estrategia offline-first (Firestore/Realtime con persistencia local).

## Personalización rápida

En `src/config.js`:

```js
export const APP_NAME = 'Spot Me'
export const APP_TAGLINE = 'Cuentas claras, sin enredos.'
export const CURRENCY_SYMBOL = '$'
export const LOCALE = 'es-CO'
```

- Cambia `CURRENCY_SYMBOL` y `LOCALE` si usas otra moneda o formato numérico.
- Para renombrar la app en la PWA, actualiza también `name` y `short_name` en `vite.config.js` y los textos de `index.html`.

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

- Build de producción correcto tras la reorganización (`npm run build`).
- Flujo completo de alta de deudor, préstamos, devoluciones, edición y eliminación.
- Cálculo de saldos y total general.
- Validaciones de formulario (monto y fecha obligatorios; motivo opcional).
- Búsqueda sin acentos y filtros.
- Persistencia tras recargar y sincronización entre pestañas.
- Build de producción, manifest, service worker, precache y **uso completo offline** (incluida la creación de movimientos y recarga sin conexión).
- Sin errores de consola en las pruebas de navegador.

---

Proyecto privado de gestión personal. Los datos no salen del dispositivo.
