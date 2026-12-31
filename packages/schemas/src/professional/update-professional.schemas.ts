import { z } from "zod";
import { fromJson } from "../helpers";
import { professionalSchema } from "./professional.schemas";
import {
  backCreateProfessionalSchema,
  createProfessionalSchema,
} from "./create-professional.schemas";

const isActiveSchema = z.boolean({ error: "O status é obrigatório" });

export const updateProfessionalSchema = z.object({
  params: z.object({
    id: z.cuid2({ error: "O ID é obrigatório" }),
  }),
  body: createProfessionalSchema.shape.body.extend({
    isActive: isActiveSchema,
  }),
});

export const backUpdateProfessionalSchema = updateProfessionalSchema.extend({
  body: backCreateProfessionalSchema.shape.body.extend({
    isActive: fromJson(isActiveSchema),
  }),
});

export const updateProfessionalResponseSchema = z.object({
  professional: professionalSchema,
});
