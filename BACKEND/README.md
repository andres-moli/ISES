# Backend


## Stack Tecnológico

| Tecnología | Uso |
|---|---|
| Node.js + TypeScript (strict) | Runtime + tipado fuerte |
| PostgreSQL + pg | Base de datos relacional |
| Redis | Cache + Rate Limiting |
| RabbitMQ | Procesamiento asíncrono de filas |
| Socket.IO | Progreso ETL en tiempo real |
| Swagger / OpenAPI | Documentación automática |
| Docker + Compose | Orquestación de contenedores |

---

## Arquitectura

```
src/
├── domain/              ← Entidades, Value Objects, Interfaces de Repositorios, Servicios de Dominio
│   ├── entities/
│   ├── repositories/
│   └── services/
├── application/         ← Casos de Uso, DTOs, Interfaces de aplicación
│   ├── use-cases/
│   ├── dtos/
│   └── interfaces/
├── infrastructure/      ← Implementaciones concretas (DB, Redis, RabbitMQ, API externa)
│   ├── database/
│   ├── repositories/
│   ├── messaging/
│   ├── cache/
│   ├── websocket/
│   └── external-api/
├── presentation/        ← Controllers, Routes, Middlewares
│   ├── controllers/
│   ├── routes/
│   ├── middlewares/
│   └── services/
└── shared/              ← Base CRUD, Config, Errores, Utils
    ├── base/
    ├── config/
    ├── errors/
    └── utils/
```

### Capas y Dependencias

```
Presentation → Application → Domain ← Infrastructure
```

La capa de Dominio NO depende de ninguna otra. La Infraestructura implementa las interfaces del Dominio (Dependency Inversion Principle).

---

## Patrones Implementados

### Repository Pattern
`IBundleRepository` / `IBundleDetailRepository` en el dominio. `BundleRepository` / `BundleDetailRepository` en infraestructura. El dominio solo conoce la interfaz, nunca la implementación.

### Abstract Base Repository
`AbstractPostgresRepository<T>` provee `findById`, `findAll`, `save`, `delete`, `exists` de forma genérica. Los repositorios concretos solo mapean entidades ↔ filas de base de datos.

### Strategy Pattern (Transformación ETL)
`ITransformStrategy` con implementaciones `DefaultTransformStrategy` y `EnergyTariffTransformStrategy`. `TransformStrategyFactory` selecciona la estrategia adecuada en runtime.

### Template Method Pattern (ETL)
`TriggerEtlUseCase` define los pasos del proceso ETL:
1. Leer Excel → 2. Crear BundleDetails → 3. Encolar en RabbitMQ

### Factory Pattern
`TransformStrategyFactory.create(type)` crea la estrategia correcta sin exponer las clases concretas.

### Circuit Breaker
`CircuitBreaker` con estados `CLOSED → OPEN → HALF_OPEN`. Protege la API externa de fallas en cascada. Configurable: threshold de errores + timeout de recuperación.

### Dependency Injection
`src/shared/config/container.ts` instancia y conecta todos los componentes manualmente (DI Manual). Sin frameworks de IoC para mantener simplicidad y transparencia.

### Event Publisher/Subscriber
`IMessagePublisher` + `RabbitMQPublisher` para publicar mensajes. Worker consume y procesa. `IWebSocketEmitter` + `WebSocketEmitter` para emitir eventos al cliente.

### Base CRUD
`BaseEntity`, `BaseService<T>`, `BaseController<T>`, `BaseRouter<T>` — extender cualquiera de estas clases da CRUD funcional automáticamente.

---

## Flujo ETL Completo

```
POST /bundles              → Crear bundle
POST /bundles/:id/upload   → Subir Excel
POST /bundles/:id/process  → Disparar ETL

ETL Flow:
1. Lee Excel con XLSX (preserva TODAS las columnas en excel_raw_data)
2. Crea bundle_details para cada fila (status: PENDING)
3. Publica cada fila en RabbitMQ

Worker (por cada mensaje):
1. Consume mensaje de RabbitMQ
2. Aplica Strategy de transformación → normalized_data
3. Llama API externa (con Circuit Breaker) → external_api_response
4. Actualiza bundle_detail (PROCESSED | FAILED)
5. Actualiza progreso del bundle
6. Emite WebSocket evento 'progress'
7. Si todos procesados → emite 'completed'
```

---

## WebSocket Events

Conectar al namespace default con Socket.IO:

```javascript
const socket = io('http://localhost:3000');

// Suscribirse a un bundle
socket.emit('subscribe:bundle', 'bundle-uuid-aqui');

// Recibir progreso
socket.on('progress', (data) => {
  console.log(data);
  // { bundleId, status, totalRecords, processedRecords, progressPercentage }
});

// Recibir finalización
socket.on('completed', (data) => {
  console.log('Bundle finalizado:', data);
});
```

---

## Quick Start

### Prerequisitos
- Docker + Docker Compose
- Node.js 20+ (desarrollo local)

### Con Docker (recomendado)

```bash
# 1. Clonar y configurar
cp .env.example .env

# 2. Levantar todos los servicios
docker compose up -d

# 3. Verificar
curl http://localhost:3000/health
```

### Desarrollo Local

```bash
# Instalar dependencias
npm install

# Levantar infra
docker compose up -d postgres

# Correr servidor
npm run dev

# Correr worker (otra terminal)
npm run worker
```

### URLs

| Servicio | URL |
|---|---|
| API | http://localhost:3000/api/v1 |
| Swagger UI | http://localhost:3000/api-docs |
| RabbitMQ UI | http://localhost:15672 (guest/guest) |

---

## API Reference

### Crear Bundle
```bash
POST /api/v1/bundles
Content-Type: application/json

{
  "title": "Tarifas Energía Q1 2026",
  "description": "Datos de tarifas para mercado regulado"
}
```

### Subir Excel
```bash
POST /api/v1/bundles/:id/upload
Content-Type: multipart/form-data

file: <archivo.xlsx>
```

### Disparar ETL
```bash
POST /api/v1/bundles/:id/process
```

### Ver Progreso
```bash
GET /api/v1/bundles/:id/progress
```

### Ver Detalles de Filas
```bash
GET /api/v1/bundles/:id/details?page=1&limit=50
```

---

## Variables de Entorno

Ver `.env.example` para la lista completa. Variables críticas:

| Variable | Descripción |
|---|---|
| `EXTERNAL_API_URL` | URL de la API externa a llamar por fila |
| `CIRCUIT_BREAKER_THRESHOLD` | Número de fallos antes de abrir el circuito |
| `RABBITMQ_PREFETCH` | Mensajes concurrentes por worker |
| `RATE_LIMIT_MAX` | Máximo de requests por ventana de tiempo |

---

## Escalar Workers

```bash
# Escalar a 5 instancias del worker
docker compose up -d --scale worker=5
```

Los workers comparten la misma cola de RabbitMQ con `prefetch` configurado para balance de carga automático.

---

## Estructura de Datos

### bundle
| Campo | Tipo | Descripción |
|---|---|---|
| id | UUID | Identificador único |
| title | VARCHAR(255) | Título del bundle |
| description | TEXT | Descripción |
| status | ENUM | PENDING \| PROCESSING \| COMPLETED \| FAILED |
| total_records | INT | Total de filas del Excel |
| processed_records | INT | Filas procesadas |
| progress_percentage | NUMERIC | Porcentaje (0-100) |
| file_path | TEXT | Ruta del archivo subido |

### bundle_details
| Campo | Tipo | Descripción |
|---|---|---|
| id | UUID | Identificador único |
| bundle_id | UUID FK | Referencia al bundle |
| row_number | INT | Número de fila del Excel |
| excel_raw_data | JSONB | **Todas las columnas originales** |
| normalized_data | JSONB | Datos transformados |
| external_api_response | JSONB | Respuesta de la API externa |
| status | ENUM | PENDING \| PROCESSED \| FAILED |
| error_message | TEXT | Mensaje de error si falló |

### EXCEL DE PRUEBA
TEST-EXCEL.xlsx