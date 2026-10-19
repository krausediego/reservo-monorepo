import { getHttpError, type Http, ok } from "@/infra";
import type { IController } from "@/modules/shared";
import type { IProfessionalsOverviewSchema } from "@reservo/types";

import type { IProfessionalsOverview } from ".";

type ProfessionalsOverviewHandler = () => IProfessionalsOverview;

export class ProfessionalsOverviewController implements IController {
  constructor(private readonly professionalsOverviewService: ProfessionalsOverviewHandler) {}

  async handle({ data, locals }: Http.IRequest<IProfessionalsOverviewSchema.GetParams>): Promise<Http.IResponse> {
    try {
      const content = await this.professionalsOverviewService().run({
        ...data,
        userId: locals.user.id,
        organizationId: locals.session.activeOrganizationId!,
        traceId: locals.traceId,
      });

      return ok({ ...content });
    } catch (error: any) {
      return getHttpError(error);
    }
  }
}
