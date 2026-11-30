export const SECTIONS_CONFLICT_ERROR =
  "Otro usuario guardó cambios; recargá y volvé a intentar.";

export function isRevision(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}
