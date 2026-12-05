# Onboarding, Estados de Carga y Manejo de Errores

## 1. Diálogo de Bienvenida (Onboarding)

- **Componente**: `app-welcome-dialog`
- **Comportamiento**: Modal de bienvenida para usuarios nuevos o recién actualizados con el encabezado `"Memorigi 6.0 is here!"` y el mensaje motivacional `"Today is the first day of a better, more organized, and more productive life. Let's begin..."`.

## 2. Barra de Actividad Global (`app-working-bar`)

- **Componente**: `app-working-bar`
- Barra de progreso indeterminada que se muestra en la parte superior de diálogos o vistas (por ejemplo, en el diálogo de correo a tareas o eliminación de cuenta) mientras se ejecuta una operación asíncrona con el servidor.

## 3. Notificaciones Transitorias (Snackbars)

Memorigi Web utiliza `MatSnackBar` (`snack-bar-container` / `simple-snack-bar`) para confirmar acciones de forma inmediata. Algunas notificaciones incluyen un botón de acción rápida:
- `"Task created"` / `"Task updated"` / `"Task completed"` / `"Task resumed"`
- `"Tasks completed"` / `"Tasks canceled"` → botón **`SHOW`** (navega a `/logbook`)
- `"Tasks added to Today"` / `"Lists added to Today"` / `"Items added to Today"` → botón **`SHOW`** (navega a `/today` si el usuario no está ya en Today)
- `"Tasks scheduled"` / `"Lists scheduled"` / `"Items scheduled"`
- `"Tasks moved"` / `"Lists moved"`
- `"Tasks paused"` / `"Tasks resumed"`
- `"Tasks deleted"` / `"Lists deleted"` / `"Items deleted"`
- `"Heading created"`
- `"List canceled"` → botón **`SHOW`** (navega a `/logbook`)
- `"Email copied"`
- Avisos de funciones no disponibles en web: `"Board view is not yet supported on Web"` y `"Day view is not yet supported on Web"`.

## 4. Diálogos de Confirmación

- **Componente genérico**: `app-confirm-dialog` — usado para operaciones destructivas (eliminar tareas, listas, grupos o selecciones múltiples) con el aviso `"This operation cannot be undone..."` y botones `DON'T DELETE` / `DELETE`.

## 5. Página 404 (Ruta no encontrada)

- **Ruta**: `**` (comodín)
- **Componente**: `app-not-found`
- Muestra el mensaje `"404 - Page not found"` cuando el usuario intenta acceder a una URL inexistente dentro de `memorigi.app`.
