import { z } from "zod";

import { professionalsOverviewSchema, professionalsOverviewResponseSchema } from "@reservo/schemas";

export namespace IProfessionalsOverviewSchema {
  export type GetParams  = z.infer<typeof professionalsOverviewSchema>["body"];
  export type GetResponse = z.infer<typeof professionalsOverviewResponseSchema>;
}
