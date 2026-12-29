import { clientAPI } from "@/lib/axios";
import type { IProfessionalsOverviewSchema } from "@reservo/types";

export async function professionalsOverviewApi(): Promise<IProfessionalsOverviewSchema.GetResponse> {
  const { data } =
    await clientAPI.get<IProfessionalsOverviewSchema.GetResponse>(
      "/professionals-overview",
    );

  return data;
}
