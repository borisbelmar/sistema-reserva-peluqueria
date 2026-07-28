# AGENTS.md — Sistema de Reservas "Estilo & Corte"

Contexto operativo para agentes. Detalle completo en `docs/`: [BRIEF](docs/BRIEF.md) → [MVP](docs/MVP.md) → [ARCHITECTURE](docs/ARCHITECTURE.md) → [DOMAIN](docs/DOMAIN.md). Si un documento y este archivo difieren, manda el documento de `docs/`.

## Proyecto

App web de reservas online para una peluquería chilena. Dolores a resolver: doble agendamiento y coordinación manual por WhatsApp. Monolito, una sucursal, sin pago en línea.

## Alcance: solo MVP

**Dentro:** catálogo de servicios, disponibilidad en tiempo real, crear reserva, confirmación en pantalla con código, lookup/cancelación por email+código, anti-solapamiento en BD, agenda admin, CRUD servicios/estilistas, horarios + bloqueos.

**Fuera (no construir):** reprogramar (se usa cancelar+crear), recordatorios, emails, cuentas de cliente, roles admin, reportes, historial/fidelización, pago, multi-sucursal. Si una tarea parece requerir algo de esta lista, preguntar antes.

## Stack fijado

- Next.js 16 (App Router) + TypeScript estricto + React Server Components
- Bootstrap 5.3 (CSS global, sin react-bootstrap)
- Prisma 7 + PostgreSQL 17 — `prisma.config.ts` (URL **no** va en schema), generator `prisma-client` con `output = "../generated"`, `PrismaClient` requiere `@prisma/adapter-pg`
- Zod 4 en cada Server Action (boundary de confianza)
- Sesiones: JWT HS256 en cookie httpOnly vía `jose` (solo admin; clientes sin cuenta)
- Contraseñas: `argon2` (node-argon2, defaults argon2id — no reducir parámetros)
- Node 24, pnpm 10 vía Corepack, Docker + docker-compose (`db` + `app`, Next `output: 'standalone'`)

**Descartado explícitamente:** Hono + Handlebars (reemplazado por Next.js), NextAuth/Auth.js (JWT propio con `jose`).

## Arquitectura (MVC sobre App Router)

- **Modelo** = `prisma/schema.prisma` + `src/lib/` (`db.ts` singleton, `session.ts`, `password.ts`, `env.ts`, `availability.ts`, `schemas/`)
- **Vista** = páginas RSC en `src/app/` + `src/components/`
- **Controlador** = Server Actions colocadas (`actions.ts` por feature) — único punto de entrada de escrituras
- Guardia de rutas: `src/proxy.ts` (Next 16 renombró middleware → proxy); chequeo optimista del JWT, cada Server Action admin re-verifica
- Sin capa de servicios/repositorios hasta que una consulta se repita 3+ veces

## Reglas de dominio

- **RF-09 es invariante de BD**: exclusion constraint Postgres con `btree_gist` sobre `bookings(stylist_id, tstzrange(start_at, end_at)) WHERE status='ACTIVE'`. Migración SQL manual (`--create-only`); la app traduce error `23P01` → "horario no disponible". Nunca confiar solo en validación de aplicación.
- Precios: `price_clp Int` — **CLP no tiene centavos** (ISO 4217). Formato: `Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })`.
- Fechas: `timestamptz` siempre. `end_at` de Booking se persiste (= start + duración), no se recalcula.
- Sin entidad Customer: contacto desnormalizado en `bookings`. Booking se identifica públicamente con `code` (8 chars) + `customer_email`.
- Borrado lógico: servicios y estilistas usan `active=false`; FK de bookings con `onDelete: Restrict`.
- `Booking.status`: solo `ACTIVE | CANCELLED`. Tramos de admin: `Schedule` (semanal) + `TimeBlock` (rangos puntuales, cubre vacaciones).
- Vacaciones/días libres = TimeBlock de rango; no crear mecanismo aparte.

## Convenciones

- Idioma: dominio y UI en español; código en inglés.
- Errores de dominio como retorno (`{ error }`); excepciones solo para fallos inesperados.
- Server Actions: `safeParse` del FormData → retorno temprano con `error.flatten().fieldErrors` → Prisma.
- Env validado con Zod en `src/lib/env.ts` al arranque: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV`.
- Índices obligatorios: `bookings(stylist_id, start_at)`, `bookings(customer_email)`, `bookings(code)` único.
- Migraciones siempre versionadas; única SQL manual permitida: constraint `no_overlap`.
- Simplificaciones deliberadas se marcan con comentario `// ponytail:` indicando techo y ruta de upgrade.

## Verificación

Antes de entregar: `pnpm build` y smoke test del flujo tocado (levantar con docker-compose, ejercitar la ruta). Cambios en reservas → verificar que el constraint rechaza solapamiento real.
