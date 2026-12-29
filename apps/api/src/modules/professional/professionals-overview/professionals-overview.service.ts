import { setTraceId, setDatabaseContext } from "@/helpers";
import type { ILoggingManager, IDatabase } from "@/infra";
import { BaseDatabaseService } from "@/modules/shared";

import type { ProfessionalsOverview, IProfessionalsOverview } from ".";

export class ProfessionalsOverviewService
  extends BaseDatabaseService
  implements IProfessionalsOverview
{
  constructor(
    protected readonly logger: ILoggingManager,
    protected readonly database: IDatabase,
  ) {
    super(logger, database);
  }

  @setTraceId
  @setDatabaseContext
  async run(
    params: ProfessionalsOverview.Params,
  ): Promise<ProfessionalsOverview.Response> {
    this.log("info", "Starting process professionals-overview");

    const establishment = await this.db.establishments.findFirstOrThrow({
      select: {
        timezone: true,
      },
      where: {
        organizationId: params.organizationId,
        isActive: true,
      },
    });

    const tz = establishment.timezone;

    const groups = await this.db.professionals.groupBy({
      by: ["isActive"],
      _count: { _all: true },
    });

    let totalActiveProfessionals = 0;
    let totalInactiveProfessionals = 0;

    for (const group of groups) {
      if (group.isActive) {
        totalActiveProfessionals = group._count._all;
      } else {
        totalInactiveProfessionals = group._count._all;
      }
    }

    const totalProfessionals =
      totalActiveProfessionals + totalInactiveProfessionals;

    return {
      totalProfessionals,
      totalActiveProfessionals,
      totalInactiveProfessionals,
    };
  }
}
