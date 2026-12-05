# Bandeja de Entrada (Inbox)

- **Ruta**: `/inbox`
- **Componente**: `app-inbox` (usa `app-content`)

## Propósito

Actúa como buzón de captura rápida para todas las tareas que aún no han sido clasificadas en una lista o proyecto específico.

## Elementos de la Vista

1. **Cabecera**:
   - Título `INBOX`.
   - Contador de tareas pendientes (ej. `NO PENDING ITEMS` o `N PENDING ITEMS`).
   - Botón de menú de 3 puntos (`⋮`).
2. **Barra de Etiquetas (Tags)**:
   - Muestra chips clicables con las etiquetas existentes en la cuenta para filtrar las tareas de Inbox.
3. **Área de Contenido**:
   - Lista de tareas sin asignar y encabezados creados dentro de Inbox.
   - **Estado vacío**: Muestra una ilustración, el texto `"No Tasks"` y dos indicaciones interactivas:
     - `"Tap the + button to create a task."`
     - `"Hover with your mouse to add a heading."`
4. **Botón Flotante (`+` FAB)**:
   - Abre el editor de tareas (`app-task-editor`) preconfigurado con `Inbox` como destino.

## Opciones del Menú (`⋮`)

- **`View as board`**: Muestra un aviso snackbar indicando `"Board view is not yet supported on Web"`.
- **`Show logged items` / `Hide logged items`**: Alterna la visibilidad de tareas completadas o canceladas que pertenecen a Inbox.
- **`Email tasks…`**: Abre el diálogo `app-email-list-dialog` con la dirección de correo única de Inbox (`Inbox <new-task+<token>@memorigi.me>`) para crear tareas enviando un email.

## Micro-interacciones Específicas

- **Hover sobre el área de tareas**: Revela el editor inline `NEW HEADING` (`app-in-place-heading-editor`) para organizar Inbox por secciones.
- **Drag & Drop**: Permite reordenar tareas y encabezados dentro de Inbox.
