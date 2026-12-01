"use server";

import { resetPassword } from "@/features/auth/services/password-recovery";
import { AuthStorageError } from "@/features/auth/types/auth-storage-error";
import type { PasswordResetState } from "@/features/auth/types/password-reset";

export async function resetPasswordAction(
  _previousState: PasswordResetState,
  formData: FormData,
): Promise<PasswordResetState> {
  const token = formData.get("token");
  const password = formData.get("password");
  const confirmation = formData.get("passwordConfirmation");

  if (
    typeof token !== "string" ||
    typeof password !== "string" ||
    typeof confirmation !== "string"
  ) {
    return { error: "El enlace no es válido. Solicitá uno nuevo.", success: null };
  }

  try {
    const result = await resetPassword(token, password, confirmation);
    switch (result) {
      case "invalid_token":
        return {
          error: "El enlace venció o ya fue utilizado. Solicitá uno nuevo.",
          success: null,
        };
      case "invalid_password":
        return {
          error: "Usá al menos 12 caracteres y no más de 72 bytes UTF-8.",
          success: null,
        };
      case "password_mismatch":
        return { error: "Las contraseñas no coinciden.", success: null };
      case "updated":
        return {
          error: null,
          success: "La contraseña se actualizó. Ya podés iniciar sesión.",
        };
    }
  } catch (error) {
    if (error instanceof AuthStorageError) {
      return {
        error: "No se pudo actualizar la contraseña. Intentá nuevamente.",
        success: null,
      };
    }
    throw error;
  }
}
