# Menús Contextuales y Atajos de Teclado

## 1. Menús Contextuales con Click Derecho (`contextmenu`)

Memorigi Web intercepta el evento nativo `contextmenu` (`preventDefault()`) y posiciona un `MatMenu` personalizado exactamente en las coordenadas del cursor (`clientX`, `clientY`) en **5 componentes distintos**:

1. **Tarea (`app-content-task-item`)**: Selecciona el ítem y abre el menú completo de tarea (`Move to Inbox`, `Add to Today`, `Do Date`, `Deadline`, `Pause`/`Resume`, `Complete`, `Cancel`, `Duplicate`, `Move to…`, `Delete`). Deshabilitado en tareas recurrentes en estado `Waiting`.
2. **Lista en contenido (`app-content-list-item`)**: Abre el menú contextual de lista/proyecto (`Add to Today`, `Do Date`, `Deadline`, `Icon`, `Color`, `Complete`, `Cancel`, `Move to…`, `Delete`).
3. **Encabezado (`app-content-heading-item`)**: Abre el menú contextual del encabezado cuando las acciones están visibles (`isActionsVisible()`).
4. **Grupo en barra lateral (`app-dashboard-group-item`)**: Abre `New List`, `Rename`, `Delete`.
5. **Lista en barra lateral (`app-dashboard-list-item`)**: Abre `Add to Today`, `Do Date`, `Deadline`, `Icon`, `Color`, `Complete`, `Cancel`, `Move to…`, `Email tasks…`, `Rename`, `Delete`.

## 2. Atajos de Teclado Globales y Contextuales

### Atajos Globales (`app-header`)
| Atajo | Acción | Condición |
| :--- | :--- | :--- |
| **`Shift` + `Shift`** (doble pulsación en ≤ **180 ms**) | Abre el modal de **Búsqueda Global** (`app-search`). Si hay selección múltiple activa, la limpia antes de abrir. | Solo cuando no hay diálogos ni paneles inferiores abiertos (`uiService.isEmpty()`). |
| **`Escape`** | Limpia la selección múltiple activa y cierra la barra flotante `app-action-toolbar` (o cierra el menú/diálogo/panel inferior activo). | Global. |

### Atajos de Selección Múltiple (`app-content-task-item` y `app-content-list-item`)
| Combinación | Acción |
| :--- | :--- |
| **`Ctrl + Click`** | Alterna la selección individual de una tarea o lista (`selectionService.toggle`). |
| **`Shift + Click`** | Expande la selección en rango desde el último elemento seleccionado hasta el clicado (`selectionService.expand`). |

### Atajos en Modales, Editores y Pickers
| Contexto | Tecla | Acción |
| :--- | :--- | :--- |
| **Búsqueda global (`app-search`)** | `ArrowUp` / `ArrowDown` | Navega por los resultados con scroll suave. |
| **Búsqueda global (`app-search`)** | `Enter` | Abre el resultado seleccionado. |
| **Editor de subtareas (`app-subtask-editor-item`)** | `Enter` | Crea una nueva subtarea debajo. |
| **Edición inline (nombre de lista, grupo o encabezado)** | `Enter` | Guarda el cambio. |
| **Edición inline (nombre de lista, grupo, notas o encabezado)** | `Escape` | Cancela la edición. |
| **Pickers con buscador (`List/Heading`, `Group`, `Tag`)** | `Enter` | Selecciona la coincidencia o crea la etiqueta nueva. |
| **Calendario (`MatCalendar` en `app-date-time-picker`)** | Flechas / `PageUp` / `PageDown` / `Alt+PageUp/Down` / `Enter` / `Space` | Navega días, meses, años y confirma la fecha. |
| **Confirmación de borrado de cuenta (`app-delete-account-confirm-dialog`)** | `0`–`9` y `Backspace` | Captura directamente el código numérico de 5 dígitos enviado por correo. |
