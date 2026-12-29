import { useQuery } from "@tanstack/react-query";
import { professionalsKeys } from "../professionals.keys";
import { professionalsOverviewApi } from "../api";

export function useProfessionalsOverviewQuery() {
  return useQuery({
    queryKey: professionalsKeys.overview(),
    queryFn: professionalsOverviewApi,
  });
}
