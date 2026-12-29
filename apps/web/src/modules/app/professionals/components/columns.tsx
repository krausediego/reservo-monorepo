import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { IListProfessionalsSchema } from "@reservo/types";
import {
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
} from "@tanstack/react-table";
import { format } from "date-fns";
import { UserRound } from "lucide-react";
import { ProfessionalsActions } from "./actions";
import { formatAvailability } from "@/helpers";

export const professionalsFeatures = tableFeatures({
  rowSelectionFeature,
  rowSortingFeature,
  rowPaginationFeature,
  columnVisibilityFeature,
});

export const professionalsColumns: Array<
  ColumnDef<
    typeof professionalsFeatures,
    IListProfessionalsSchema.GetResponse["data"][number]
  >
> = [
  {
    accessorKey: "professional.name",
    header: "Profissional",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Avatar size="lg">
          <AvatarImage src={row.original.professional.avatarUrl ?? undefined} />
          <AvatarFallback>
            <UserRound className="size-4" />
          </AvatarFallback>
        </Avatar>
        <div className="space-y-0.5">
          <p className="font-medium">{row.original.professional.name}</p>
          <p className="text-muted-foreground text-xs">
            {row.original.professional.phone}
          </p>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "services",
    header: "Serviços",
    cell: ({ row }) => (
      <div className="space-y-0.5">
        <p>{row.original.services[0].name}</p>
        <p className="text-xs text-muted-foreground">
          {row.original.services.length > 1 && (
            <p>e mais {row.original.services.length - 1}</p>
          )}
        </p>
      </div>
    ),
  },
  {
    id: "availability",
    header: "Atende",
    cell: ({ row }) => (
      <p>
        {formatAvailability(row.original.availabilities, {
          short: true,
          onlyDays: true,
        })}
      </p>
    ),
  },
  {
    id: "commission",
    header: "Comissão",
    cell: "50%",
  },
  {
    accessorKey: "professional.isActive",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        variant={row.original.professional.isActive ? "success" : "destructive"}
      >
        {row.original.professional.isActive ? "Ativo" : "Inativo"}
      </Badge>
    ),
  },
  {
    accessorKey: "professional.createdAt",
    header: "Desde",
    cell: ({ row }) => (
      <p>{format(row.original.professional.createdAt, "dd/MM/yyyy")}</p>
    ),
  },
  {
    id: "actions",
    header: () => <p className="text-end"> Ações</p>,
    cell: ({ row }) => <ProfessionalsActions item={row.original} />,
  },
];
