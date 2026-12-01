export const SECTIONS_CONFLICT_ERROR =
  "Otro usuario guardó cambios; recargá y volvé a intentar.";

export const SECTIONS_REVISION_ERROR =
  "No se pudo verificar la versión de la sección. Recargá la página e intentá de nuevo.";

export function isRevision(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function readExpectedRevision(input: unknown): number | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = (input as Record<string, unknown>).expectedRevision;
  if (typeof raw === "number") return isRevision(raw) ? raw : null;
  if (typeof raw !== "string" || raw.trim() === "") return null;
  const parsed = Number(raw);
  return isRevision(parsed) ? parsed : null;
}
