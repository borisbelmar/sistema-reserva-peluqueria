# MVP — Sistema de Reservas "Estilo & Corte"

**Criterio de recorte:** matar los dos dolores reales del brief (doble agendamiento + tiempo en WhatsApp) con el menor sistema posible.

## Dentro del MVP

### Portal cliente (sin cuentas, sin login)

| RF | Alcance en MVP |
|----|----------------|
| RF-01 | Catálogo de servicios con duración y precio. |
| RF-02/03 | Disponibilidad por servicio/estilista en tiempo real. |
| RF-04 | Crear reserva: servicio + estilista + fecha/hora + nombre, email/teléfono. |
| RF-05 (reducido) | Solo confirmación en pantalla con código de reserva. Sin email/SMTP todavía. |
| RF-06 | Consultar reservas por email/teléfono (lookup directo, sin cuenta). |
| RF-07 | Cancelar con código de reserva. |
| RF-09 | Anti-solapamiento **forzado en BD** (constraint/transacción) — dolor #1, no negociable. |

### Panel admin (login simple compartido, sin roles)

| RF | Alcance en MVP |
|----|----------------|
| RF-11 | Agenda del día/semana — reemplaza la coordinación por WhatsApp. |
| RF-12 | Crear/cancelar reservas manualmente (las telefónicas seguirán existiendo). |
| RF-13/15 | CRUD básico de servicios y estilistas — sin esto, un cambio de precio exige deploy. |
| RF-14 (reducido) | Horario semanal por estilista + bloqueos puntuales (vacaciones = bloqueo de rango). |

## Fuera del MVP (con reemplazo)

| Fuera | Por qué | Reemplazo en MVP |
|---|---|---|
| RF-08 Reprogramar | Duplica la lógica de reserva | Cancelar + crear nueva |
| RF-10 Recordatorios 24h | Requiere scheduler + decisión de canal abierta (§6 del brief) | Fase 2, una vez definido email vs WhatsApp |
| RF-05 email | SMTP/plantillas/latencia RNF-10 | Confirmación en pantalla |
| RF-16 Historial/fidelización | Los datos ya se acumulan en BD | Consulta SQL cuando se necesite |
| RF-17 Reportes | No bloquea operación | Queries ad-hoc, Fase 3 |
| Auth de clientes (cuentas) | Semanas de trabajo, fricción | Email/teléfono + código |
| Roles admin, multi-sucursal, pago, grupales | Preguntas abiertas §6 del brief | Una sucursal, sin pago |

## Fases

1. **MVP** (este documento) → reservas online reales + agenda del staff. Valor inmediato.
2. **Fase 2:** confirmaciones y recordatorios por el canal que el cliente defina, reprogramar real.
3. **Fase 3:** reportes, historial/fidelización, pago en línea si aplica.

## Riesgo del recorte

RF-08 (reprogramar) es el que más pedirá el cliente. Si sale en validación, entra **primero en Fase 2**, no al MVP — la combinación cancelar+reservar cubre el caso mientras.
