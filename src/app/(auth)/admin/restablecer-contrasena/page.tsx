import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { isPasswordResetTokenValid } from "@/features/auth/services/password-recovery";

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export const metadata: Metadata = {
  title: "Cambiar contraseña | Panel de administración",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordContent({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;
  const validToken =
    typeof token === "string" && (await isPasswordResetTokenValid(token));

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <header className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Cambiar contraseña
          </h1>
          <p className="mt-2 text-sm text-muted">
            {validToken
              ? "Elegí una contraseña nueva para tu cuenta."
              : "El enlace venció o ya fue utilizado."}
          </p>
        </header>
        {validToken && typeof token === "string" ? (
          <ResetPasswordForm token={token} />
        ) : (
          <div className="space-y-4 rounded-lg border border-line bg-white p-5 text-center">
            <Link
              href="/admin/recuperar-contrasena"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white"
            >
              Solicitar otro enlace
            </Link>
            <Link
              href="/admin/login"
              className="block min-h-11 py-3 text-sm font-semibold text-brand underline underline-offset-4"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

function ResetPasswordFallback() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-screen items-center justify-center bg-surface px-4 py-10"
    >
      <p role="status" className="text-sm text-muted">
        Verificando enlace…
      </p>
    </main>
  );
}
