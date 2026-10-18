import { Type as t } from "@sinclair/typebox";
import { capitalize } from "../shared";

export const ServiceFields = {
  name: t
    .Transform(
      t.String({
        minLength: 4,
        maxLength: 256,
        error: "O nome deve conter entre 4 e 256 caracteres",
        examples: ["Corte degradê"],
      }),
    )
    .Decode(capitalize)
    .Encode((value) => value),

  description: t.String({
    minLength: 10,
    maxLength: 400,
    error: "A descrição deve conter entre 10 e 400 caracteres",
  }),

  durationMinutes: t.Integer({
    minimum: 1,
    maximum: 1440,
    error: "A duração deve ser um número inteiro entre 1 e 1440 minutos",
    description: "Duration in minutes",
  }),

  priceCents: t.Integer({
    minimum: 1,
    maximum: 1_000_000,
    error: "O preço deve ser um valor inteiro entre 1 e 1.000.000 centavos",
    description: "Price in cents",
  }),
};
