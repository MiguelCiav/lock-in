# Encabezados (Headings)

- **Componentes**: `app-content-heading-item`, `app-in-place-heading-editor`

## Propósito

Los **Encabezados (Headings)** dividen una lista o la bandeja de entrada (`Inbox`) en secciones visuales colapsables (por ejemplo, fases de un proyecto o subtemas).

## Creación por Micro-interacción Hover (`app-in-place-heading-editor`)

A diferencia de las tareas (que usan el botón `+` FAB), los encabezados se crean mediante una **micro-interacción exclusiva de hover**:
1. Al mover el cursor sobre el área de contenido de una lista o de `Inbox` (`mat-nav-list` recibe `mouseenter`), el componente `app-in-place-heading-editor` aparece al final de la lista mostrando **`NEW HEADING`**.
2. Al hacer clic en `NEW HEADING`, se transforma en un campo de texto inline (`New Heading`) con foco automático.
3. Al escribir el nombre y pulsar **`Enter`**, se crea el encabezado, aparece el snackbar **`"Heading created"`**, y el título se muestra en mayúsculas.
4. Al retirar el cursor (`mouseleave`), el disparador `NEW HEADING` se oculta automáticamente.

> En vistas vacías, la propia interfaz orienta al usuario con el texto: *"Hover with your mouse to add a heading."*

## Interacciones sobre un Encabezado Existente

1. **Colapsar / Expandir (`click`)**:
   - Hacer clic sobre el encabezado alterna su estado colapsado/expandido (`toggleCollapsed()`).
   - Cuando está colapsado, muestra indicadores compactos de sus tareas hijas (`content-heading-item-children-item`), incluyendo íconos especiales para tareas pausadas (`ic_checkbox_paused_14px.svg`) o en espera (`ic_checkbox_waiting_14px.svg`).
2. **Botón `New Task` inline (al hacer hover)**:
   - Al pasar el cursor sobre un encabezado, aparece el botón `+` (`New Task`) que abre el editor de tareas preasignado a esa lista y a ese encabezado específico.
3. **Menú Contextual (Click Derecho / `⋮`)**:
   - Permite renombrar o eliminar el encabezado (y gestionar sus acciones disponibles según el tipo de vista).
4. **Arrastrar y Soltar (Drag & Drop)**:
   - Los encabezados son arrastrables (`cdkDrag`) para reordenar secciones completas.
   - Se pueden arrastrar tareas directamente debajo de un encabezado para moverlas a esa sección.

## Cuota

En plan Premium se permiten hasta **200 Encabezados activos** (`Active Headings` en `/settings/account`).
