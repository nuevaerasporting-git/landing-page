# Autenticación del panel

La autenticación es propia y no usa Supabase Auth. Las credenciales y sesiones
se consultan desde el servidor; el navegador solo recibe la cookie
`silcom_session`.

## Acceso y autorización

- `/admin/login` permite iniciar sesión; no hay registro público.
- `/admin/recuperar-contrasena` solicita un enlace por email y
  `/admin/restablecer-contrasena` permite elegir una contraseña nueva.
- El layout del panel valida la sesión. Cada Server Action y cada componente
  servidor que carga datos privados vuelve a verificar el rol.
- Las acciones públicas de login y recuperación no requieren sesión; validan
  credenciales o tokens en el servidor y aplican límites de intentos.
- Los roles `admin` y `editor` pueden editar el contenido actual. Las rutas
  restringidas a un rol inexistente responden 404.
- La validación previa a la sesión usa el cliente de servicio para leer la
  cuenta, administrar sesiones, gestionar tokens de recuperación y llamar a las
  RPC de rate limit. Ningún dato de contenido se lee antes de autorizar.

## Contraseña y sesión

- bcrypt costo 12; mínimo 12 caracteres y máximo 72 bytes UTF-8.
- La cookie contiene un token aleatorio de 32 bytes en base64url. La base guarda
  solo su SHA-256.
- La sesión vence de forma absoluta a las 12 horas por defecto. No se renueva
  al navegar. `AUTH_SESSION_HOURS` permite configurar entre 1 y 24 horas.
- La cookie es `HttpOnly`, `SameSite=Lax`, `Path=/` y `Secure` en producción.
- El logout revoca solo la sesión del navegador actual.
- El cambio de contraseña invalida todas las sesiones y todos los enlaces
  pendientes.

## Rate limit

`reserve_login_attempt` serializa los intentos para cada par email/IP y permite
hasta cinco intentos fallidos en 15 minutos. Los intentos se reservan antes de
verificar la contraseña; uno exitoso se marca como tal. La RPC elimina intentos
de más de 30 días. Los errores de credenciales y de límite usan el mismo mensaje.

La app toma la IP del último valor válido de `x-forwarded-for` y, como fallback,
de `x-real-ip`. En producción, el proxy confiable debe establecer esos headers
y no conservar valores manipulables enviados por el cliente.

## Recuperación por correo

- Resend entrega los mensajes; la autenticación y los tokens siguen siendo
  propios y se guardan en Supabase.
- El token es aleatorio, se almacena solo como SHA-256, vence en 30 minutos y
  solo puede usarse una vez. Cada solicitud nueva invalida el enlace anterior.
- Se permiten hasta 3 solicitudes por email/IP cada 15 minutos y 10 cada 24
  horas.
- El formulario informa si el correo no corresponde a una cuenta activa. Esto
  revela si esa dirección está registrada; se aceptó para el panel de una sola
  cuenta.
- Para enviar, configurar `RESEND_API_KEY` y `AUTH_EMAIL_FROM` en el servidor.
  El dominio del remitente debe estar verificado en Resend. El enlace se arma
  desde `NEXT_PUBLIC_SITE_URL`, que en producción debe usar HTTPS.
- Al completar el cambio, se actualiza el hash bcrypt y se revocan todas las
  sesiones existentes.

## Crear el primer administrador

1. Aplicar las migraciones al proyecto Supabase correcto con
   `pnpm dlx supabase db push`.
2. Ejecutar `pnpm run auth:hash-password` en una terminal interactiva. La
   contraseña se ingresa sin eco y no se guarda en el repo.
3. Copiar el hash generado en este SQL y reemplazar los valores de ejemplo:

   ```sql
   insert into public.users (email, password_hash, full_name, role)
   values (
     lower(trim('admin@example.com')),
     '$2b$12$PEGAR_EL_HASH_GENERADO',
     'Administrador',
     'admin'
   );
   ```

El hash es un verificador sensible: no lo publiques ni lo agregues al repo.
