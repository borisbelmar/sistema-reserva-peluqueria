# Arquitectura — Sistema de Reservas "Estilo & Corte"

Base técnica del proyecto. Alcance: el definido en [MVP.md](./MVP.md).

## 1. Visión general

**Monolito SSR con Next.js (App Router).** Un solo proceso Node.js sirve el portal de clientes, el panel de administración y la lógica de negocio. PostgreSQL como única fuente de verdad. Sin servicios externos en el MVP (sin SMTP, sin scheduler).

```mermaid
flowchart LR
    subgraph Navegador
        C[Cliente] & A[Staff]
    end
    subgraph Docker Compose
        subgraph App["app · Next.js 16 · Node 24"]
            V[Vistas<br>React Server Components + Bootstrap]
            CTRL[Controladores<br>Server Actions + zod]
            M[Modelo<br>Prisma 7 + adapter-pg]
            V --> CTRL --> M
        end
        DB[(PostgreSQL 17)]
        M --> DB
    end
    C & A --> V
```

## 2. Stack

| Capa | Tecnología | Versión | Notas |
|---|---|---|---|
| Runtime | Node.js | 24 (LTS) | vía `node:24-alpine` |
| Framework | Next.js + TypeScript | 16 | App Router, `output: 'standalone'` |
| UI | React Server Components + Bootstrap | 5.3 | CSS global; JS de Bootstrap solo donde haga falta |
| ORM | Prisma | 7 | generator `prisma-client` + `@prisma/adapter-pg` |
| BD | PostgreSQL | 17 | constraint anti-solapamiento a nivel BD |
| Validación | Zod | 4 | en cada Server Action (boundary de confianza) |
| Sesiones | JWT (HS256) en cookie httpOnly | `jose` | solo admin; clientes sin cuenta (email + código) |
| Contraseñas | argon2 | node-argon2 | argon2id, defaults de seguridad |
| Paquetes | pnpm vía Corepack | 10 | `packageManager` fijado en package.json |
| Infra | Docker + docker-compose | — | servicios `app` + `db` |

**Descartado:** stack anterior propuesto (Hono + Handlebars) — reemplazado por Next.js. Auth con NextAuth/Auth.js — reemplazado por JWT propio con `jose` (requisito explícito).

## 3. Estructura de carpetas (MVC)

MVC mapeado a las convenciones del App Router: **Modelo** = Prisma + esquemas Zod, **Vista** = páginas y componentes React, **Controlador** = Server Actions colocadas por feature.

```
├── prisma/
│   ├── schema.prisma          # Modelo: entidades y relaciones
│   └── migrations/            # migraciones versionadas
├── generated/                 # cliente Prisma generado (gitignored)
├── public/                    # estáticos
├── src/
│   ├── app/                   # Vista + Controlador (App Router)
│   │   ├── page.tsx           # landing / catálogo (RF-01)
│   │   ├── reservar/          # flujo de reserva (RF-02..05)
│   │   │   ├── page.tsx
│   │   │   └── actions.ts     # crearReserva (Controlador)
│   │   ├── mis-reservas/      # lookup y cancelación (RF-06, RF-07)
│   │   │   ├── page.tsx
│   │   │   └── actions.ts
│   │   ├── admin/             # panel (protegido por proxy.ts)
│   │   │   ├── login/
│   │   │   │   ├── page.tsx
│   │   │   │   └── actions.ts # login/logout
│   │   │   ├── agenda/        # RF-11, RF-12
│   │   │   ├── servicios/     # RF-13
│   │   │   └── estilistas/    # RF-14, RF-15
│   │   ├── layout.tsx         # shell + Bootstrap
│   │   └── globals.css
│   ├── components/            # piezas de vista compartidas
│   ├── lib/                   # Modelo y servicios transversales
│   │   ├── db.ts              # singleton PrismaClient (adapter-pg)
│   │   ├── session.ts         # firmar/verificar JWT + cookie
│   │   ├── password.ts        # argon2 hash/verify
│   │   ├── env.ts             # validación de env con Zod
│   │   ├── availability.ts    # cálculo de slots (RF-03, RF-09)
│   │   └── schemas/           # esquemas Zod por dominio
│   └── proxy.ts               # guardia de /admin (Next 16: ex-middleware.ts)
├── prisma.config.ts
├── next.config.ts
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── package.json
```

Reglas:

- Las **Server Actions** (`actions.ts`) son el único punto de entrada de escrituras. Patrón oficial: `safeParse` del FormData con Zod → retorno temprano con `error.flatten().fieldErrors` → Prisma.
- Las **páginas** (Server Components) leen directo con Prisma; no hay capa de servicios/repositorios en el MVP. `// ponytail: añadir capa de servicios si una consulta se repite en 3+ páginas`.
- **`proxy.ts`** (nombre nuevo de middleware en Next 16) solo hace chequeo optimista del JWT y redirige; cada Server Action admin re-verifica la sesión (defensa en profundidad).

## 4. Decisiones clave

### 4.1 Anti-solapamiento en BD (RF-09)

El invariante central del negocio se fuerza en PostgreSQL, no en aplicación: exclusion constraint con rangos por estilista.

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD CONSTRAINT no_overlap EXCLUDE USING gist (
  stylist_id WITH =,
  tstzrange(start_at, end_at) WITH &&
) WHERE (status = 'active');
```

Prisma no expresa esto en el schema → migración generada con `prisma migrate dev --create-only` y editada a mano. La Server Action traduce el error de constraint (`23P01`) a "horario no disponible".

### 4.2 Prisma 7 con adapter

```ts
// src/lib/db.ts — patrón oficial Prisma 7
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../generated/client'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
export const db = new PrismaClient({ adapter })
```

- `prisma.config.ts` declara `schema`, `migrations.path` y `datasource.url` (Prisma 7 ya no lee `DATABASE_URL` del schema).
- Generator: `provider = "prisma-client"`, `output = "../generated"`.
- Singleton con cache en `globalThis` para no agotar conexiones en dev (hot reload).

### 4.3 Sesiones JWT (solo admin)

- Login: Server Action valida credenciales, `argon2.verify(hash, password)` (timing-safe), firma JWT HS256 `{ sub, role }` con `jose`, cookie `httpOnly; secure; sameSite=lax; path=/`, expiración 12 h.
- `proxy.ts` protege `/admin/*` verificando firma y expiración (sin tocar BD); redirige a `/admin/login`.
- Clientes **sin sesión**: acceso a sus reservas por email + código de reserva (RF-06/07).

### 4.4 Contraseñas argon2

Defaults de node-argon2 (no reducir sin revisión de seguridad): argon2id, memoria 64 MiB, timeCost 3, parallelism 4. `verify` retorna `false` ante mismatch o hash inválido — no filtrar cuál falló.

### 4.5 Disponibilidad (RF-03, RNF-01)

Slots calculados: horario semanal del estilista − bloqueos − reservas activas del día. Una consulta por estilista/día con índice en `bookings(stylist_id, start_at)` → holgado bajo los 2 s de RNF-01. Sin caché en el MVP.

### 4.6 Bootstrap

`import 'bootstrap/dist/css/bootstrap.min.css'` en `globals.css`. Sin react-bootstrap: markup con clases utilitarias. El bundle JS de Bootstrap se importa solo si una vista usa componentes interactivos (modal/dropdown).

## 5. Docker

**docker-compose.yml** — dos servicios:

| Servicio | Imagen | Notas |
|---|---|---|
| `db` | `postgres:17-alpine` | volumen `pgdata`, healthcheck `pg_isready` |
| `app` | build local | depende de `db` sano; corre `prisma migrate deploy` antes de iniciar |

**Dockerfile multi-etapa** sobre `node:24-alpine` con Corepack:

1. `deps`: `corepack enable && pnpm install --frozen-lockfile`
2. `build`: `prisma generate` + `pnpm build` (Next `output: 'standalone'`)
3. `runner`: copia standalone + estáticos, `node server.js`

## 6. Variables de entorno

Validadas con Zod en `src/lib/env.ts` al arrancar (fallar rápido, no en runtime):

| Variable | Uso |
|---|---|
| `DATABASE_URL` | conexión PostgreSQL (adapter-pg y migraciones) |
| `JWT_SECRET` | firma HS256 de sesiones admin |
| `NODE_ENV` | comportamiento dev/prod |

## 7. Convenciones

- TypeScript estricto; alias `@/*` → `src/*`.
- Errores de dominio como retorno (`{ error }`), excepciones solo para fallos inesperados.
- Precios en CLP como `Int` de pesos enteros (CLP no tiene centavos); formatear con `Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })`.
- Toda escritura auditable: `bookings` registra `created_by` y timestamps (base para RNF-08).
- Migraciones siempre versionadas; la única SQL manual permitida es la del constraint 4.1.

## 8. Fuentes

- Next.js App Router + autenticación (Server Actions + Zod + cookie de sesión + guardia de rutas): docs oficiales Next.js 16.
- Prisma 7 (`prisma.config.ts`, generator `prisma-client`, `@prisma/adapter-pg`): repo oficial prisma/prisma.
- node-argon2 (argon2id por defecto, verify timing-safe): ranisalt/node-argon2.
