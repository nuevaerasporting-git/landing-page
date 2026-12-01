# Patrocinadores

El alta y la edición viven en `/admin/patrocinadores`. La portada lee la vista
pública `public_sponsors`, que solo expone los registros con `is_active = true`.

## Flujo de guardado

1. `ImageUploader` conserva el archivo seleccionado en el formulario y muestra
   una vista previa local; no lo sube a Storage.
2. Al confirmar, la Server Action valida el archivo, lo sube al bucket `media`
   con prefijo `sponsors/` y escribe en la tabla `sponsors` con el cliente
   administrativo (service key, solo servidor).
3. Si la validación o escritura falla, se intenta borrar solo el logo nuevo.
4. Si el logo se reemplaza o el patrocinador se elimina, se intenta borrar el
   objeto anterior después de guardar. Si esa limpieza falla, se registra un
   aviso y la operación principal continúa: el registro ya quedó consistente.
5. Toda mutación revalida `/` y `/admin/patrocinadores`.

La URL pública del logo se deriva del `path` con el cliente público de Storage,
así que no se guarda una URL que podría quedar desactualizada entre entornos.

## Autorización

Las acciones de esta feature y las páginas que cargan patrocinadores verifican
`requireRole(["admin", "editor"])`. La autenticación es propia y no usa
Supabase Auth.
