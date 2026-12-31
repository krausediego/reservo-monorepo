import { z } from "zod";
import {
  professionalAvailabilitiesSchema,
  professionalSchema,
} from "./professional.schemas";
import { serviceSchema } from "../service";
import { fromJson } from "../helpers";
import { userSchema } from "../user";

export const servicesIdsSchema = z
  .array(z.cuid2({ error: "Formato inválido" }), {
    error: "Selecione pelo menos um serviço",
  })
  .min(1, { error: "Selecione pelo menos um serviço" });

const timeMinutesSchema = z
  .number()
  .int("Deve ser minutos inteiros")
  .min(0, "Fora do range do dia")
  .max(1439, "Fora do range do dia") // 23:59 = 1439
  .refine((m) => m % 15 === 0, "Deve ser múltiplo de 15 minutos");

const professionalHourSchema = z.object(
  {
    dayOfWeek: z
      .int({ error: "O dia da semana é obrigatório" })
      .min(0, { error: "O dia deve estar entre 0 e 6" })
      .max(6, { error: "O dia deve estar entre 0 e 6" }),
    startMinutes: timeMinutesSchema,
    endMinutes: timeMinutesSchema,
    opened: z.boolean(),
  },
  { error: "O horário de trabalho é obrigatório" },
);

export const professionalHoursArraySchema = z
  .array(professionalHourSchema)
  .min(7, { error: "Horário de trabalho em quantidade inválida" })
  .max(7, { error: "Horário de trabalho em quantidade inválida" })
  .refine(
    (hours) => {
      const days = hours.map((h) => h.dayOfWeek);
      return new Set(days).size === days.length;
    },
    { error: "Existem dias da semana duplicados" },
  )
  .refine(
    (hours) => {
      return hours.every((h) => {
        if (!h.opened) return true;

        return h.startMinutes < h.endMinutes;
      });
    },
    { error: "O horário de inicio deve ser anterior ao de fim" },
  );

export const createProfessionalSchema = z.object({
  body: z.object({
    name: z
      .string({ error: "O nome é obrigatório" })
      .min(4, { error: "O nome deve conter ao menos 4 caracteres" })
      .max(256, { error: "O nome deve conter no máximo 256 caracteres" })
      .regex(/^[a-zA-Z0-9À-ÿ\s]*$/, {
        error: "O nome não pode conter caracteres especiais",
      }),
    visibleName: z
      .string({ error: "O nome na agenda é obrigatório" })
      .min(4, { error: "O nome na agenda deve conter ao menos 4 caracteres" })
      .max(256, {
        error: "O nome na agenda deve conter no máximo 256 caracteres",
      })
      .regex(/^[a-zA-Z0-9À-ÿ\s]*$/, {
        error: "O nome na agenda não pode conter caracteres especiais",
      }),
    type: z.union(
      [
        z.literal("PARTNER"),
        z.literal("INDIVIDUAL"),
        z.literal("LEGAL_ENTITY"),
      ],
      { error: "O tipo de contrato é obrigatório" },
    ),
    phone: z
      .string({ error: "O celular é obrigatório" })
      .length(15, { error: "Celular inválido" }),
    memberId: z.cuid2({ error: "O usuário vinculado é obrigatório" }),
    bio: z
      .string({ error: "A bio é obrigatória" })
      .min(10, { error: "A bio deve conter ao menos 10 caracteres" })
      .max(1800, { error: "A bio está muito longa" }),
    servicesIds: servicesIdsSchema,
    professionalAvailabilities: professionalHoursArraySchema,
    avatar: z.instanceof(File).optional(),
  }),
});

export const backCreateProfessionalSchema = createProfessionalSchema.extend({
  body: createProfessionalSchema.shape.body.extend({
    servicesIds: fromJson(servicesIdsSchema),
    professionalAvailabilities: fromJson(professionalHoursArraySchema),
  }),
});

export const createProfessionalResponseSchema = z.object({
  professional: professionalSchema.extend({
    user: userSchema.pick({
      email: true,
      phoneNumber: true,
    }),
  }),
  availabilities: z.array(professionalAvailabilitiesSchema),
  services: z.array(serviceSchema.pick({ id: true, name: true })),
});
