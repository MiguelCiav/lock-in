# Correo a Tareas (Email Tasks)

- **Componente**: `app-email-list-dialog`
- **Requisito de plan**: Incluido en la matriz de suscripción bajo `"Email tasks integration"`.

## Cómo Acceder

Disponible en:
- **Inbox**: Menú `⋮ → Email tasks…`
- **Cualquier Lista**: Menú de cabecera `⋮ → Email tasks…` o menú contextual en la barra lateral → `Email tasks…`

## Funcionamiento

1. Memorigi genera una dirección de correo electrónico única por lista/Inbox con el formato:
   ```text
   <Nombre de la Lista> <new-task+<token-unico>@memorigi.me>
   ```
2. Al enviar un correo electrónico a esa dirección:
   - El **asunto (Subject)** del correo se convierte automáticamente en el **título de la tarea**.
   - El **cuerpo (Body)** del correo se guarda como las **notas (Notes)** de la tarea.
3. El diálogo muestra un botón **`COPY`** (implementado con `cdkCopyToClipboard`) que copia la dirección completa al portapapeles y muestra la confirmación snackbar **`"Email copied"`**.
