import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProfessionalApi } from "../api";
import { toast } from "sonner";
import type { IListProfessionalsSchema } from "@reservo/types";
import { professionalsKeys } from "../professionals.keys";

export function useCreateProfessionalMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProfessionalApi,
    onSuccess: () => {
      toast.success("Profissional criado com sucesso!");

      queryClient.resetQueries({ queryKey: professionalsKeys.all() });
    },
    onError: ({ message }) => {
      toast.error(message);
    },
  });
}
