import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { IListProfessionalsSchema } from "@reservo/types";
import { Trash2, Ellipsis, Pencil, Clock, PauseCircle } from "lucide-react";
import { useState } from "react";
import { useDeleteProfessionalMutation } from "../hooks";
import { CreateProfessionalDialog } from "./create-professional-dialog";

type ProfessionalsActionsProps = {
  item: IListProfessionalsSchema.GetResponse["data"][number];
};

export function ProfessionalsActions({ item }: ProfessionalsActionsProps) {
  const { professional } = item;
  const [editStep, setEditStep] = useState<1 | 3 | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const deleteProfessionalMutation = useDeleteProfessionalMutation();

  return (
    <>
      <div className="flex justify-end gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost">
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="min-w-52 space-y-1">
            <DropdownMenuItem onSelect={() => setEditStep(1)}>
              <Pencil />
              Editar
            </DropdownMenuItem>

            <DropdownMenuItem onSelect={() => setEditStep(3)}>
              <Clock />
              Alterar horários
            </DropdownMenuItem>

            <DropdownMenuItem>
              <PauseCircle />
              Inativar
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              onClick={() => setConfirmDeleteOpen(true)}
            >
              <Trash2 />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog
        open={editStep !== null}
        onOpenChange={(open) => {
          if (!open) setEditStep(null);
        }}
      >
        <DialogContent className="lg:min-w-3xl">
          <CreateProfessionalDialog item={item} initialStep={editStep ?? 1} />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Deseja excluir este profissional?"
        description="O profissional só pode ser excluído caso não possua agendamentos futuros vinculados a ele."
        confirmLabel="Excluir"
        isPending={deleteProfessionalMutation.isPending}
        onConfirm={() =>
          deleteProfessionalMutation.mutateAsync({ id: professional.id })
        }
      />
    </>
  );
}
