"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordAction } from "@/features/auth/actions/reset-password";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, {
    error: null,
    success: null,
  });

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6"
    >
      <input type="hidden" name="token" value={token} />
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-ink"
        >
          Nueva contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
          className="mt-2 min-h-11 w-full rounded-md border border-line px-3 text-sm text-ink focus-visible:border-brand"
        />
      </div>
      <div>
        <label
          htmlFor="passwordConfirmation"
          className="block text-sm font-semibold text-ink"
        >
          Repetir contraseña
        </label>
        <input
          id="passwordConfirmation"
          name="passwordConfirmation"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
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
      {state.success ? (
        <Link
          href="/admin/login"
          className="block min-h-11 py-3 text-center text-sm font-semibold text-brand underline underline-offset-4"
        >
          Ir al inicio de sesión
        </Link>
      ) : (
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Actualizando…" : "Cambiar contraseña"}
        </button>
      )}
    </form>
  );
}
