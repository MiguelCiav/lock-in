# Listas y Proyectos

- **Ruta**: `/list/:id`
- **Componentes**: `app-list`, `app-dashboard-list-item`, `app-content-list-item`, `app-list-complete-cancel-confirmation-dialog`

## Propósito

Las **Listas** en Memorigi funcionan tanto como categorías de tareas como **Proyectos** con fecha propia (`Do Date`), fecha límite (`Deadline`), notas y estado de completado/cancelado.

## Creación y Edición Básica

- **Creación**: Desde `New… → New List` en la barra lateral, o desde el botón `+` (`New List`) que aparece al hacer hover sobre un Grupo. Al crearla, navega automáticamente a `/list/:id` y enfoca el campo de nombre inline en la barra lateral.
- **Nombre**: Máximo **50 caracteres** (`maxlength="50"`). Editable desde `Rename` en la barra lateral o haciendo clic en el título de la lista (`keydown.enter` guarda, `keydown.escape` cancela).
- **Notas de lista**: Activables desde el menú `⋮ → Notes`. Despliega un área de texto autoexpandible (`cdkTextareaAutosize`, máximo **1000 caracteres**) directamente debajo de la cabecera de la lista.
- **Ícono y Color**: Personalizables desde el menú contextual de la lista en la barra lateral (`Icon` → `app-icon-picker` y `Color` → `app-color-picker` con 54 colores Material).

## Menú de Acciones de Lista (Cabecera `⋮`)

1. **`View as board`**: Muestra el aviso `"Board view is not yet supported on Web"`.
2. **`Default sort` ▸**: Submenú con `Default sort`, `By date`, `By parent`, `By name`.
3. **`Show logged items` / `Hide logged items`**: Muestra u oculta tareas completadas/canceladas dentro de la lista.
4. **`Add to Today`**: Programa la lista completa para aparecer en `Today` como elemento de proyecto.
5. **`Do Date` ▸**: Asigna fecha, hora y recordatorio a la lista.
6. **`Deadline` ▸**: Asigna fecha límite a la lista (función de plan pago).
7. **`Complete`**: Marca la lista como completada y la envía al `Logbook`.
8. **`Cancel`**: Marca la lista como cancelada y la envía al `Logbook`.
9. **`Email tasks…`**: Abre el diálogo para obtener la dirección de correo única de la lista.
10. **`Notes`**: Abre/enfoca el campo de notas de la lista.
11. **`Delete`**: Elimina la lista y todo su contenido previa confirmación.

## Menú Contextual en la Barra Lateral (Click Derecho o `⋮` al hacer hover)

Incluye todas las acciones de gestión rápida de la lista:
- `Add to Today`, `Do Date`, `Deadline`, `Icon`, `Color`, `Complete`, `Cancel`, `Move to…` (abre `app-group-picker` para mover la lista a otro grupo o sacarla de un grupo), `Email tasks…`, `Rename`, `Delete`.

## Confirmación al Completar o Cancelar Listas con Tareas Pendientes

- **Componente**: `app-list-complete-cancel-confirmation-dialog`
- Si la lista todavía tiene tareas pendientes (`pendingTasks > 0`), muestra un diálogo de confirmación indicando cuántas tareas siguen pendientes (`"There is still 1 pending task..."` / `"There are still N pending tasks..."`) y ofrece una casilla opcional:
  - **`Mark pending tasks as completed`** (al completar)
  - **`Mark pending tasks as canceled`** (al cancelar)
- Botones: `DON'T COMPLETE` / `COMPLETE` o `DON'T CANCEL` / `CANCEL`.

## Cuotas

En plan Premium se permiten hasta **100 Listas activas** (`Active Lists` en `/settings/account`), y existe un límite interno de tareas por lista (`MAX_TASKS_PER_LIST`).
