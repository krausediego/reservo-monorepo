import type { IProfessionalsOverviewSchema } from "@reservo/types";

export interface IProfessionalsOverview {
  run(params: ProfessionalsOverview.Params): Promise<ProfessionalsOverview.Response>;
}

export namespace ProfessionalsOverview {
  export type Params = IProfessionalsOverviewSchema.GetParams & {
    userId: string;
    organizationId: string;
    traceId: string;
  };

  export type Response = IProfessionalsOverviewSchema.GetResponse;
}
