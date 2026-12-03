import { z } from "zod";

const id = z.number().int().positive().max(2147483647);

function isSafeImageUrl(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("..") && !value.includes("\\")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const imageUrl = z.union([
  z.string().trim().min(1).max(500).refine(isSafeImageUrl, "Use um caminho do site (começando com /) ou uma URL http(s)"),
  z.literal(""),
  z.null(),
]).optional().transform((value) => (value === undefined ? undefined : value || null));

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Nome deve ter ao menos 2 caracteres").max(255),
  slug: z.string().trim().toLowerCase().max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug aceita apenas letras minúsculas, números e hífens")
    .optional(),
  description: z.string().trim().max(5000).nullable().optional()
    .transform((value) => (value === undefined ? undefined : value || null)),
  price: z.number()
    .min(0, "Preço não pode ser negativo")
    .max(99999999.99, "Preço muito alto")
    .refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-6, "Use no máximo 2 casas decimais"),
  imageUrl,
  productSituationId: id,
  productCategoryId: id,
}).strict();

export const updateProductSchema = createProductSchema.partial().strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "Informe ao menos um campo para atualizar" },
);
