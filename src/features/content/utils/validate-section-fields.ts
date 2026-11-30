import type { CtaLink } from "@/features/content/types/landing";

export type FieldResult<T> = { ok: true; value: T } | { ok: false; error: string };

const INTERNAL_HREF = /^(?:#[A-Za-z][A-Za-z0-9_-]*|\/(?!\/)[^\s<>\\]+)$/;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readText(value: unknown, label: string, max: number): FieldResult<string> {
  if (typeof value !== "string") return { ok: false, error: `${label}: ingresá un texto válido.` };
  const text = value.trim();
  if (text.length > max) return { ok: false, error: `${label}: no puede superar ${max} caracteres.` };
  return { ok: true, value: text };
}

export function readRequiredText(value: unknown, label: string, max: number): FieldResult<string> {
  const result = readText(value, label, max);
  if (!result.ok) return result;
  return result.value.length > 0 ? result : { ok: false, error: `${label} es obligatorio.` };
}

export function validateCta(value: unknown, label: string): FieldResult<CtaLink> {
  if (!isRecord(value)) return { ok: false, error: `${label}: datos incompletos.` };
  const href = readRequiredText(value.href, `${label} · destino`, 200);
  if (!href.ok) return href;
  if (!INTERNAL_HREF.test(href.value) || href.value.startsWith("//") || href.value.startsWith("/%2f") || SCHEME.test(href.value)) {
    return { ok: false, error: `${label} · destino: usá una ancla (#asociate) o una ruta interna (/contacto).` };
  }
  const text = readRequiredText(value.label, `${label} · texto`, 60);
  if (!text.ok) return text;
  return { ok: true, value: { href: href.value, label: text.value } };
}

export function readInteger(value: unknown, label: string, min: number, max: number): FieldResult<number> {
  const result = readRequiredText(value, label, 10);
  if (!result.ok) return result;
  const parsed = Number(result.value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    return { ok: false, error: `${label}: ingresá un entero entre ${min} y ${max}.` };
  }
  return { ok: true, value: parsed };
}
