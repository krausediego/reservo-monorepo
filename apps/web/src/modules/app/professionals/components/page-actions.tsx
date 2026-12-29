import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutGrid, List, UserPlus } from "lucide-react";
import { CreateProfessionalDialog } from "./create-professional-dialog";

export function ProfessionalsPageActions() {
  return (
    <div className="flex items-center gap-4">
      <TabsList>
        <TabsTrigger value="list">
          <List />
        </TabsTrigger>
        <TabsTrigger value="card">
          <LayoutGrid />
        </TabsTrigger>
      </TabsList>

      <Separator orientation="vertical" />

      <Dialog>
        <DialogTrigger asChild>
          <Button>
            <UserPlus />
            Adicionar profissional
          </Button>
        </DialogTrigger>

        <DialogContent className="lg:min-w-3xl">
          <CreateProfessionalDialog />
        </DialogContent>
      </Dialog>
    </div>
  );
}
