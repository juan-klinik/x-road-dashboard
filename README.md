# X-Road Monitor Dashboard

SPA en React + TypeScript que consume la API y el WebSocket del backend
`xroad-monitor/backend/` para mostrar en tiempo real el estado de los Security
Servers X-Road de las clínicas conectadas al EDI Mendoza.

> **Importante:** la plataforma **nunca accede ni transmite datos clínicos de
> pacientes**. Solo métricas técnicas y operacionales (CPU/RAM/disco, estado
> de certificados, healthchecks de endpoints FHIR, etc.).

## Stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS v3** + componentes inspirados en **shadcn/ui** (Radix + CVA)
- **TanStack Query v5** para data fetching y cache
- **Zustand** para auth, theme y estado del WebSocket
- **React Router v6** (`createBrowserRouter`)
- **Recharts** para gráficos
- **React Hook Form** + **Zod** para validación de formularios
- **sonner** para notificaciones
- **Vitest** + **React Testing Library** + **MSW** para tests
- **fetch** nativo (sin axios) para mantener el bundle chico

## Quickstart (desarrollo)

```bash
# 1. Tener corriendo el backend con seed
cd ../backend
docker compose up -d
docker compose exec api alembic upgrade head
docker compose exec api python -m scripts.seed

# 2. Levantar el dashboard
cd ../dashboard
npm install
npm run dev
```

Abrir `http://localhost:5173` y loguearse con las credenciales del seed
(`admin@klinik.dev` / `admin`).

Vite hace de proxy de `/api` y `/health` hacia `http://localhost:8000` por
default; no hace falta tocar nada para desarrollo local.

## Variables de entorno

| Variable | Default | Descripción |
|---|---|---|
| `VITE_API_BASE_URL` | `""` (mismo origen) | Base URL del backend. Útil si querés correr el dashboard apuntando a un backend remoto. |

Copiá `.env.example` a `.env.local` si necesitás overrides:

```bash
cp .env.example .env.local
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Vite dev server con HMR en `http://localhost:5173`. |
| `npm run build` | TypeScript check + bundle de producción en `dist/`. |
| `npm run preview` | Sirve `dist/` con el preview server de Vite. |
| `npm run lint` | ESLint con cero warnings tolerados. |
| `npm run test` | Suite Vitest (RTL + MSW). |
| `npm run test:watch` | Tests en watch. |

## Build de producción + Docker

```bash
docker build -t xroad-monitor-dashboard .
docker run --rm -p 8080:80 --network host xroad-monitor-dashboard
```

El contenedor sirve los estáticos con nginx y proxea `/api/` y `/api/v1/ws/`
hacia el servicio `api:8000` (mismo nombre que el del `docker-compose.yml`
del backend). Si querés correrlos juntos, agregalo a tu compose:

```yaml
services:
  dashboard:
    build: ../dashboard
    depends_on:
      - api
    ports:
      - "8080:80"
    networks:
      - default
```

## Estructura

```
src/
├── api/
│   ├── client.ts        # fetch wrapper con refresh JWT automático
│   ├── endpoints.ts     # funciones tipadas para cada endpoint
│   └── types.ts         # tipos espejo de los Pydantic schemas
├── components/
│   ├── alerts/          # AlertsTable, AlertDetail, AlertRuleForm…
│   ├── auth/            # LoginForm, ProtectedRoute
│   ├── certificates/    # CertOverview
│   ├── clinic/          # MetricsChart, CertPanel, ServiceStatus, XRoadInfo…
│   ├── dashboard/       # ClinicCard, ClinicGrid, SystemSummary, RecentAlertsTable…
│   ├── layout/          # AppLayout, Sidebar, TopBar, ConnectionIndicator…
│   ├── ui/              # Primitivos shadcn (button, card, table, …)
│   └── ErrorBoundary.tsx
├── hooks/               # useDashboard, useClinicMetrics, useAlerts, useWebSocket…
├── lib/
│   ├── constants.ts     # STATUS_CONFIG, METRIC_LABELS, TIME_RANGES
│   ├── dashboard.ts     # Helpers puros sobre el shape del backend
│   ├── formatters.ts    # Date/number formatters (es-AR)
│   ├── queryKeys.ts     # Llaves de React Query
│   ├── router.tsx       # createBrowserRouter
│   └── utils.ts         # cn() de shadcn
├── pages/
│   ├── DashboardPage.tsx
│   ├── ClinicsPage.tsx
│   ├── ClinicPage.tsx
│   ├── AlertsPage.tsx
│   ├── CertificatesPage.tsx
│   ├── SettingsPage.tsx
│   ├── LoginPage.tsx
│   └── NotFoundPage.tsx
├── store/
│   ├── auth.ts          # Zustand + sessionStorage
│   ├── realtime.ts      # Estado del WebSocket
│   └── theme.ts         # Tema light/dark con localStorage
├── test/                # MSW handlers + fixtures + setup
└── main.tsx             # Bootstrap de la app
```

## Páginas

| Ruta | Quién | Qué muestra |
|---|---|---|
| `/login` | Público | Form de login. |
| `/` | Operador | Panel general con las 6 clínicas, tarjetas resumen del sistema y alertas recientes. |
| `/clinics` | Operador | Listado de las clínicas. |
| `/clinics/:id` | Operador | Drilldown: gráfico histórico, servicios, info X-Road, certificados, alertas de la clínica. |
| `/alerts` | Operador | Tabla de alertas con filtros y acciones (reconocer / resolver). |
| `/certificates` | Operador | Tabla cross-clínica de certificados ordenada por proximidad de vencimiento. |
| `/settings` | **Admin** | Reglas de alerta (read + create) y datos de la cuenta. |

## Tiempo real

`useWebSocket` mantiene una única conexión a
`/api/v1/ws/dashboard?token=<access>` mientras hay sesión activa:

- Reconecta con backoff exponencial (1s → 30s, max 30s).
- Reset del backoff cuando vuelve la red (`window.online`).
- Re-conecta cuando el access token cambia (post-refresh).
- Cuando llega un evento (`alert.created`, `alert.resolved`, …) invalida las
  queries de TanStack Query (`["dashboard"]`, `["alerts"]`,
  `["certificates"]`) que disparan refetch automático.

El indicador del topbar muestra el estado actual de la conexión.

## Decisiones técnicas

- **Status enum del backend** (`green`/`yellow`/`red`/`gray`): no se mapea a
  otra nomenclatura para evitar drift. Las etiquetas visibles se renderizan
  desde `lib/constants.ts` (`STATUS_CONFIG`) en español.
- **`sessionStorage` para los tokens**, no `localStorage`: reduce el blast
  radius de XSS — los tokens mueren al cerrar la pestaña.
- **`fetch` nativo**: bundle más chico que axios, mismas garantías. Refresh
  automático de tokens implementado en `src/api/client.ts` con un mutex
  global para evitar refresh stampedes concurrentes.
- **Sin gestión cliente de transacciones FHIR individuales**: el backend solo
  expone agregados; en lugar de listar transacciones (que no existen como
  entidad), `MetricsChart` calcula p50/p95 client-side desde la serie de
  métricas.
- **Reglas de alerta read + create**: el backend no expone PATCH/DELETE de
  reglas; la UI muestra read-only + form de creación. Si en el futuro se
  exponen los endpoints, se puede ampliar `AlertRulesTable` con acciones por
  fila.

## Troubleshooting

### Login falla con "Email o contraseña incorrectos"
Verificá que corriste el seed del backend (`docker compose exec api python -m scripts.seed`).
Las credenciales por default son `admin@klinik.dev` / `admin`.

### CORS errors en el browser
El backend hardcodea `CORS_ORIGINS` a `localhost:5173,localhost:3000`. Si vas
a desplegar el dashboard en otro origen sin nginx en el medio, actualizá el
`.env` del backend. La solución más limpia en producción es servir el
dashboard y la API desde el mismo origen vía el `nginx.conf` que provee
este repo.

### El WebSocket no conecta detrás de un load balancer / TLS
`wss://` requiere que el LB pase los headers `Upgrade` y `Connection`. El
`nginx.conf` incluido lo hace correctamente; si usás otro proxy revisá su
configuración para WebSockets.

### Recharts lento con rangos de 30 días
Un día tiene ~288 puntos por métrica (cada 5 min); 30 días son ~8640. Si
notás lentitud en las animaciones, podemos downsamplear client-side al
solicitar rangos largos. Por ahora el chart limita la query a 5000 puntos.

## Tests

```bash
npm run test
```

Cubre:

- `tests/api/client.test.ts` — flujo de refresh JWT en 401.
- `tests/components/LoginForm.test.tsx` — validación Zod del formulario.
- `tests/components/ClinicCard.test.tsx` — render según `ClinicStatus` + click navega.
- `tests/lib/dashboard.test.ts` — helpers puros sobre el shape del dashboard.

Los handlers MSW de `src/test/msw.ts` están listos para cuando se quieran
agregar tests de hooks que toquen la API completa.

## No olvidar (recordatorio normativo)

> El dashboard solo muestra métricas técnicas. Si en algún momento se agrega
> un campo que pueda contener datos clínicos de pacientes, **no se debe
> persistir, mostrar ni transmitir** desde esta plataforma. Toda evolución
> futura debe respetar la Ley 25.326 y la Ley de Derechos del Paciente.
