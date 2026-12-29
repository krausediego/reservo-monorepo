import { z } from "zod";
import { professionalSchema } from "./professional.schemas";
import { createProfessionalSchema } from "./create-professional.schemas";

const singleFileSchema = (maxSizeMb: number, fieldLabel: string) =>
  z
    .object({
      mimetype: z.enum(["image/jpeg", "image/png", "image/webp"], {
        error: `Formato de ${fieldLabel} inválido`,
      }),
      size: z.number().max(maxSizeMb * 1024 * 1024, {
        error: `${fieldLabel} deve ter no máximo ${maxSizeMb}MB`,
      }),
    })
    .optional();

export const updateProfessionalSchema = z.object({
  params: z.object({
    id: z.cuid2({ error: "O ID é obrigatório" }),
  }),
  body: createProfessionalSchema.shape.body.extend({
    isActive: z.boolean({ error: "O status é obrigatório" }),
  }),
});

export const updateProfessionalResponseSchema = z.object({
  professional: professionalSchema,
});
