# Reglas de testeo con IA

> Versión 0.1 — borrador para revisión del equipo.
> Aplica a pruebas automáticas y a la verificación manual del sitio y del panel.

## 1. Principio base

**El humano define qué se prueba; la IA ayuda a escribirlo y ejecutarlo.**

Un test vale por el caso que cubre, no por la cantidad de líneas. La IA no decide qué es importante para el club: eso sale del criterio de aceptación de cada tarea.

> Vitest está configurado para pruebas unitarias y de servicios (`pnpm test`). Los flujos de auth con base de datos real todavía requieren QA de integración; Playwright queda pendiente.

## 2. De criterio de aceptación a test

Todo test nace de una condición verificable. Si la tarea no tiene criterio de aceptación claro, primero se escribe el criterio.

| Criterio de aceptación | Test que lo cubre |
| --- | --- |
| Un visitante ve la información de la disciplina. | Smoke/E2E de la home pública. |
| Un visitante puede contactar por WhatsApp. | Test de que el enlace apunta al número configurado. |
| Un admin puede iniciar sesión y editar una novedad. | E2E del flujo completo del panel. |
| Un login con credenciales válidas crea sesión; con inválidas devuelve error genérico. | Integración de login. |
| La sesión expira a las 12 h absolutas y no se refresca sola. | Integración de expiración con reloj fijo. |
| Cerrar sesión borra la sesión actual y limpia la cookie. | Integración/E2E de logout. |
| Los intentos fallidos de login están limitados. | Integración de rate limit. |
| Un usuario sin permisos no accede al panel. | Integración de autorización del lado del servidor. |
| Un editor no puede ejecutar acciones de administrador. | Integración de chequeo de rol. |
| Un formulario rechaza datos inválidos. | Unitarias de validación + integración del endpoint. |
| El contenido editado se refleja en el sitio público. | Integración o E2E de publicación. |

## 3. Qué testear en este proyecto

### Unitarias

- Autenticación: política de contraseñas, hash/verificación bcrypt, token de sesión, expiración, destino `next` y permisos por rol.
- Validaciones y utilidades (fechas, texto, formatos).
- Mappers entre persistencia y DTOs.
- Reglas de negocio puras.

### Integración

- Route Handlers o Server Actions: validación, autorización y respuesta.
- Repositorios contra una base de prueba.
- Casos de error: datos inválidos, sin sesión, sin permisos, recurso inexistente.
- **Auth:** verificación de contraseña contra el hash, comparación por hash del token de sesión, expiración a las 12 h, rate limit y chequeo de roles.

### End-to-end (los flujos que no pueden fallar)

1. Un visitante navega la home y llega al contacto por WhatsApp.
2. Un administrador inicia sesión.
3. Un administrador crea o edita contenido y lo publica.
4. Ese contenido aparece en el sitio público.
5. Un usuario sin permisos no puede entrar al panel: sin sesión redirige a login.
6. La sesión expira a las 12 h absolutas (reloj fijo o caso de borde) y ya no da acceso.
7. Cerrar sesión deja de dar acceso.
8. Un editor no puede ejecutar una acción exclusiva de admin.

### Lo que no se testea con automatización

- Estética y criterio visual (se revisa con el checklist de diseño).
- Contenido institucional correcto (lo valida el club).
- Usabilidad del manual del panel (se valida con una persona real usándolo).

## 4. Reglas para tests escritos con IA

- **Testear comportamiento, no implementación.** El test no debe romperse porque se renombró una función interna.
- **Un test, una razón de falla.** Nombres descriptivos: `rechaza_el_login_sin_permisos_de_admin`.
- **Debe fallar primero.** Antes de dar por bueno un test, verificar que falla por la razón correcta cuando el comportamiento no existe.
- **Sin sobre-mockeo.** Mockear solo lo externo (red, servicios, tiempo). Si se mockea todo, el test no prueba nada.
- **Deterministas.** Sin dependencias de hora real, orden aleatorio o red. Si se usa fecha, se fija.
- **Datos de prueba ficticios.** Nunca datos reales de socios, teléfonos ni credenciales.
- **Sin snapshots gigantes** que nadie revisa.
- **Nada de tests que siempre pasan** o que se saltean sin justificación.
- **La IA no "arregla" un test bajando la exigencia.** Si un test falla, se investiga el código o el criterio, no se relaja la aserción.

## 5. Cómo pedir tests a la IA

### Plantilla de pedido

```
Objetivo: cubrir [comportamiento] del módulo [X]
Contexto: leer docs/reglas-ia/03-testeo.md, [archivos] y el criterio de aceptación de la tarea
Casos obligatorios:
  - [caso feliz]
  - [caso inválido]
  - [caso sin permisos, si aplica]
Restricciones: comportamiento, no implementación; datos ficticios; deterministas
Validación: pnpm test (o el comando definido)
```

### Ejemplo malo

> "Escribí tests para todo el panel."

Problema: no define casos, prioridades ni criterios. Genera tests de relleno que dan falsa seguridad.

### Ejemplo bueno

> "Escribí tests de integración para la acción que publica una novedad. Casos: con sesión de admin válida publica y devuelve éxito; sin sesión devuelve no autorizado; con datos inválidos devuelve error de validación y no guarda. Leé docs/reglas-ia/03-testeo.md y el criterio de aceptación de la tarea."

## 6. QA manual del panel

Además de los tests, antes de entregar el panel se prueba a mano:

- Aplicar las migraciones y crear el primer admin usando el hash local; verificar que no hay registro público.
- Login correcto crea cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción; errores de credenciales y rate limit muestran el mismo mensaje.
- La sesión deja de ser válida a las 12 h absolutas, aunque haya navegación; logout revoca solo la sesión actual.
- Sin sesión, todas las rutas del panel redirigen a login; cada Server Action también rechaza solicitudes sin permiso.
- Un editor no puede ejecutar acciones exclusivas de admin.
- [ ] Si `visibility` todavía no existe en la configuración, las cinco secciones públicas se muestran como visibles.
- [ ] Ocultar cada sección desde su pantalla del panel la quita de la portada; mostrarla otra vez la restaura sin perder el contenido editado.
- [ ] Los enlaces del header y footer no apuntan a secciones ocultas; los CTA que apuntaban a una sección oculta llevan a Contacto.
- [ ] El dashboard muestra el estado guardado de cada sección y muestra «Estado no disponible» si no puede leer la configuración.
- [ ] Con dos pantallas abiertas, un cambio de visibilidad en una hace que una escritura con revisión vieja en la otra se rechace; al recargar, se puede reintentar sin perder cambios guardados.
- [ ] Si falla la lectura pública de la configuración, el sitio muestra el contenido fallback con las secciones visibles.
- [ ] Crear, editar y borrar elementos de Actividades, Novedades y Patrocinadores; recargar y verificar que el resultado persiste.
- [ ] Login con credenciales válidas y con credenciales inválidas (mensaje genérico).
- [ ] Recuperación por email: correo desconocido, rate limit, envío del enlace, vencimiento y uso único del token, política de contraseña y revocación de sesiones.
- [ ] Sesión expirada (12 h): el panel redirige a login y no permite operar.
- [ ] Rate limit: tras 5 intentos fallidos por email + IP en 15 minutos, el login se bloquea.
- [ ] Cookie de sesión con flags correctos (`HttpOnly`, `SameSite=Lax`, `Secure` en producción).
- [ ] Cerrar sesión: se borra la sesión actual y el botón "atrás" no vuelve a una pantalla autenticada.
- [ ] Un usuario sin permisos no ve ni accede a rutas restringidas.
- [ ] Crear, editar y publicar contenido; verificar el resultado en el sitio público.
- [ ] Estado vacío y estado con datos.
- [ ] Seleccionar una imagen muestra una vista previa local y no crea archivos en Storage hasta guardar.
- [ ] Cancelar o descartar la selección conserva la imagen guardada.
- [ ] Reemplazar la imagen en Hero, Actividades, Novedades, Patrocinadores y Marca; comprobar que la anterior se elimina solo después de guardar.
- [ ] Simular un error de guardado y comprobar que la imagen anterior sigue disponible y la carga nueva no queda almacenada.
- [ ] Rechazar archivos inválidos (tipo y tamaño); comprobar JPEG, PNG, WebP y AVIF.
- [ ] Mensajes de error claros y en español.
- [ ] Recargar la página sin perder el estado esperado.
- [ ] Uso completo desde el celular.
- [ ] Navegación solo con teclado.

## 7. Accesibilidad y responsive en la verificación

- [ ] Contraste AA en textos y botones.
- [ ] Foco visible y orden lógico de tabulación.
- [ ] Labels asociados a los campos.
- [ ] Errores anunciados y asociados al campo correspondiente.
- [ ] Imágenes con texto alternativo cuando aportan información.
- [ ] Sin scroll horizontal en 360 px.

## 8. Cobertura

La cobertura es una señal, no un objetivo. **Se prioriza por riesgo:**

1. Autenticación y seguridad del panel: login, sesión, expiración, logout, rate limit y permisos.
2. Publicación y edición de contenido.
3. Contacto por WhatsApp.
4. Resto del sitio.

Un 100 % de cobertura con tests triviales es peor que un 60 % que cubre los flujos críticos.

## 9. Errores típicos que hay que detectar

- Tests que pasan siempre o que no verifican nada.
- Tests acoplados a detalles internos que se rompen con cualquier refactor.
- Mockear la base, la sesión y la validación en el mismo test.
- Probar solo el caso feliz.
- Datos reales en fixtures.
- Tests que se saltean "temporalmente" y quedan así para siempre.
- Declarar una tarea terminada sin ejecutar la suite completa.
