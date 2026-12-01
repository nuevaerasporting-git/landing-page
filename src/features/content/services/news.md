# Servicios de noticias

Esta capa orquesta el repositorio de `sections.news.items` y la limpieza de imágenes. No expone interfaz ni valida sesión.

## Lectura

- `getPublicNewsSection()` usa `getSiteSections()` y el cliente público de Supabase. No interviene el cliente con service role. Si RLS no permite leer la fila, devuelve `{ ok: false, error }` sin modificar permisos ni políticas.
- `getAdminNewsSection()` usa el cliente administrador y se reserva para operaciones del panel.

Ambas lecturas exigen que `news.items` sea una lista y que cada noticia tenga el formato esperado. Si `items` no existe, devuelven `[]`; si existe pero es incompatible, devuelven un error en lugar de descartar noticias.

La lectura pública ordena las noticias por `publishedAt` de la más reciente a la más antigua. La landing la consume directamente desde `public-news.ts`; si falla o no hay noticias, muestra los placeholders de siempre. La lectura del panel conserva el orden almacenado.

## Mutaciones

- `createNews()` valida, sube la imagen y persiste; si falla, hace rollback de la imagen recién subida.
- `updateNews()` lee el item anterior, valida, sube si hay una selección nueva y persiste. Limpia la imagen reemplazada solo si quedó sin referencias; si falla la escritura, revierte únicamente la carga nueva.
- `deleteNews()` lee el item, persiste el array sin él y limpia su imagen solo si quedó sin referencias.

La URL pública se deriva dentro de `public-news.ts` con el cliente público; `getNewsImagePublicUrl()` sigue siendo exclusivo de las respuestas admin.

## Imágenes

- La selección del archivo es local; no se crea un objeto en Storage hasta confirmar el formulario.
- El rollback y la limpieza siempre consultan referencias antes de borrar; si la consulta falla, se conserva el archivo.

Las Server Actions revalidan `/` y `/admin/contenido/news` cuando la mutación termina con `ok: true`.

## Acceso y pendientes

Las Server Actions verifican `requireRole(["admin", "editor"])` antes de ejecutar las mutaciones. Esta capa conserva la lógica de negocio y no valida sesiones por sí misma. La auditoría y el control de concurrencia sobre el read-modify-write del JSONB siguen pendientes.
