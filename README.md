## Cómo funciona la subida de imágenes a Supabase

La subida ya está implementada en `src/features/media/`. Desde cualquier formulario se usa el componente `ImageUploader`, que arma un `FormData` con la imagen y la clave de la sección, y llama a la Server Action `uploadImage`.

Flujo:

1. El componente envía los campos `section` e `image`.
2. La action valida la sección contra la lista permitida (`SECTION_KEYS`) y la imagen (5 MB máximo, solo JPEG, PNG, WebP o AVIF, comparando el tipo declarado con los magic bytes).
3. Sube el archivo al bucket público `media` con ruta `media/<sección>/<uuid>.<ext>`, usando la secret key solo desde el servidor.
4. Devuelve `{ ok: true, path, publicUrl }`, o `{ ok: false, error }` con un mensaje en español.

El bucket se crea con `supabase/media-bucket.sql` (público, límite de 5 MB y esos cuatro tipos MIME). En Storage no hay carpetas reales: `hero/` y `sponsors/` son prefijos del nombre del objeto. `next.config.ts` habilita las imágenes remotas de Supabase y eleva el límite de Server Actions a 6 MB.

### Qué incluye

- Selector reutilizable con vista previa, arrastrar y soltar, estados de carga y error.
- Validación de sección, tamaño, tipo declarado y contenido real del archivo.
- Extensión canónica y nombre único por imagen (`uuid`), sin sobrescribir archivos.
- Lectura de credenciales desde variables de entorno y acceso al bucket solo con secret key en servidor.

### Qué no incluye

- Inserción del registro en la tabla de imágenes.
- Escritura del identificador o la URL en el JSONB de la sección.
- Control de acceso: la action no autentica ni autoriza.
- Borrado, reemplazo ni verificación de referencias antes de borrar.
- Extracción de dimensiones de la imagen.
- Migración de los archivos que ya estén en la raíz del bucket sin prefijo.

## Consideraciones para el CRUD de cada sección

La action de subida solo devuelve `path` y `publicUrl`. Cada CRUD es responsable de validar, persistir y resolver los borrados. Las claves válidas de sección son `hero`, `activities`, `membership`, `news`, `sponsors` y `site`; están definidas en un único lugar (`src/features/content/utils/section-keys.ts`).

### Concurrencia al guardar secciones

Las escrituras sobre `site_configurations.sections` usan la columna `revision` como control de concurrencia optimista. El panel lee `sections` y `revision` juntos; al guardar, la actualización exige que la revisión siga siendo la misma y la incrementa en 1. Cubre portada, asociarse, configuración del sitio, actividades y noticias.

Si dos personas editan al mismo tiempo, la segunda escritura no encuentra la revisión esperada: no sobrescribe el JSONB de la primera y muestra "Otro usuario guardó cambios; recargá y volvé a intentar." Hay que recargar la pantalla y volver a guardar.

La migración `supabase/migrations/20261130120000_add_sections_revision.sql` agrega la columna con default `0` y no cambia RLS ni grants. **Debe aplicarse antes de desplegar este código** con `pnpm dlx supabase db push`.

### Portada (edición)

La portada se guarda en `site_configurations.sections.hero` para el dominio de `SITE_DOMAIN ?? "localhost:3000"`. La action de `src/features/content/actions/hero.ts` valida los textos y los dos botones, delega en `services/hero.ts` y revalida `/` y `/admin/contenido/hero`. El editor permite cambiar bajada, título, énfasis, subtítulo, nota, botones y los textos del espacio de imagen pendiente. No hay subida de imagen: el modelo de `hero.media` solo define `label` y `detail`. Igual que el resto del panel, faltan los guards de sesión y rol.

### Asociarse (edición)

La sección Asociarse se guarda en `site_configurations.sections.membership`. La action de `src/features/content/actions/membership.ts` valida título, descripción, nota, CTA y bloques, delega en `services/membership.ts` y revalida `/` y `/admin/contenido/membership`. El editor permite editar los textos, el botón y los bloques informativos. La landing renderiza esos bloques debajo del texto principal. El formulario de WhatsApp mantiene el número actual y no persiste solicitudes. Faltan los guards de sesión y rol.

### Configuración del sitio (edición)

La configuración global se guarda en `site_configurations.sections.site`. La action de `src/features/content/actions/site.ts` valida metadatos, navegación, marca, header, menú móvil, footer y accesibilidad, delega en `services/site.ts` y revalida `/` con layout y `/admin/contenido/site`. El editor permite actualizar esos campos sin cambiar el esquema de datos. Faltan los guards de sesión y rol.

### Actividades (CRUD completo)

El contenido se guarda en `site_configurations.sections` bajo la clave `activities`, en la fila de `SITE_DOMAIN ?? "localhost:3000"`. Las Server Actions viven en `src/features/content/actions/activities.ts` y delegan la lógica en `services/activities.ts`.

- El cliente envía solo el `path` de la imagen; el servidor valida el formato y deriva el `publicUrl` con `getPublicUrl()`.
- Si la escritura en DB falla después de subir una imagen, se borra el archivo recién subido (`rollbackUpload`).
- Antes de borrar una imagen se recorren todos los JSONB de `site_configurations` y solo se elimina del bucket si ninguna otra sección o card la referencia.
- Si falla la consulta de referencias, no se borra nada: se prefiere un archivo huérfano antes que romper otra sección.
- Las actions ya revalidan `/` y `/admin/contenido/activities`.
- El editor de `/admin/contenido/activities` permite cargar, editar y borrar cards con imagen, días/horarios y CTA propio, además de editar los textos de la cabecera.
- La landing muestra la imagen, los horarios y el CTA de cada card; si una actividad no tiene imagen, sigue mostrando el placeholder.
- Falta conectar los guards de sesión: cada action y `ActivitiesEditor` tienen un `TODO(auth)` para `requireRole(["admin", "editor"])`.

Detalle del flujo en `src/features/content/services/activities.md` y del estado del editor en `src/features/content/components/admin/activities-editor.md`.

### Estado del CRUD de noticias

Las acciones de `src/features/content/actions/news.ts` crean, editan y eliminan noticias en `sections.news.items`, y revalidan `/` y `/admin/contenido/news`. La pantalla de `/admin/contenido/news` lista, crea, edita y elimina noticias, y permite subir o reemplazar la imagen con `ImageUploader`. La sección Novedades de la landing muestra las noticias publicadas, ordenadas de la más reciente a la más antigua, y conserva los placeholders cuando no hay ninguna.

No hay autenticación ni autorización (`requireSession()` / `requireRole()`): **el CRUD no es apto para producción** hasta que el equipo integre esos controles.

### CRUD de patrocinadores

Está en `/admin/patrocinadores` (el viejo `/admin/contenido/sponsors` redirige ahí). Permite crear, editar, ordenar, ocultar y eliminar patrocinadores.

- Campos: nombre, logo (archivo subido al bucket `media` con prefijo `sponsors/`), texto alternativo del logo, sitio web opcional, orden y estado visible/oculto.
- Los patrocinadores activos se muestran en la sección de la portada. Si no hay ninguno, se siguen mostrando los marcadores «Logo pendiente».
- La tabla `sponsors` y la vista pública `public_sponsors` se crean con la migración `supabase/migrations/20261127120000_create_sponsors.sql`. Aplicarla con `pnpm dlx supabase db push` antes de usar el CRUD.
- La limpieza de logos y la revalidación de la portada se documentan en `src/features/sponsors/README.md`.

**Pendiente:** el panel no tiene autenticación propia todavía, así que estas acciones no verifican sesión ni rol, igual que el resto del panel actual. La autorización se agrega en la Épica 7; no expongas el panel sin esa guarda.
