# Gestos Hover y Micro-interacciones

Memorigi Web basa gran parte de su limpieza visual en revelar acciones secundarias únicamente al pasar el cursor (`mouseenter` / `mouseleave`), evitando saturar la pantalla con botones permanentes.

## Catálogo Completo de Micro-interacciones Hover

| Ubicación / Componente | Disparador | Comportamiento observado |
| :--- | :--- | :--- |
| **Área de contenido (`app-content` en Inbox y Listas)** | `mouseenter` sobre `mat-nav-list` | Muestra al final el componente **`app-in-place-heading-editor`** (`NEW HEADING`), permitiendo crear un encabezado inline con un clic. Se oculta con `mouseleave`. |
| **Fila de tarea (`app-content-task-item`)** | `mouseenter` sobre la fila | Revela a la derecha dos botones rápidos con efecto ripple (`matRipple`): **papelera roja** (eliminación directa) y **menú `⋮`** (abre el menú contextual de la tarea). |
| **Fila de lista en contenido (`app-content-list-item`)** | `mouseenter` sobre la fila | Revela a la derecha el botón de **papelera roja** y el botón de **menú `⋮`** para gestionar la lista desde vistas como `Today` o `Upcoming`. |
| **Encabezado (`app-content-heading-item`)** | `mouseenter` sobre el encabezado | Revela el botón inline **`+` (`New Task`)** para crear una tarea directamente dentro de ese encabezado (o en esa fecha en `Upcoming`) y el acceso al menú de opciones si aplica. |
| **Grupo en barra lateral (`app-dashboard-group-item`)** | `mouseenter` sobre el grupo | Revela los botones rápidos **`+` (`New List`)** para añadir una lista dentro del grupo y **`⋮`** para abrir el menú del grupo (`New List`, `Rename`, `Delete`). |
| **Lista en barra lateral (`app-dashboard-list-item`)** | `mouseenter` sobre la lista | Revela el botón de menú **`⋮`** sobre el lado derecho de la fila para editar ícono, color, fechas, renombrar, mover o eliminar sin abrir la lista. |
| **Subtarea (`app-subtask-editor-item`)** | `mouseenter` sobre la subtarea | Activa el estado `isHovered` para resaltar la fila y mostrar los controles de arrastre y eliminación (`×`). |
| **Indicadores de metadatos** | Hover sobre micro-íconos | Muestra tooltips inferiores (`matTooltipPosition="below"`): `Recurring`, `Tags`, `Attachments`, `Notes`, `Deadline`, `Search (Double Shift)`, `Profile`. |
| **Submenús en cascada (`mat-menu`)** | Hover sobre ítems con `haspopup="menu"` | Despliega automáticamente los submenús anidados (`Default sort`, `Do Date`, `Deadline`, `Icon`, `Color`, `Move to…`). |

## Otras Micro-interacciones UX Destacadas

1. **Entrada continua en lote (Batch Entry)**: Guardar una tarea nueva en `app-task-editor` mantiene el editor abierto y preserva la lista y fecha seleccionadas para ingresar varias tareas seguidas sin fricción.
2. **Vista previa en grupos colapsados**: Al colapsar un grupo en la barra lateral, los nombres de las listas desaparecen pero se renderiza una fila compacta con los **íconos coloreados en miniatura** de las listas contenidas.
3. **Vista previa en encabezados colapsados**: Al colapsar un encabezado, se muestran micro-indicadores de sus tareas hijas (incluyendo íconos de estado `paused` y `waiting`).
4. **Resaltado desde búsqueda (`shouldHighlight`)**: Al abrir una tarea desde el modal de búsqueda global (`app-search`), la vista destino resalta visualmente la tarea encontrada.
5. **Material Ripples (`matRipple`)**: Retroalimentación táctil/visual de onda en botones, filas de menú, chips y selectores.
6. **Spinner de sincronización en el avatar**: Mientras Memorigi Cloud sincroniza cambios, un anillo animado rodea la foto de perfil en el encabezado.
