import { z } from "zod";

export const professionalsOverviewResponseSchema = z.object({
  registered: z.object({
    total: z.number(),
    capacity: z.number(),
  }),
  activeToday: z.object({
    count: z.number(),
    ofActive: z.number(),
    percentOfActive: z.number(),
  }),
  away: z.object({
    count: z.number(),
    next: z.object({
      professionalName: z.string(),
      returnsAt,
    }),
  }),
});
