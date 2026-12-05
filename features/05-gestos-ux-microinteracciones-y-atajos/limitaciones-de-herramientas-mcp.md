# Limitaciones de Herramientas de Automatización MCP

Durante la auditoría exhaustiva con el servidor **Chrome DevTools MCP**, se identificaron y verificaron limitaciones específicas de las herramientas de automatización respecto a ciertos gestos UX nativos de Memorigi Web. En todos los casos se verificó la funcionalidad mediante inspección del DOM/código cliente y eventos sintéticos cuando fue posible.

## 1. Click Derecho (`contextmenu`)
- **Limitación de la herramienta**: La herramienta `click` de Chrome DevTools MCP únicamente soporta clic izquierdo simple y doble clic (`dblClick: true`), **sin parámetro `button: "right"`** para disparar el evento nativo `contextmenu`.
- **Impacto en Memorigi Web**: No permite abrir de forma nativa con `click` los 5 menús contextuales (`app-content-task-item`, `app-content-list-item`, `app-content-heading-item`, `app-dashboard-group-item` y `app-dashboard-list-item`).
- **Cómo se verificó**: Se validaron los 5 menús disparando `new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX, clientY })` vía `evaluate_script` y verificando el árbol de accesibilidad resultante (además, los usuarios humanos también pueden abrirlos haciendo hover y clic en el ícono `⋮`).

## 2. Clic con Teclas Modificadoras (`Ctrl + Click` y `Shift + Click`)
- **Limitación de la herramienta**: La herramienta `click` de Chrome DevTools MCP **no admite teclas modificadoras** (`Control`, `Shift`, `Alt`, `Meta`) mantenidas durante el clic.
- **Impacto en Memorigi Web**: Impide accionar directamente la selección múltiple de tareas/listas (`selectionService.toggle` con `Ctrl+Click` y `selectionService.expand` con `Shift+Click`) que despliega la barra flotante `app-action-toolbar`.
- **Cómo se verificó**: Se validó despachando `new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })` vía `evaluate_script`, confirmando la aparición y opciones de `app-action-toolbar` y `app-action-menu`.

## 3. Atajo de Doble Pulsación Rápida (`Double Shift` ≤ 180 ms)
- **Limitación de la herramienta**: Cada invocación de `press_key("Shift")` conlleva una latencia de ida y vuelta entre el agente y el servidor MCP superior a **180 ms** (la ventana temporal exacta codificada en `app-header`: `setTimeout(() => this.doubleShiftKeyActivated = null, 180)`).
- **Impacto en Memorigi Web**: Dos llamadas consecutivas a `press_key("Shift")` expiran el temporizador de 180 ms y no disparan el modal de búsqueda global.
- **Cómo se verificó**: Se comprobó el valor exacto (`180` ms) en `app-header.handleKeyboardPressEvent` y se probó el modal de búsqueda mediante el botón de lupa en el encabezado.

## 4. Eventos `fill()` vs `keyup` en Buscadores Reactivos
- **Limitación observada**: Los buscadores de Memorigi Web (`app-search`, `app-tag-picker`, `app-icon-picker`, `app-list-heading-picker`, `app-group-picker`) ejecutan el filtrado sobre el evento `keyup`, no sobre `input`. La herramienta `fill` inserta el valor sin emitir `keyup`, por lo que los resultados no se actualizan hasta presionar una tecla real (`press_key` o `type_text`).
- **Cómo se verificó**: Se comprobó usando `press_key` tras `fill`, observando el renderizado inmediato de resultados agrupados en `app-search`.

## 5. Arrastrar y Soltar (`drag`) con Angular CDK
- **Comportamiento observado**: La herramienta `drag` de Chrome DevTools MCP **sí logró mover** una tarea debajo de un encabezado (`SECCIÓN 1`) en la prueba en vivo, aunque en el snapshot inmediato al `drag` apareció temporalmente la vista previa flotante de Angular CDK antes de asentarse en el siguiente ciclo de renderizado. Arrastrar entre zonas complejas (por ejemplo, mover una lista a un grupo colapsado en la barra lateral o reordenar con precisión entre dos ítems intermedios) puede ser sensible a la falta de pasos intermedios de puntero (`pointermove`).

## 6. Gestos Táctiles (Touch / Swipe)
- **Limitación de la herramienta**: Chrome DevTools MCP no expone gestos táctiles nativos de deslizamiento (`swipe left/right`) ni pulsación prolongada (`long-press`). Aunque el bundle incluye soporte táctil de Angular Material/CDK, la interfaz de escritorio de Memorigi Web prioriza interacciones de ratón (`hover`, `click`, `contextmenu`, `cdkDrag`).
