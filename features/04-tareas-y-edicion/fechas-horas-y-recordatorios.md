# Fechas, Horas, Recordatorios y Fechas Límite

- **Componentes**: `app-date-time-picker`, `app-reminder-picker`, `app-time-picker-dialog`

## 1. Selector de Fecha y Hora (`app-date-time-picker`)

Utilizado tanto en el editor de tareas como en los menús contextuales (`Do Date`) de tareas, listas y selección múltiple.

### Panel Izquierdo (Resumen Interactivo)
- **Fecha seleccionada**: Mes, día del mes y día de la semana (ej. `December / 5 / SATURDAY`).
- **Hora (`NO TIME` o hora activa)**: Al hacer clic, alterna el panel derecho del calendario al selector de hora.
- **Recordatorio (`NO REMINDER` o recordatorio activo)**: Al hacer clic, despliega `app-reminder-picker`.

### Panel Derecho — Modo Calendario
- Calendario mensual interactivo de Angular Material (`DEC 2026`).
- Botón selector de mes/año (`Choose month and year`), botones de mes anterior/siguiente (los días pasados aparecen deshabilitados).
- Soporta navegación por teclado: flechas, `PageUp`/`PageDown` (mes o año con `Alt`), `Enter`/`Space` para seleccionar.

### Panel Derecho — Modo Hora
- **Atajos predefinidos**: `Morning`, `Afternoon`, `Evening`, `Night` (cuyas horas exactas se configuran en `/settings/dates-and-times`).
- **Entrada manual (`InputTime`)**: Spinbuttons para `Hours`, `Minutes`, `AM/PM` (o formato `24H` según configuración) y botón `Show time picker`.
- **Limpiar hora**: Botón **`NO TIME`**.

## 2. Selector de Recordatorios (`app-reminder-picker`)

Ofrece 11 opciones para notificar antes o en el momento de la tarea:
1. `On the date`
2. `5 minutes`
3. `10 minutes`
4. `30 minutes`
5. `1 hour`
6. `3 hours`
7. `1 day`
8. `3 days`
9. `1 week`
10. `2 weeks`
11. `NO REMINDER` (desactiva el recordatorio)

> En `/settings/notifications` se puede activar el interruptor **`Reminders`** para que Memorigi asigne un recordatorio automáticamente cada vez que se añade un `Do Date` o `Deadline`.

## 3. Fechas Límite (`Deadline`)

- **Requisito de plan**: Función de pago (`Dt.DEADLINES`; usuarios Basic ven el diálogo `showFeatureDeadlines`).
- Permite establecer una fecha tope independiente de la fecha de ejecución (`Do Date`), tanto en tareas como en listas/proyectos.
- En las vistas, se destaca con un ícono de bandera/meta coloreado (`ic_deadline_colored_12px.svg`) y cuenta regresiva o días de retraso (ej. `42 DAYS AGO`).
