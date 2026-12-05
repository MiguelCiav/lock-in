# Registro Histórico (Logbook)

- **Ruta**: `/logbook`
- **Componente**: `app-logbook` (usa `app-content`)

## Propósito

Archivo histórico de productividad donde se almacenan todas las tareas y listas completadas o canceladas, liberando las cuotas de elementos activos de la cuenta.

## Elementos de la Vista

1. **Cabecera**:
   - Título `LOGBOOK`.
   - Contador total de elementos registrados (`N LOGGED ITEMS`).
   - **Sin menú `⋮` ni botón `+` FAB**: Es una vista de consulta y recuperación histórica.
2. **Barra de Etiquetas**:
   - Permite filtrar el historial completo seleccionando chips de etiquetas existentes.
3. **Agrupación Cronológica Inversa**:
   - Los elementos se agrupan por fecha de registro/completado en orden descendente (más recientes primero, ej. `WEDNESDAY 2`, `THU, NOV 12`, `WED, NOV 11`, …).
   - Cada elemento muestra:
     - Estado del checkbox (`Completed` o `Canceled`), interactuable para revertir/reabrir la tarea.
     - Título de la tarea o lista.
     - Insignia de la lista padre (ej. `UNIVERSIDAD`, `PERSONAL`).
     - Indicadores de metadatos si existían (ej. `Deadline` con días transcurridos, ícono de `Notes`).

## Impacto en Cuotas

Según se especifica en `/settings/account`, los elementos que pasan al **Logbook** dejan de contarse como "activos" dentro de los límites de la cuenta (`Active Tasks`, `Active Lists`, etc.).

## Acceso desde Notificaciones

Cuando el usuario completa o cancela tareas o listas, el snackbar de confirmación ofrece el botón **`SHOW`** que navega directamente a `/logbook`.
