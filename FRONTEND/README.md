# Frontend Dashboard

> Dashboard empresarial para monitoreo y gestión de procesos en tiempo real.
> Construido con React 18, TypeScript strict, Vite, TailwindCSS y Framer Motion.

## Stack

| Tecnología | Versión | Uso |
|---|---|---|
| React | 18+ | UI Library |
| TypeScript | 5+ | Tipado estático strict |
| Vite | 5+ | Build tool |
| TailwindCSS | 3+ | Estilos utility-first |
| Framer Motion | 11+ | Animaciones y transiciones |
| React Router | 6+ | Navegación SPA |

---

## Estructura del Proyecto

```
src/
├── components/
│   ├── ui/               ← Componentes genéricos reutilizables
│   │   ├── StatusBadge.tsx     ← Badge de estado con colores
│   │   ├── ProgressBar.tsx     ← Barra de progreso animada
│   │   ├── Skeleton.tsx        ← Loaders skeleton
│   │   ├── Pagination.tsx      ← Paginación
│   │   ├── ErrorState.tsx      ← Estados de error/vacío
│   │   └── JsonViewer.tsx      ← Visualizador JSON collapsible
│   └── bundle/           ← Componentes específicos del dominio
│       ├── BundleTable.tsx         ← Tabla de bundles
│       ├── BundleDetailTable.tsx   ← Tabla de detalles
│       ├── BundleProgressCard.tsx  ← Card con progreso live
│       └── BundleStatsBar.tsx      ← Barra de estadísticas
│
├── pages/
│   ├── BundlesPage.tsx         ← Lista de bundles
│   ├── BundleDetailPage.tsx    ← Detalle + filas ETL
│   └── NotFoundPage.tsx        ← 404
│
├── layouts/
│   └── DashboardLayout.tsx     ← Layout con sidebar
│
├── services/
│   └── api.ts                  ← Capa de comunicación con API REST
│
├── hooks/
│   ├── useFetch.ts             ← Hook genérico de fetching
│   ├── usePagination.ts        ← Estado de paginación
│   └── useBundleProgress.ts    ← WebSocket / polling de progreso
│
├── types/
│   └── index.ts                ← Tipos TypeScript del dominio
│
└── utils/
    └── index.ts                ← Formatters, helpers, statusConfig
```

---

## Quick Start

```bash
# 1. Instalar dependencias
npm install
# SI SALE ERROR DE SOCKET.IO
npm install socket.io-client
# 2. Configurar variables de entorno
cp .env.example .env
# Editar VITE_API_URL con la URL del backend

# 3. Iniciar en desarrollo
npm run dev
```



La app estará en `http://localhost:5173`.

---

## Variables de Entorno

```bash
VITE_API_URL=http://localhost:3000/api/v1   # Backend REST API
VITE_WS_URL=http://localhost:3000           # WebSocket (Socket.IO)
```

---

## WebSocket (Tiempo Real)


Para habilitar WebSocket completo:

```bash
npm install socket.io-client
```

---

## Features

- **Tabla de Bundles** con paginación, status badges, barras de progreso, y navegación al detalle
- **Detalle de Bundle** con card de progreso en tiempo real (WebSocket + polling fallback)
- **Tabla de Detalles** con visualizador JSON collapsible para `excel_raw_data`, `normalized_data` y `external_api_response`
- **Skeleton loaders** en todos los estados de carga
- **Manejo de errores** con botón de retry
- **Animaciones** con Framer Motion: stagger en tablas, transiciones de página, barras animadas
- **100% Responsive** — mobile-first con scroll horizontal en tablas
- **Dark theme** profesional con paleta ink/acid/sapphire/ember

---

## Diseño

Tema `acid-green` (`#00f070`) para states positivos/completados, `sapphire` para estados activos/procesando, y `ember-orange` para errores. Tipografía `DM Sans` como display + `JetBrains Mono` para datos técnicos.

---

## Build para Producción

```bash
npm run build
npm run preview
```
