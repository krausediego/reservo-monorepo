import { makeLogging, makeDatabase } from "@/infra";

import { ProfessionalsOverviewService, type IProfessionalsOverview } from ".";

export const makeProfessionalsOverviewService = (): IProfessionalsOverview => {
  return new ProfessionalsOverviewService(makeLogging(), makeDatabase());
};
