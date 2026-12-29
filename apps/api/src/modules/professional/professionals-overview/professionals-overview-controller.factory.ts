import type { IController } from "@/modules/shared";

import { ProfessionalsOverviewController, makeProfessionalsOverviewService } from ".";

export const makeProfessionalsOverviewController = (): IController => {
  return new ProfessionalsOverviewController(makeProfessionalsOverviewService);
};
