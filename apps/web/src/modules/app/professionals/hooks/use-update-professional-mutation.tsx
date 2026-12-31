import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfessionalApi } from "../api";
import { toast } from "sonner";
import { professionalsKeys } from "../professionals.keys";

export function useUpdateProfessionalMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfessionalApi,
    onSuccess: () => {
      toast.success("Profissional editado com sucesso!");

      queryClient.invalidateQueries({ queryKey: professionalsKeys.all() });
    },
    onError: ({ message }) => {
      toast.error(message);
    },
  });
}
