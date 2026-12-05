# Vista Hoy (Today)

- **Ruta**: `/today`
- **Componente**: `app-today` (usa `app-content`)

## Propósito

Centraliza el plan de ejecución diaria: muestra las tareas y listas/proyectos programados para el día actual, los elementos atrasados y los eventos de calendario del día.

## Elementos de la Vista

1. **Cabecera**:
   - Título `TODAY`.
   - Contador de elementos pendientes (ej. `2 PENDING ITEMS`).
   - Botón de menú de 3 puntos (`⋮`).
2. **Barra de Etiquetas**:
   - Chips de etiquetas para filtrar el contenido visible del día.
3. **Secciones y Contenido**:
   - **`OVERDUE`** (Vencidas): Encabezado automático que agrupa tareas o listas cuya fecha (`Do Date`) es anterior a hoy.
   - **Tareas y Listas de hoy**: Cada ítem muestra su checkbox, título, fecha original si está vencida (ej. `WED, 21 OCT`), etiqueta de lista padre (ej. `UNIVERSIDAD`), indicador de fecha límite (`Deadline`, ej. `42 DAYS AGO`) e indicadores de notas, recurrencia, subtareas o adjuntos.
   - **Eventos de calendario (`app-content-event-item`)**: Si el usuario tiene configurada la integración con Google Calendar desde la app móvil, los eventos del día aparecen sincronizados en modo lectura.
4. **Botón Flotante (`+` FAB)**:
   - Crea una nueva tarea preprogramada para **Today**.

## Opciones del Menú (`⋮`)

1. **Ordenamiento (`Default sort` ▸ submenú)**:
   - **`Default sort`**: Orden manual/predeterminado.
   - **`By date`**: Ordena cronológicamente por fecha/hora.
   - **`By parent`**: Agrupa/ordena por lista o proyecto padre.
   - **`By name`**: Ordena alfabéticamente por título.
2. **`Show logged items` / `Hide logged items`**:
   - Alterna la visibilidad de tareas completadas o canceladas de hoy.
