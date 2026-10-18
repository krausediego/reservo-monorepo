import { Type as t } from "@sinclair/typebox";
import { Id } from "../shared";
import { ServiceModels } from "./models";
import { ServiceFields } from "./fields";

export const ServiceSchemas = {
  // [PARAMS]
  idParams: t.Object({
    id: Id("O ID do serviço é obrigatório"),
  }),
  // [CREATE]
  createBody: t.Object({
    name: ServiceFields.name,
    categoryId: Id("A categoria é obrigatória"),
    description: ServiceFields.description,
    professionals: t.Array(Id("O profissional é obrigatório"), {
      minItems: 1,
      error: "Deve haver ao menos 1 profissional habilitado para o serviço",
    }),
    durationMinutes: ServiceFields.durationMinutes,
    priceCents: ServiceFields.priceCents,
    isActive: t.Optional(
      t.Boolean({ error: "O status do serviço está inválido" }),
    ),
  }),
  // [UPDATE]
  updateBody: t.Object({
    name: ServiceFields.name,
    categoryId: Id("A categoria é obrigatória"),
    description: ServiceFields.description,
    durationMinutes: ServiceFields.durationMinutes,
    priceCents: ServiceFields.priceCents,
    isActive: t.Boolean({ error: "O status do serviço está inválido" }),
  }),
  // [RESPONSE]
  serviceResponse: t.Object({ service: ServiceModels.service }),
  overviewResponse: ServiceModels.overviewResponse,
};

export type CreateServiceBody = typeof ServiceSchemas.createBody.static;
export type UpdateServiceBody = typeof ServiceSchemas.updateBody.static;
