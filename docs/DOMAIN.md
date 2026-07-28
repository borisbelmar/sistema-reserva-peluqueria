# Dominio — Sistema de Reservas "Estilo & Corte"

Modelo de entidades del [MVP](./MVP.md). Convenciones de la [arquitectura](./ARCHITECTURE.md): PostgreSQL 17, Prisma 7, dinero en pesos chilenos enteros (`Int` — CLP no tiene centavos), fechas `timestamptz`.

## 1. Diagrama

```mermaid
erDiagram
    Service ||--o{ StylistService : "lo realiza"
    Stylist ||--o{ StylistService : "realiza"
    Stylist ||--o{ Schedule : "horario semanal"
    Stylist ||--o{ TimeBlock : "bloqueos/vacaciones"
    Stylist ||--o{ Booking : "atiende"
    Service ||--o{ Booking : "se reserva"
    AdminUser ||--o{ Booking : "registra (opcional)"

    Service {
        uuid id PK
        string name
        string description
        int duration_min
        int price_clp
        boolean active
    }
    Stylist {
        uuid id PK
        string name
        string email
        boolean active
    }
    StylistService {
        uuid stylist_id PK,FK
        uuid service_id PK,FK
    }
    Schedule {
        uuid id PK
        uuid stylist_id FK
        smallint weekday "0=domingo..6=sábado"
        time start_time
        time end_time
    }
    TimeBlock {
        uuid id PK
        uuid stylist_id FK
        timestamptz start_at
        timestamptz end_at
        string reason
    }
    Booking {
        uuid id PK
        string code UK "código público"
        uuid service_id FK
        uuid stylist_id FK
        string customer_name
        string customer_email
        string customer_phone
        timestamptz start_at
        timestamptz end_at
        enum status "ACTIVE | CANCELLED"
        enum created_by "CLIENT | ADMIN"
        uuid admin_user_id FK "null si CLIENT"
        timestamptz created_at
        timestamptz cancelled_at
    }
    AdminUser {
        uuid id PK
        string email UK
        string password_hash "argon2id"
        string name
    }
```

## 2. Entidades

### Service — servicio ofertado (RF-01, RF-13)
Catálogo: nombre, descripción, duración en minutos, precio en pesos chilenos (entero, sin decimales). `active=false` lo oculta del portal sin borrar historial.

### Stylist — estilista (RF-15)
Perfil del personal que atiende. `active=false` lo retira de nuevas reservas manteniendo las pasadas.

### StylistService — qué estilista realiza qué servicio (RF-02)
Tabla puente M:N. La disponibilidad del portal solo ofrece estilistas asociados al servicio elegido.

### Schedule — horario semanal (RF-14)
Franjas recurrentes por día de semana (`weekday` 0–6, `start_time`–`end_time`). Un estilista puede tener varias filas por día (ej. mañana y tarde). Es la base del cálculo de disponibilidad.

### TimeBlock — bloqueos puntuales (RF-14)
Rango `start_at`–`end_at` que anula disponibilidad: vacaciones, días libres, horas bloqueadas. Un solo mecanismo cubre los tres casos del MVP.

### Booking — reserva (RF-04 a RF-09, RF-11, RF-12)
Entidad central:
- `code`: identificador público corto y único (ej. 8 chars alfanuméricos). Con `customer_email` permite lookup y cancelación sin cuenta (RF-06, RF-07).
- `start_at`/`end_at`: `end_at = start_at + service.duration_min` — se persiste para que el constraint anti-solapamiento y la agenda no recalculen.
- `status`: `ACTIVE | CANCELLED`. `// ponytail: COMPLETED/NO_SHOW se deriva de start_at pasado; añadir enum cuando el staff lo pida.`
- `created_by` + `admin_user_id` + `created_at`/`cancelled_at`: base de trazabilidad (RNF-08) sin tabla de auditoría propia en el MVP.

### AdminUser — usuario del panel (RF-11 en adelante)
Login con email + contraseña hasheada con argon2id. Sin roles en el MVP: todo `AdminUser` tiene acceso total al panel.

**Sin entidad Customer.** Los datos de contacto viven desnormalizados en `Booking` — el MVP no tiene cuentas de cliente. `// ponytail: crear Customer al entrar RF-16 (historial/fidelización) y migrar por customer_email.`

## 3. Relaciones

| Relación | Cardinalidad | Regla |
|---|---|---|
| Service ↔ Stylist | M:N vía StylistService | borrar un lado borra la asociación (cascade), nunca las entidades |
| Stylist → Schedule | 1:N | varias franjas por día permitidas |
| Stylist → TimeBlock | 1:N | rangos con `start_at < end_at` |
| Booking → Service / Stylist | N:1 | **restrict**: no se borra servicio/estilista con reservas (usar `active=false`) |
| Booking → AdminUser | N:1 opcional | null cuando la creó el cliente |

## 4. Reglas de integridad

1. **Anti-solapamiento (RF-09):** exclusion constraint Postgres — ver ARCHITECTURE.md §4.1. Dos `Booking` `ACTIVE` del mismo `stylist_id` nunca comparten rango horario.
2. **Índices:** `bookings(stylist_id, start_at)` para agenda y disponibilidad (RNF-01); `bookings(customer_email)` para el lookup RF-06; `bookings(code)` único.
3. **Checks:** `duration_min > 0`, `price_clp >= 0`, `end_at > start_at`, `weekday BETWEEN 0 AND 6`.
4. **Borrado lógico:** servicios y estilistas se desactivan, no se eliminan — el historial de reservas queda íntegro.

## 5. Esquema Prisma de referencia

```prisma
// prisma/schema.prisma — Prisma 7: la URL va en prisma.config.ts
generator client {
  provider = "prisma-client"
  output   = "../generated"
}

datasource db {
  provider = "postgresql"
}

enum BookingStatus {
  ACTIVE
  CANCELLED
}

enum CreatedBy {
  CLIENT
  ADMIN
}

model Service {
  id          String          @id @default(uuid()) @db.Uuid
  name        String
  description String?
  durationMin Int             @map("duration_min")
  priceClp    Int             @map("price_clp")
  active      Boolean         @default(true)
  stylists    StylistService[]
  bookings    Booking[]

  @@map("services")
}

model Stylist {
  id        String          @id @default(uuid()) @db.Uuid
  name      String
  email     String?
  active    Boolean         @default(true)
  services  StylistService[]
  schedules Schedule[]
  blocks    TimeBlock[]
  bookings  Booking[]

  @@map("stylists")
}

model StylistService {
  stylistId String  @map("stylist_id") @db.Uuid
  serviceId String  @map("service_id") @db.Uuid
  stylist   Stylist @relation(fields: [stylistId], references: [id], onDelete: Cascade)
  service   Service @relation(fields: [serviceId], references: [id], onDelete: Cascade)

  @@id([stylistId, serviceId])
  @@map("stylist_services")
}

model Schedule {
  id        String  @id @default(uuid()) @db.Uuid
  stylistId String  @map("stylist_id") @db.Uuid
  weekday   Int     @db.SmallInt
  startTime DateTime @map("start_time") @db.Time
  endTime   DateTime @map("end_time") @db.Time
  stylist   Stylist @relation(fields: [stylistId], references: [id], onDelete: Cascade)

  @@map("schedules")
}

model TimeBlock {
  id        String   @id @default(uuid()) @db.Uuid
  stylistId String   @map("stylist_id") @db.Uuid
  startAt   DateTime @map("start_at") @db.Timestamptz
  endAt     DateTime @map("end_at") @db.Timestamptz
  reason    String?
  stylist   Stylist  @relation(fields: [stylistId], references: [id], onDelete: Cascade)

  @@map("time_blocks")
}

model Booking {
  id            String        @id @default(uuid()) @db.Uuid
  code          String        @unique
  serviceId     String        @map("service_id") @db.Uuid
  stylistId     String        @map("stylist_id") @db.Uuid
  customerName  String        @map("customer_name")
  customerEmail String        @map("customer_email")
  customerPhone String        @map("customer_phone")
  startAt       DateTime      @map("start_at") @db.Timestamptz
  endAt         DateTime      @map("end_at") @db.Timestamptz
  status        BookingStatus @default(ACTIVE)
  createdBy     CreatedBy     @map("created_by")
  adminUserId   String?       @map("admin_user_id") @db.Uuid
  createdAt     DateTime      @default(now()) @map("created_at") @db.Timestamptz
  cancelledAt   DateTime?     @map("cancelled_at") @db.Timestamptz
  service       Service       @relation(fields: [serviceId], references: [id], onDelete: Restrict)
  stylist       Stylist       @relation(fields: [stylistId], references: [id], onDelete: Restrict)
  adminUser     AdminUser?    @relation(fields: [adminUserId], references: [id])

  @@index([stylistId, startAt])
  @@index([customerEmail])
  @@map("bookings")
  // constraint no_overlap: migración SQL manual (ARCHITECTURE.md §4.1)
}

model AdminUser {
  id           String    @id @default(uuid()) @db.Uuid
  email        String    @unique
  passwordHash String    @map("password_hash")
  name         String
  bookings     Booking[]

  @@map("admin_users")
}
```

## 6. Mapeo RF → entidades

| RF | Entidades involucradas |
|---|---|
| RF-01 catálogo | Service (`active`) |
| RF-02/03 disponibilidad | StylistService + Schedule + TimeBlock + Booking |
| RF-04/05 crear y confirmar | Booking (`code` como confirmación en pantalla) |
| RF-06/07 lookup y cancelación | Booking (`customer_email` + `code`, `status`, `cancelled_at`) |
| RF-09 anti-solapamiento | constraint `no_overlap` sobre Booking |
| RF-11/12 agenda y gestión manual | Booking + AdminUser |
| RF-13 servicios | Service + StylistService |
| RF-14 horarios/bloqueos | Schedule + TimeBlock |
| RF-15 estilistas | Stylist |

## 7. Decisiones descartadas

- **Entidad Customer / cuentas de cliente** — fuera del MVP (ver §2).
- **Entidad Branch (sucursal)** — pregunta abierta del brief §6; una sola sucursal implícita. Añadirla después = FK en Stylist y Schedule.
- **Tabla de auditoría separada** — campos de trazabilidad en Booking cubren RNF-08 en el MVP.
- **Pago en línea** — sin entidad Payment hasta resolver §6 del brief.
