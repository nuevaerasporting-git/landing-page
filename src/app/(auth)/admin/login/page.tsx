import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentSession } from "@/features/auth/services/session";
import { sanitizeNextPath } from "@/features/auth/utils/auth-security";

interface LoginPageProps {
  searchParams: Promise<{
    next?: string | string[];
    passwordReset?: string;
  }>;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const [{ next, passwordReset }, session] = await Promise.all([
    searchParams,
    getCurrentSession(),
  ]);
  const nextPath = sanitizeNextPath(next);

  if (session) redirect(nextPath);

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <header className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-brand text-base font-extrabold text-white">
            NE
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
            Panel de administración
          </h1>
          <p className="mt-2 text-sm text-muted">
            Ingresá con tu cuenta para continuar.
          </p>
        </header>
        {passwordReset === "1" ? (
          <p
            role="status"
            className="rounded-md border border-line bg-white p-3 text-center text-sm font-semibold text-ink"
          >
            La contraseña se actualizó. Ingresá con tu nueva contraseña.
          </p>
        ) : null}
        <LoginForm nextPath={nextPath} />
      </div>
    </main>
  );
}

function LoginFallback() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-screen items-center justify-center bg-surface px-4 py-10"
    >
      <p role="status" className="text-sm text-muted">
        Cargando acceso…
      </p>
    </main>
  );
}
