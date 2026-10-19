import { setTraceId, setDatabaseContext } from "@/helpers";
import type { ILoggingManager, IDatabase } from "@/infra";
import { BaseDatabaseService } from "@/modules/shared";

import type { ProfessionalsOverview, IProfessionalsOverview } from ".";

export class ProfessionalsOverviewService extends BaseDatabaseService implements IProfessionalsOverview {
  constructor(
    protected readonly logger: ILoggingManager,
    protected readonly database: IDatabase
  ) {
    super(logger, database);
  }

  @setTraceId
  @setDatabaseContext
  async run(params: ProfessionalsOverview.Params): Promise<ProfessionalsOverview.Response> {
    this.log("info", "Starting process professionals-overview");

    return {};
  }
}
