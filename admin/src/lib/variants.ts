import type { MenuItemVariant } from "../types";
import type { MenuItemVariantInput } from "../types/api";

export interface VariantDraft {
  /** Stable React key; equals id for saved variants */
  key: string;
  id?: string;
  name: string;
  price: string;
  isAvailable: boolean;
}

export const newVariantDraft = (): VariantDraft => ({
  key: crypto.randomUUID(),
  name: "",
  price: "",
  isAvailable: true,
});

export const toVariantDrafts = (variants: MenuItemVariant[] = []): VariantDraft[] =>
  [...variants]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((v) => ({
      key: v.id,
      id: v.id,
      name: v.name,
      price: String(v.price),
      isAvailable: v.isAvailable,
    }));

export function validateVariants(drafts: VariantDraft[]): string | undefined {
  const names = drafts.map((d) => d.name.trim().toLowerCase());
  if (names.some((name) => !name)) return "Every variant needs a name.";
  if (names.some((name) => name.length > 100)) return "Variant names must be 100 characters or less.";
  if (new Set(names).size !== names.length) return "Variant names must be unique.";
  if (drafts.some((d) => !(Number(d.price) > 0))) return "Every variant needs a price greater than 0.";
  return undefined;
}

export const toVariantPayload = (drafts: VariantDraft[]): MenuItemVariantInput[] =>
  drafts.map((draft, displayOrder) => ({
    id: draft.id,
    name: draft.name.trim(),
    price: Number(draft.price),
    isAvailable: draft.isAvailable,
    displayOrder,
  }));
