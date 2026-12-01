import Link from "next/link";
import { RequestPasswordResetForm } from "@/features/auth/components/request-password-reset-form";

export const metadata = {
  title: "Recuperar contraseña | Panel de administración",
  robots: { index: false, follow: false },
};

export default function RequestPasswordResetPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <header className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Recuperar contraseña
          </h1>
          <p className="mt-2 text-sm text-muted">
            Ingresá el correo de tu cuenta y te enviaremos un enlace para cambiarla.
          </p>
        </header>
        <RequestPasswordResetForm />
        <p className="text-center text-xs text-muted">
          <Link href="/" className="underline underline-offset-4">
            Volver al sitio
          </Link>
        </p>
      </div>
    </main>
  );
}
