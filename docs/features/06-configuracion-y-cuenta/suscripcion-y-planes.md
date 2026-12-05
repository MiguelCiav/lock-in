# Suscripción y Planes

- **Rutas**: `/settings/subscription`, `/get-subscribed`
- **Componentes**: `app-settings-subscription`, `app-get-subscribed`

## 1. Estado de Membresía Actual

En `/settings/subscription`, los usuarios suscritos ven:
- Nombre del plan activo (ej. `Premium Yearly`), estado (`ACTIVE`), fecha de vigencia (`Valid until <fecha>`) y tarifa de facturación (ej. `$4.17/mo. billed yearly at $49.99`).
- Los usuarios sin suscripción o que deseen cambiar de plan acceden al flujo de compra (`/get-subscribed`), integrado con **PayPal Subscriptions SDK** (`paypal.com/sdk/js?...&vault=true&intent=subscription`).

## 2. Matriz Comparativa de Planes (`Basic`, `Pro`, `Premium`)

Memorigi organiza sus funcionalidades en 3 niveles y distingue explícitamente cuáles están disponibles en Web y cuáles son exclusivas de móvil:

| Funcionalidad | Disponibilidad en Web |
| :--- | :--- |
| **Memorigi Cloud** (sincronización) | Disponible en Web |
| **Subtasks** | Disponible en Web (plan pago) |
| **Recurring tasks** | Disponible en Web (plan pago) |
| **Tags** | Disponible en Web (plan pago) |
| **Deadlines** | Disponible en Web (plan pago) |
| **Email tasks integration** | Disponible en Web (plan pago) |
| **Attachments** | Disponible en Web (Premium) |
| **Priority support** | Disponible (Premium) |
| **Productivity stats (mobile)** | Solo móvil |
| **Nag me (mobile)** | Solo móvil |
| **Pinned tasks (mobile)** | Solo móvil |
| **Google Calendar integration (mobile)** | Configuración solo móvil (eventos visibles en Web en lectura) |
| **Third-party integrations (mobile)** | Solo móvil |
| **Upcoming tasks widget (mobile)** | Solo móvil |
| **Read aloud notifications (mobile)** | Solo móvil |

Incluye enlace externo a `https://memorigi.com/features.html` para consultar detalles completos de cada plan.

## 3. Control de Acceso (Paywalls Contextuales)

Cuando un usuario intenta usar una función restringida a un plan superior (como `Tags`, `Deadlines`, `Attachments`, `Subtasks`, `Recurring tasks`), la aplicación intercepta la acción mediante `$n.isAllowed(userWithMembership, Dt.<FEATURE>)` y muestra un diálogo informativo con botones `NOT NOW` y `LEARN MORE` hacia la página de suscripción.
