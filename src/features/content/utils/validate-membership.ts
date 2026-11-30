import type { MembershipBlock } from "@/features/content/types/landing";
import type { MembershipSectionData } from "@/features/content/types/membership";
import {
  isRecord,
  readRequiredText,
  readText,
  validateCta,
  type FieldResult,
} from "@/features/content/utils/validate-section-fields";

function validateBlock(value: unknown, index: number): FieldResult<MembershipBlock> {
  if (!isRecord(value)) {
    return { ok: false, error: `Bloque ${index + 1}: datos incompletos.` };
  }
  const title = readRequiredText(value.title, `Bloque ${index + 1} · título`, 80);
  if (!title.ok) return title;
  const description = readRequiredText(
    value.description,
    `Bloque ${index + 1} · descripción`,
    180,
  );
  if (!description.ok) return description;
  return { ok: true, value: { title: title.value, description: description.value } };
}

function parseBlocks(value: unknown): FieldResult<MembershipBlock[]> {
  if (typeof value !== "string") return { ok: false, error: "No se recibieron los bloques." };
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return { ok: false, error: "Los bloques no tienen un formato válido." };
  }
  if (!Array.isArray(parsed)) return { ok: false, error: "Los bloques no tienen un formato válido." };
  if (parsed.length > 8) return { ok: false, error: "Podés cargar hasta 8 bloques." };

  const blocks: MembershipBlock[] = [];
  for (const [index, entry] of parsed.entries()) {
    const block = validateBlock(entry, index);
    if (!block.ok) return block;
    blocks.push(block.value);
  }
  return { ok: true, value: blocks };
}

export function validateMembershipSection(value: unknown): FieldResult<MembershipSectionData> {
  if (!isRecord(value)) {
    return { ok: false, error: "No se recibieron los datos de la sección." };
  }

  const title = readRequiredText(value.title, "Título", 120);
  if (!title.ok) return title;
  const description = readRequiredText(value.description, "Descripción", 300);
  if (!description.ok) return description;
  const note = readText(value.note ?? "", "Nota", 300);
  if (!note.ok) return note;
  const cta = validateCta(
    { href: value.ctaHref, label: value.ctaLabel },
    "Botón",
  );
  if (!cta.ok) return cta;
  const blocks = parseBlocks(value.blocks);
  if (!blocks.ok) return blocks;

  return {
    ok: true,
    value: {
      title: title.value,
      description: description.value,
      note: note.value,
      cta: cta.value,
      blocks: blocks.value,
    },
  };
}
