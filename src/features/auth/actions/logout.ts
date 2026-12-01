"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { deleteSessionByTokenHash } from "@/features/auth/repositories/auth";
import {
  hashSessionToken,
  SESSION_COOKIE_NAME,
} from "@/features/auth/utils/auth-security";

export async function logoutAction(): Promise<never> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  try {
    if (token) {
      await deleteSessionByTokenHash(hashSessionToken(token));
    }
  } finally {
    cookieStore.delete(SESSION_COOKIE_NAME);
  }

  redirect("/admin/login");
}
