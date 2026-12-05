# Cuenta, Cuotas Activas y Eliminación

- **Ruta**: `/settings/account`
- **Componentes**: `app-settings-account`, `app-delete-account-confirm-dialog`

## 1. Información de Perfil y Sesión

- Muestra el avatar/insignia de membresía (`Basic`, `Pro` o `Premium`), nombre del usuario, correo electrónico y nivel de suscripción (`BASIC`, `PRO` o `PREMIUM MEMBERSHIP`).
- Botón **`Sign out`** para cerrar sesión directamente desde configuración.

## 2. Tabla de Cuotas de Elementos Activos (`Current` vs `Maximum`)

Muestra en tiempo real el consumo actual frente al límite del plan del usuario:

| Recurso | Máximo observado (Plan Premium) |
| :--- | :--- |
| **Active Groups** | `20` |
| **Active Lists** | `100` |
| **Active Headings** | `200` |
| **Active Tasks** | `10,000` |

Nota explicativa en pantalla:
> *"An active task is defined as a task that is not in the Logbook (e.g. a pending task). The same applies to the rest of your data."*

## 3. Zona de Peligro (`DANGER ZONE`) — Eliminación de Cuenta

- Aviso permanente:
  > *"Warning: Deleting your account is a permanent action. All your data will be erased immediately and you won't be able to recover it. Please be certain."*
- Botón **`Delete my Memorigi account`**:
  - Abre el diálogo de verificación en dos pasos **`app-delete-account-confirm-dialog`**.
  - Envía un **código numérico de 5 dígitos** al correo electrónico registrado del usuario.
  - Captura las teclas numéricas `0`–`9` y `Backspace` directamente (`handleKeyboardPressEvent` / `handleKeyboardUpEvent`) y solo habilita el botón de borrado definitivo cuando se ingresan los 5 dígitos exactos (`5 === this.code.length`).
  - Incluye botones `DON'T DELETE` y confirmación final, junto con una barra de progreso (`app-working-bar`) durante la solicitud.
