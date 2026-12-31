import { useState } from "react";
import {
  DialogCloseButton,
  DialogDescription,
  DialogFooter,
  DialogForm,
  DialogHeader,
  DialogSubmitButton,
  DialogTitle,
} from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProfessionalSchema } from "@reservo/schemas";
import type {
  ICreateProfessionalSchema,
  IListProfessionalsSchema,
} from "@reservo/types";
import { useForm, type FieldPath } from "react-hook-form";
import {
  useCreateProfessionalMutation,
  useUpdateProfessionalMutation,
} from "../hooks";
import { CreateProfessionalStepOneForm } from "./create-professional-step-one-form";
import { FormSteps } from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import { CreateProfessionalStepTwoForm } from "./create-professional-step-two-form";
import { CreateProfessionalStepThreeForm } from "./create-professional-step-three-form";
import { availabilitiesDefaultValues } from "@/helpers";

type FormData = ICreateProfessionalSchema.GetParams;

const stepFields = {
  1: ["name", "visibleName", "bio", "memberId", "phone", "type", "avatar"],
  2: ["servicesIds"],
  3: ["professionalAvailabilities"],
} satisfies Record<number, FieldPath<FormData>[]>;

type Step = keyof typeof stepFields;

type CreateProfessionalDialogProps = {
  item?: IListProfessionalsSchema.GetResponse["data"][number];
  initialStep?: Step;
};

export function CreateProfessionalDialog({
  item,
  initialStep = 1,
}: CreateProfessionalDialogProps) {
  const [step, setStep] = useState<Step>(initialStep);
  const professional = item?.professional;

  const form = useForm<FormData>({
    resolver: zodResolver(createProfessionalSchema.shape.body),
    mode: "onChange",
    shouldUnregister: false,
    defaultValues: {
      name: professional?.name ?? "",
      visibleName: professional?.visibleName ?? "",
      type: professional?.type ?? "PARTNER",
      phone: professional?.phone ?? "",
      bio: professional?.bio ?? "",
      memberId: professional?.memberId ?? "",
      servicesIds: item?.services.map(({ id }) => id) ?? [],
      professionalAvailabilities: availabilitiesDefaultValues.map((day) => {
        if (!item) return day;

        const availability = item.availabilities.find(
          (entry) => entry.dayOfWeek === day.dayOfWeek,
        );
        return {
          dayOfWeek: day.dayOfWeek,
          startMinutes: availability?.startMinutes ?? day.startMinutes,
          endMinutes: availability?.endMinutes ?? day.endMinutes,
          opened: availability?.opened ?? false,
        };
      }),
      avatar: undefined,
    },
  });

  const { mutateAsync: createProfessional } = useCreateProfessionalMutation();
  const { mutateAsync: updateProfessional } = useUpdateProfessionalMutation();

  const handleSubmit = (values: FormData) => {
    if (professional) {
      return updateProfessional({
        ...values,
        id: professional.id,
        isActive: professional.isActive,
      });
    }

    return createProfessional(values);
  };

  const isFirstStep = step === 1;
  const isLastStep = step === 3;

  const handleStepChange = async (nextStep: number) => {
    if (nextStep !== 1 && nextStep !== 2 && nextStep !== 3) {
      return;
    }

    if (nextStep > step) {
      if (nextStep !== step + 1) return;

      const isValid = await form.trigger(stepFields[step], {
        shouldFocus: true,
      });

      if (!isValid) return;
    }

    setStep(nextStep);
  };

  return (
    <DialogForm form={form} onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>
          {professional ? "Editar profissional" : "Novo profissional"}
        </DialogTitle>
        <DialogDescription>
          {professional?.name ??
            "Depois de salvar, o profissional já aparece na agenda."}
        </DialogDescription>
      </DialogHeader>

      <FormSteps
        steps={["Dados", "Serviços", "Horários"]}
        current={step}
        onStepChange={handleStepChange}
        className="mb-4"
      />

      {step === 1 && (
        <CreateProfessionalStepOneForm professional={professional} />
      )}
      {step === 2 && <CreateProfessionalStepTwoForm />}
      {step === 3 && <CreateProfessionalStepThreeForm />}

      <DialogFooter>
        {isFirstStep ? (
          <DialogCloseButton>Cancelar</DialogCloseButton>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => handleStepChange(step - 1)}
          >
            Voltar
          </Button>
        )}

        {isLastStep ? (
          <DialogSubmitButton>
            {professional ? "Salvar alterações" : "Cadastrar profissional"}
          </DialogSubmitButton>
        ) : (
          <Button type="button" onClick={() => handleStepChange(step + 1)}>
            Continuar
          </Button>
        )}
      </DialogFooter>
    </DialogForm>
  );
}
