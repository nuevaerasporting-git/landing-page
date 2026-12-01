# Editor de Novedades

`NewsEditor` es un Server Component: lee la sección con `getAdminNewsSection()` y pasa solo los DTO al cliente. Si la lectura falla, muestra el error en español en lugar del formulario. No hay guardia de sesión porque la infraestructura de auth sigue pendiente.

`NewsEditorClient` mantiene tres piezas de estado:

- `items`: la fuente de verdad de la UI. Cada action devuelve el array actualizado y se reemplaza con esa respuesta.
- `notice`: mensaje de éxito o error con `role="status"` / `role="alert"`.
- `formMode`: `null`, alta, o edición con el `id` de la noticia. La edición conserva el `id` porque el formulario lo envía como campo oculto.

Todas las mutaciones pasan por `startTransition`, así que `isPending` deshabilita botones y muestra estados de carga. Las actions ya revalidan `/` y `/admin/contenido/news`; el estado local se actualiza con la respuesta para no esperar una navegación.

## Formulario e imagen

`NewsForm` usa inputs controlados para no perder lo escrito cuando una validación del servidor falla. `ImageUploader` asocia el archivo al formulario principal y crea una vista previa local; seleccionarlo o descartarlo no modifica Storage.

Al guardar una noticia nueva, el servidor valida y sube el archivo, y luego persiste su ruta. Al editar sin elegir otra imagen, conserva la ruta guardada. Si falla la escritura, elimina la carga nueva; si funciona, elimina la imagen anterior solo cuando ya no tiene referencias.

## Borrado

`NewsList` muestra cada noticia con una confirmación inline (`role="alertdialog"`) en lugar de `window.confirm`. El foco va al botón "Cancelar" cuando aparece. El formulario de confirmación contiene solo el `id` y no está anidado dentro de otro formulario.
