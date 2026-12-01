import "server-only";
import { Resend } from "resend";
import { PasswordResetDeliveryError } from "@/features/auth/types/password-reset-error";

function invalidEmailConfiguration(): never {
  console.error("[auth] Password reset email configuration is invalid.");
  throw new PasswordResetDeliveryError();
}

function getResetUrl(token: string): string {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configuredUrl) return invalidEmailConfiguration();

  let baseUrl: URL;
  try {
    baseUrl = new URL(configuredUrl);
  } catch {
    return invalidEmailConfiguration();
  }

  if (
    !["http:", "https:"].includes(baseUrl.protocol) ||
    (process.env.NODE_ENV === "production" && baseUrl.protocol !== "https:") ||
    baseUrl.username ||
    baseUrl.password
  ) {
    return invalidEmailConfiguration();
  }

  const resetUrl = new URL("/admin/restablecer-contrasena", baseUrl.origin);
  resetUrl.searchParams.set("token", token);
  return resetUrl.toString();
}

export async function sendPasswordResetEmail(
  email: string,
  token: string,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;

  if (!apiKey || !from) {
    console.error("[auth] Password reset email configuration is missing.");
    throw new PasswordResetDeliveryError();
  }

  const resetUrl = getResetUrl(token);
  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      from,
      to: email,
      subject: "Recuperar contraseña del panel",
      html: `<p>Recibimos una solicitud para cambiar la contraseña del panel.</p><p><a href="${resetUrl}">Elegir una nueva contraseña</a></p><p>El enlace vence en 30 minutos y solo se puede usar una vez. Si no pediste este cambio, ignorá este correo.</p>`,
      text: `Recibimos una solicitud para cambiar la contraseña del panel.\n\nElegí una nueva contraseña: ${resetUrl}\n\nEl enlace vence en 30 minutos y solo se puede usar una vez. Si no pediste este cambio, ignorá este correo.`,
    });

    if (!error) return;
  } catch {
    console.error("[auth] Password reset email could not be sent.");
    throw new PasswordResetDeliveryError();
  }

  console.error("[auth] Password reset email could not be sent.");
  throw new PasswordResetDeliveryError();
}
