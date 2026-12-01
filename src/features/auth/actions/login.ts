"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { authenticate } from "@/features/auth/services/login";
import { AuthStorageError } from "@/features/auth/types/auth-storage-error";
import type {
  CreatedSession,
  LoginState,
} from "@/features/auth/types/session";
import {
  getClientIp,
  getSessionDurationSeconds,
  sanitizeNextPath,
  SESSION_COOKIE_NAME,
} from "@/features/auth/utils/auth-security";

const INVALID_LOGIN_ERROR =
  "El correo o la contraseña no son válidos.";
const LOGIN_UNAVAILABLE_ERROR =
  "No se pudo completar el acceso. Intentá nuevamente.";

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  if (typeof rawEmail !== "string" || typeof rawPassword !== "string") {
    return { error: INVALID_LOGIN_ERROR };
  }

  let session: CreatedSession | null;
  try {
    session = await authenticate(
      rawEmail,
      rawPassword,
      getClientIp(await headers()),
    );
  } catch (error) {
    if (error instanceof AuthStorageError) {
      return { error: LOGIN_UNAVAILABLE_ERROR };
    }
    throw error;
  }

  if (!session) return { error: INVALID_LOGIN_ERROR };

  (await cookies()).set(SESSION_COOKIE_NAME, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: getSessionDurationSeconds(),
    expires: session.expiresAt,
  });

  redirect(sanitizeNextPath(formData.get("next")));
}
