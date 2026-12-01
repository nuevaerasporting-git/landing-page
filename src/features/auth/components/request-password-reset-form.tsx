"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction } from "@/features/auth/actions/request-password-reset";

export function RequestPasswordResetForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    { error: null, success: null },
  );

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6"
    >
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
          autoComplete="email"
          required
          maxLength={254}
          className="mt-2 min-h-11 w-full rounded-md border border-line px-3 text-sm text-ink focus-visible:border-brand"
        />
      </div>
      {state.error ? (
        <p role="alert" className="rounded-md bg-surface p-3 text-sm font-semibold text-brand">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="rounded-md bg-surface p-3 text-sm font-semibold text-ink">
          {state.success}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviar enlace"}
      </button>
      <Link
        href="/admin/login"
        className="block min-h-11 py-3 text-center text-sm font-semibold text-brand underline underline-offset-4"
      >
        Volver al inicio de sesión
      </Link>
    </form>
  );
}
