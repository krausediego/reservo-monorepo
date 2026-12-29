import { z } from "zod";

export const professionalsOverviewResponseSchema = z.object({
  totalProfessionals: z.number(),
  totalActiveProfessionals: z.number(),
  totalInactiveProfessionals: z.number(),
});
