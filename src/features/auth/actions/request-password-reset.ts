"use server";

import { headers } from "next/headers";
import { requestPasswordReset } from "@/features/auth/services/password-recovery";
import { AuthStorageError } from "@/features/auth/types/auth-storage-error";
import { PasswordResetDeliveryError } from "@/features/auth/types/password-reset-error";
import type { PasswordResetState } from "@/features/auth/types/password-reset";
import { getClientIp } from "@/features/auth/utils/auth-security";

const INITIAL_ERROR = "No se pudo completar la solicitud. Intentá nuevamente.";

export async function requestPasswordResetAction(
  _previousState: PasswordResetState,
  formData: FormData,
): Promise<PasswordResetState> {
  const rawEmail = formData.get("email");
  if (typeof rawEmail !== "string") {
    return { error: "Ingresá un correo válido.", success: null };
  }

  try {
    const result = await requestPasswordReset(
      rawEmail,
      getClientIp(await headers()),
    );

    switch (result) {
      case "invalid_email":
        return { error: "Ingresá un correo válido.", success: null };
      case "account_not_found":
        return {
          error: "No hay una cuenta asociada a ese correo.",
          success: null,
        };
      case "rate_limited":
        return {
          error: "Alcanzaste el límite de solicitudes. Esperá antes de volver a intentar.",
          success: null,
        };
      case "sent":
        return {
          error: null,
          success: "Te enviamos un enlace para cambiar la contraseña.",
        };
    }
  } catch (error) {
    if (
      error instanceof AuthStorageError ||
      error instanceof PasswordResetDeliveryError
    ) {
      return { error: INITIAL_ERROR, success: null };
    }
    throw error;
  }
}
