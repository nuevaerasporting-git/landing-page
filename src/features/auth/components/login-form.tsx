"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/features/auth/actions/login";

interface LoginFormProps {
  nextPath: string;
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginAction, {
    error: null,
  });

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6"
    >
      <input type="hidden" name="next" value={nextPath} />
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-ink"
        >
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          className="mt-2 min-h-11 w-full rounded-md border border-line px-3 text-sm text-ink focus-visible:border-brand"
        />
      </div>
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-ink"
        >
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 min-h-11 w-full rounded-md border border-line px-3 text-sm text-ink focus-visible:border-brand"
        />
      </div>
      {state.error ? (
        <p
          role="alert"
          className="rounded-md border border-brand/30 bg-surface p-3 text-sm font-semibold text-brand"
        >
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
      <Link
        href="/admin/recuperar-contrasena"
        className="block min-h-11 py-3 text-center text-sm font-semibold text-brand underline underline-offset-4"
      >
        ¿Olvidaste tu contraseña?
      </Link>
    </form>
  );
}
