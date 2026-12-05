# Fechas, Horas y Formatos

- **Ruta**: `/settings/dates-and-times`
- **Componentes**: `app-settings-dates-times`, `app-settings-item`, `app-time-picker-dialog`

## 1. Formatos de Visualización (`FORMATS`)

*"Date and time formats used for displaying tasks."*

- **`Date Format`** (*Format of date.*):
  - `DD/MM/YYYY` (`DD_MM_YYYY`)
  - `MM/DD/YYYY` (`MM_DD_YYYY`)
  - `YYYY/MM/DD` (`YYYY_MM_DD`)
- **`Time Format`** (*Format of time.*):
  - `12H` (con indicador AM/PM)
  - `24H` (formato militar/24 horas)

## 2. Configuración de Semana (`WEEK`)

*"Settings used to calculate week based information."*

- **`First Day of Week`** (*Start of your week.*):
  - Permite definir el primer día de la semana (ej. `MONDAY`, `SUNDAY`, `SATURDAY`), afectando los calendarios de `app-date-time-picker` y los cálculos semanales.

## 3. Horarios Predefinidos (`TIMES`)

*"Predefined time settings for when creating a task or a list."*

Al hacer clic en cualquiera de los 5 bloques horarios se abre el diálogo **`app-time-picker-dialog`** para personalizar su hora exacta:

| Bloque | Descripción | Valor por defecto observado |
| :--- | :--- | :--- |
| **`All-Day`** | Hora predefinida de notificación para tareas de todo el día. | `8:00 AM` |
| **`Morning`** | Hora predefinida para el atajo `Morning` en `app-date-time-picker`. | `8:00 AM` |
| **`Afternoon`** | Hora predefinida para el atajo `Afternoon`. | `12:00 PM` |
| **`Evening`** | Hora predefinida para el atajo `Evening`. | `5:00 PM` |
| **`Night`** | Hora predefinida para el atajo `Night`. | `9:00 PM` |
