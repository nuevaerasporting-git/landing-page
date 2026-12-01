# Editor de Actividades

`ActivitiesEditor` es un Server Component: primero verifica el rol con `requireRole(["admin", "editor"])`, luego lee la sección con `getActivitiesSection()` y pasa el DTO al cliente. Si la lectura falla, muestra un aviso en español en lugar del formulario.

`ActivitiesEditorClient` mantiene tres piezas de estado:

- `current`: la sección completa que devuelve la última action. Es la fuente de verdad de la UI; después de cada guardado se reemplaza con el DTO mapeado por el servidor.
- `notice`: mensaje de éxito o error con `role="status"` / `role="alert"`.
- `isCreating`: muestra un formulario vacío para alta sin mezclarlo con las cards guardadas.

Todas las escrituras pasan por `startTransition`, así que `isPending` deshabilita botones y campos mientras la action termina. Las actions ya revalidan `/` y la ruta del editor; el estado local se actualiza con la respuesta para no esperar una navegación.

## Formularios

`ActivitiesHeaderForm` edita los textos que hoy consume la landing. `ActivityCardForm` se usa tanto para alta como para edición: el `id` ausente indica alta. Los campos de texto son no controlados (`defaultValue`) para conservar lo escrito si una validación falla; la imagen sí es estado controlado porque el servidor necesita `path`, `alt` y el flag `removeImage`.

El botón «Eliminar» es una confirmación en dos pasos: aparece un `alertdialog` inline con foco inicial en «Confirmar». No se usa `window.confirm` para que el flujo sea consistente en mobile y navegable por teclado.

## Reemplazo de imágenes

`ImageUploader` asocia el archivo seleccionado al formulario de la tarjeta y muestra una vista previa local con una URL temporal del navegador. La imagen no se envía a Storage hasta guardar la tarjeta. Al descartar la selección se libera esa URL y vuelve a mostrarse la imagen guardada.

Al guardar, el servidor valida el archivo y los datos de la tarjeta, sube la imagen y persiste su ruta. Si la escritura falla, elimina la nueva carga y conserva la anterior; si funciona, quita la anterior solo cuando ya no está referenciada por otra sección.
