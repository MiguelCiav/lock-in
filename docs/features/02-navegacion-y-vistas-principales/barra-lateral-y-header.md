# Barra Lateral (Dashboard) y Encabezado (Header)

- **Componentes**: `app-main`, `app-dashboard`, `app-header`

## 1. Barra Lateral de Navegación (`app-dashboard`)

La barra lateral izquierda está dividida en tres bloques:

### A. Vistas Inteligentes (Smart Views)
1. **Inbox** (`/inbox`)
2. **Today** (`/today`)
3. **Upcoming** (`/upcoming`)
4. **Logbook** (`/logbook`)

### B. Grupos y Listas Personalizadas
- Lista todas las listas sueltas y los grupos creados por el usuario (`app-dashboard-list-item` y `app-dashboard-group-item`).
- Cada lista muestra su **ícono**, **color**, **nombre** y un **contador numérico** de tareas pendientes a la derecha (oculto si tiene 0 tareas pendientes).
- Soporta **reordenamiento mediante arrastrar y soltar** (`cdkDrag`) y **colapsado/expandido de grupos**.

### C. Botón de Creación (`New…`)
Ubicado al pie de la barra lateral. Al hacer clic despliega un menú con dos opciones:
- **`New List`**: Crea una nueva lista, navega a ella y abre un campo de texto inline en la barra lateral para nombrarla.
- **`New Group`**: Inserta un campo de texto inline (`New Group`) en la barra lateral para crear un nuevo grupo.

## 2. Encabezado Superior (`app-header`)

Contiene los controles globales de la aplicación:

1. **Botón de Búsqueda** (ícono de lupa):
   - Tooltip: `"Search (Double Shift)"`.
   - Abre el modal de búsqueda global (`app-search`).
2. **Título / Ícono central contextual** (visible en vistas específicas o modos compactos).
3. **Botón de Perfil y Menú de Usuario**:
   - Muestra el **avatar** del usuario (con fallback si falla la carga de imagen).
   - **Indicador de sincronización**: Cuando **Memorigi Cloud** está sincronizando, aparece un `mat-progress-spinner` indeterminado rodeando el avatar.
   - **Insignia de membresía**: Superpuesta en la esquina del avatar según el nivel de cuenta (`Premium`, `Pro` o `Basic`).
   - **Punto indicador**: Se muestra si hay una actualización disponible de la aplicación.

### Opciones del Menú de Perfil
Al hacer clic en el avatar se despliega el menú con:
- **Tarjeta de cuenta**: Nombre completo, correo electrónico, insignia y tipo de membresía (enlaza a `/settings/account`).
- **Banner `Try Premium`** (condicional para usuarios sin plan Premium, enlaza a `/settings/subscription`).
- **`Send Feedback`**: Abre el panel inferior `app-contact-us`.
- **`Report a Bug`**: Abre el panel inferior `app-report-a-bug` con telemetría automática.
- **`Settings`**: Navega a `/settings` (`/settings/account`).
- **`Sign Out`**: Cierra la sesión activa.
- **Fila de Redes Sociales**: 5 botones directos a Discord, Facebook, Instagram, Twitter y Reddit.
- **Estado de sincronización**: Texto informativo no clicable (`"Synced on <fecha y hora>"`).
- **`Update available`** (condicional): Recarga para aplicar una nueva versión de la PWA.
