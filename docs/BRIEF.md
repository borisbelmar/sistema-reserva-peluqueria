# Brief de Proyecto: Sistema de Reservas Online
## Peluquería "Estilo & Corte"

---

## 1. Contexto y Problema

"Estilo & Corte" es una peluquería/salón de belleza que actualmente gestiona sus reservas de forma manual, a través de WhatsApp y llamadas telefónicas. Este método genera:

- Errores de doble agendamiento (dos clientes en la misma hora con el mismo estilista).
- Pérdida de tiempo del personal en coordinar horarios manualmente.
- Falta de visibilidad clara sobre la disponibilidad real de cada estilista.
- Dificultad para que los clientes cancelen o reprogramen sin llamar directamente al salón.

## 2. Objetivo del Proyecto

Desarrollar una aplicación web que permita a los clientes **reservar, modificar y cancelar horas en línea**, en tiempo real, según el servicio y estilista deseado. Además, dotar al personal del salón de una **interfaz de administración** para gestionar agendas, servicios y reservas del día.

## 3. Alcance General

El sistema contempla dos frentes principales:

- **Portal de clientes:** para explorar servicios, ver disponibilidad y reservar.
- **Panel de administración:** para que el personal gestione la operación diaria.

---

## 4. Requerimientos Funcionales (RF)

### Portal de Clientes
| ID | Requerimiento |
|----|----------------|
| RF-01 | El cliente debe poder ver el catálogo de servicios (corte, color, tratamientos, manicure, etc.) con su duración y precio. |
| RF-02 | El cliente debe poder seleccionar un servicio y ver la disponibilidad de estilistas asociados a ese servicio. |
| RF-03 | El cliente debe poder ver la disponibilidad de horarios en tiempo real (calendario/agenda por estilista). |
| RF-04 | El cliente debe poder crear una reserva seleccionando servicio, estilista, fecha y hora. |
| RF-05 | El sistema debe enviar una confirmación de reserva (email y/o notificación en pantalla). |
| RF-06 | El cliente debe poder consultar sus reservas activas mediante su cuenta o identificación (email/teléfono). |
| RF-07 | El cliente debe poder cancelar una reserva existente. |
| RF-08 | El cliente debe poder modificar/reprogramar una reserva existente (cambiar fecha, hora o estilista). |
| RF-09 | El sistema debe impedir reservas duplicadas o solapadas para un mismo estilista. |
| RF-10 | El sistema debe enviar recordatorios automáticos antes de la hora agendada (ej. 24h antes). |

### Panel de Administración
| ID | Requerimiento |
|----|----------------|
| RF-11 | El personal debe poder ver todas las reservas del día/semana en formato agenda. |
| RF-12 | El personal debe poder crear, editar o cancelar reservas manualmente (ej. reservas telefónicas). |
| RF-13 | El personal debe poder configurar los servicios ofrecidos (nombre, duración, precio, estilista asociado). |
| RF-14 | El personal debe poder gestionar el horario y disponibilidad de cada estilista (bloqueos, vacaciones, días libres). |
| RF-15 | El sistema debe permitir gestionar el listado de estilistas (alta, baja, edición de perfil). |
| RF-16 | El sistema debe llevar un historial de reservas por cliente (para fidelización o seguimiento). |
| RF-17 | El sistema debe generar reportes básicos (reservas por día, servicios más solicitados, cancelaciones). |

---

## 5. Requerimientos No Funcionales (RNF)

| ID | Categoría | Requerimiento |
|----|-----------|----------------|
| RNF-01 | Rendimiento | El sistema debe responder a consultas de disponibilidad en menos de 2 segundos. |
| RNF-02 | Disponibilidad | El sistema debe estar disponible 24/7 con un uptime mínimo del 99%. |
| RNF-03 | Seguridad | Los datos personales de los clientes deben almacenarse de forma segura y cumplir con normativa de protección de datos aplicable. |
| RNF-04 | Usabilidad | La interfaz debe ser intuitiva y utilizable sin necesidad de instrucciones previas, tanto en desktop como en mobile. |
| RNF-05 | Compatibilidad | El sistema debe funcionar correctamente en los navegadores más usados (Chrome, Safari, Firefox, Edge) y ser responsive. |
| RNF-06 | Escalabilidad | El sistema debe soportar el crecimiento en número de estilistas, servicios y sucursales sin degradar el rendimiento. |
| RNF-07 | Mantenibilidad | El código debe seguir buenas prácticas (Clean Architecture, SOLID) para facilitar futuras extensiones. |
| RNF-08 | Trazabilidad | Todas las acciones críticas (creación, cancelación, modificación de reservas) deben quedar registradas con fecha, hora y usuario responsable. |
| RNF-09 | Documentación | El proyecto debe contar con documentación técnica (README) y documentación de API (Swagger/Bruno) para facilitar mantenimiento e integración. |
| RNF-10 | Notificaciones | El envío de confirmaciones y recordatorios no debe superar los 5 minutos de latencia desde el evento que las origina. |

---

## 6. Consideraciones Adicionales (a definir con el cliente)

- ¿Se requiere pago en línea o solo reserva sin pago anticipado?
- ¿El salón tiene una o varias sucursales?
- ¿Se manejan reservas grupales (ej. eventos, novias)?
- ¿Existe programa de fidelización o descuentos a integrar?
- ¿Qué canal de notificación prioriza el cliente: email, SMS o WhatsApp?

---

## 7. Próximos Pasos

1. Validar y priorizar requerimientos junto al cliente.
2. Definir fases de entrega (MVP → mejoras incrementales).
3. Levantar wireframes/prototipo de baja fidelidad.
4. Estimar esfuerzo y presupuesto por fase.
