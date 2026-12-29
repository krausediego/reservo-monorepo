import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import type { ICreateProfessionalSchema } from "@reservo/types";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useListServicesQuery } from "../../services/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { formatDuration } from "@/helpers";

export function CreateProfessionalStepTwoForm() {
  const form = useFormContext<ICreateProfessionalSchema.GetParams>();

  const { data: services, isLoading: isServicesLoading } = useListServicesQuery(
    {
      page: 1,
      limit: 100,
      orderBy: "desc",
      isActive: true,
    },
  );

  const values = useWatch({
    control: form.control,
  });

  const servicesSelectedLength = values.servicesIds?.length;

  return (
    <FieldGroup>
      <div>
        <FieldLegend>Serviços que realiza</FieldLegend>
        <FieldDescription>
          {servicesSelectedLength} selecionados
        </FieldDescription>
      </div>

      <Controller
        name="servicesIds"
        control={form.control}
        render={({ field, fieldState }) => (
          <FieldSet className="grid grid-cols-2 gap-2">
            {!isServicesLoading
              ? services?.data?.map((service) => (
                  <FieldLabel key={service.id} htmlFor={service.id}>
                    <Field orientation="horizontal">
                      <Checkbox
                        id={service.id}
                        checked={field.value.includes(service.id)}
                        onCheckedChange={(checked) => {
                          field.onChange(
                            checked === true
                              ? [...field.value, service.id]
                              : field.value.filter((id) => id !== service.id),
                          );
                        }}
                      />
                      <FieldContent>
                        <FieldTitle>{service.name}</FieldTitle>
                      </FieldContent>
                      <span>{formatDuration(service.durationMinutes)}</span>
                    </Field>
                  </FieldLabel>
                ))
              : Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="w-full h-8" />
                ))}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        )}
      />
    </FieldGroup>
  );
}
