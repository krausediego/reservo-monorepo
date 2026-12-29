import { z } from "zod";

import { professionalsOverviewResponseSchema } from "@reservo/schemas";

export namespace IProfessionalsOverviewSchema {
  export type GetResponse = z.infer<typeof professionalsOverviewResponseSchema>;
}
