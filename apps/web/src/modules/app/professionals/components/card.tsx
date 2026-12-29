import type { Row } from "@tanstack/react-table";
import type { professionalsFeatures } from "./columns";
import type { IListProfessionalsSchema } from "@reservo/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, UserRound } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { ProfessionalsActions } from "./actions";
import { formatAvailability } from "@/helpers";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { CreateProfessionalDialog } from "./create-professional-dialog";

type ProfessionalsCardProps = {
  row: Row<
    typeof professionalsFeatures,
    IListProfessionalsSchema.GetResponse["data"][number]
  >;
};

export function ProfessionalsCard({ row }: ProfessionalsCardProps) {
  const item = row.original;

  const values = {
    Celular: item.professional.phone,
    Serviços: `${item.services[0].name} +${item.services.length - 1}`,
    Comissão: "50%",
    Atende: formatAvailability(row.original.availabilities, {
      short: true,
      onlyDays: true,
    }),
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Avatar size="xl">
            <AvatarImage src={item.professional.avatarUrl ?? undefined} />
            <AvatarFallback>
              <UserRound />
            </AvatarFallback>
          </Avatar>

          <div className="flex items-center gap-4">
            <div className="w-full min-w-0">
              <h2 className="text-lg font-medium">{item.professional.name}</h2>
              <p className="text-sm text-muted-foreground truncate">
                {item.professional.bio}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <Star className="size-4 text-yellow-500 fill-yellow-500" />
                <h4>{item.rating.ratingAvg}</h4>
                <p className="text-muted-foreground">
                  ({item.rating.reviewCount} avaliações)
                </p>
              </div>
            </div>
          </div>
        </div>

        <CardAction>
          <ProfessionalsActions item={item} />
        </CardAction>
      </CardHeader>

      <CardContent>
        {Object.entries(values).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between">
            <p>{key}:</p>
            <p>{value}</p>
          </div>
        ))}

        <Separator />

        <div className="flex items-center justify-between">
          <Badge
            variant={
              row.original.professional.isActive ? "success" : "destructive"
            }
          >
            {row.original.professional.isActive ? "Ativo" : "Inativo"}
          </Badge>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Editar</Button>
            </DialogTrigger>
            <DialogContent className="lg:min-w-3xl">
              <CreateProfessionalDialog item={item} />
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
