import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { minutesToTime, timeSlots, weekDayEnum } from "@/helpers";
import type { ICreateProfessionalSchema } from "@reservo/types";
import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";

export function CreateProfessionalStepThreeForm() {
  const form = useFormContext<ICreateProfessionalSchema.GetParams>();

  const { fields } = useFieldArray({
    control: form.control,
    name: "professionalAvailabilities",
  });

  return (
    <FieldGroup className="divide-y divide-border gap-0">
      {fields.map((item, index) => (
        <ProfessionalAvailabilityRow key={item.id} index={index} />
      ))}
    </FieldGroup>
  );
}

function ProfessionalAvailabilityRow({ index }: { index: number }) {
  const form = useFormContext<ICreateProfessionalSchema.GetParams>();

  const opened = useWatch({
    control: form.control,
    name: `professionalAvailabilities.${index}.opened`,
    exact: true,
  });

  return (
    <div className="flex w-full items-center justify-between gap-4 py-4">
      <Controller
        name={`professionalAvailabilities.${index}.opened`}
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} orientation="horizontal">
            <Switch
              id={`weekday_${index}`}
              name={field.name}
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-invalid={fieldState.invalid}
            />
            <FieldLabel>
              {weekDayEnum[index as keyof typeof weekDayEnum]}
            </FieldLabel>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {opened ? (
        <>
          <Controller
            name={`professionalAvailabilities.${index}.startMinutes`}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="w-auto">
                <Select
                  name={field.name}
                  value={String(field.value)}
                  onValueChange={(next) => {
                    field.onChange(Number(next));
                  }}
                >
                  <SelectTrigger
                    id={`startMinutes_${index}`}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Horário início">
                      {field.value != null
                        ? minutesToTime(field.value)
                        : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {timeSlots().map((time) => (
                      <SelectItem key={time.value} value={String(time.value)}>
                        {time.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <span>às</span>

          <Controller
            name={`professionalAvailabilities.${index}.endMinutes`}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="w-auto">
                <Select
                  name={field.name}
                  value={String(field.value)}
                  onValueChange={(next) => {
                    field.onChange(Number(next));
                  }}
                >
                  <SelectTrigger
                    id={`endMinutes_${index}`}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Horário fim">
                      {field.value != null
                        ? minutesToTime(field.value)
                        : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {timeSlots().map((time) => (
                      <SelectItem key={time.value} value={String(time.value)}>
                        {time.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </>
      ) : (
        <span className="text-muted-foreground">Folga</span>
      )}
    </div>
  );
}
