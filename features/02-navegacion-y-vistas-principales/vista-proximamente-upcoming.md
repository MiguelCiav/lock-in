# Vista Próximamente (Upcoming)

- **Ruta**: `/upcoming`
- **Componente**: `app-upcoming` (usa `app-content`, `app-content-year-month-item`, `app-content-heading-item`, `app-content-event-item`)

## Propósito

Ofrece una agenda cronológica futura día por día a partir de mañana, permitiendo planificar a mediano y largo plazo, ver futuras instancias de tareas recurrentes y revisar eventos de calendario.

## Estructura de la Vista

1. **Cabecera**:
   - Título `UPCOMING`.
   - Contador de elementos pendientes programados a futuro (`NO PENDING ITEMS` / `N PENDING ITEMS`).
   - Menú de 3 puntos (`⋮`).
2. **Barra de Etiquetas**:
   - Chips de etiquetas para filtrar la agenda futura.
3. **Línea de Tiempo por Día y Mes**:
   - Cada día futuro se muestra como un encabezado cronológico (`SAT 5`, `SUN 6`, `MON 7`, …).
   - Al cambiar de mes/año, se inserta un separador `app-content-year-month-item` (ej. `January 2027`).
   - Cada día puede mostrar:
     - Tareas programadas para esa fecha.
     - **Tareas recurrentes vinculadas** (instancias futuras en modo solo lectura con opción `"SHOW ORIGINAL TASK"`).
     - Listas/proyectos con `Do Date` en esa fecha.
     - Eventos de calendario sincronizados (`app-content-event-item`).
4. **Creación Rápida por Día (Micro-interacción)**:
   - Cada encabezado de día incluye un botón inline **`New Task`** (`+`) que aparece/resalta al interactuar con el día y abre el editor de tareas con la fecha (`Do Date`) ya fijada en ese día exacto.
5. **Botón Flotante (`+` FAB)**:
   - Abre el editor de tareas para crear una nueva tarea programada.

## Opciones del Menú (`⋮`)

- **`Day View`** (alternativa a `Schedule View`):
  - Actualmente en Memorigi Web, al hacer clic muestra el aviso snackbar: **`"Day view is not yet supported on Web"`**.
  - Solo el modo de lista cronológica (`Schedule View`) está activo en la versión web.
