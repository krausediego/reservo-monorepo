import { AvatarUpload } from "@/components/ui/avatar-upload";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type {
  ICreateProfessionalSchema,
  IListProfessionalsSchema,
} from "@reservo/types";
import { Controller, useFormContext } from "react-hook-form";
import { useListUsersQuery } from "../../users/hooks";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { InputMask, memberRoleToText } from "@/helpers";
import { Skeleton } from "@/components/ui/skeleton";

type CreateProfessionalStepOneFormProps = {
  professional?: IListProfessionalsSchema.GetResponse["data"][number]["professional"];
};

export function CreateProfessionalStepOneForm({
  professional,
}: CreateProfessionalStepOneFormProps) {
  const form = useFormContext<ICreateProfessionalSchema.GetParams>();

  const masked = new InputMask();

  const { data: users, isLoading: isUsersLoading } = useListUsersQuery(
    {
      page: 1,
      limit: 100,
      orderBy: "desc",
      availableLinkProfessional: true,
    },
    {
      staleTime: 0,
      gcTime: 0,
    },
  );

  return (
    <FieldGroup className="grid grid-cols-2">
      <Controller
        name="avatar"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="col-span-2">
            <AvatarUpload
              defaultAvatar={professional?.avatarUrl ?? undefined}
              onFileChange={(e) => {
                if (e && e.file) {
                  field.onChange(e.file);
                }
              }}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        name="name"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="name">Nome completo</FieldLabel>
            <Input
              {...field}
              id="name"
              aria-invalid={fieldState.invalid}
              autoCapitalize="off"
              autoComplete="off"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        name="visibleName"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="visibleName">Nome na agenda</FieldLabel>
            <Input
              {...field}
              id="visibleName"
              aria-invalid={fieldState.invalid}
              autoCapitalize="off"
              autoComplete="off"
            />

            {fieldState.invalid ? (
              <FieldError errors={[fieldState.error]} />
            ) : (
              <FieldDescription>
                O cliente vê este nome ao agendar.
              </FieldDescription>
            )}
          </Field>
        )}
      />

      <Controller
        name="phone"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="phone">Celular</FieldLabel>
            <Input
              {...field}
              id="phone"
              aria-invalid={fieldState.invalid}
              value={field.value && masked.celPhone(field.value)}
              placeholder="(00) 00000-0000"
              autoCapitalize="off"
              autoComplete="off"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        name="type"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="type">Tipo de contrato</FieldLabel>
            <Select
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger id="type" aria-invalid={fieldState.invalid}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent position="popper">
                <SelectItem value="PARTNER">Profissional parceiro</SelectItem>
                <SelectItem value="INDIVIDUAL">CLT</SelectItem>
                <SelectItem value="LEGAL_ENTITY">Autônomo</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        name="bio"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="col-span-2">
            <FieldLabel htmlFor="bio">Bio</FieldLabel>
            <Textarea
              {...field}
              id="bio"
              aria-invalid={fieldState.invalid}
              placeholder={`Resumo sobre o profissional, semelhante a bio do instagram.\n(o cliente vê estas informações na hora de selecionar um profissional)`}
              autoCapitalize="off"
              autoComplete="off"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Separator className="col-span-2" />

      <div className="col-span-2">
        <FieldLegend>Usuário do sistema</FieldLegend>
        <FieldDescription>
          Só aparecem usuários que ainda não estão ligados a outro profissional.
        </FieldDescription>
      </div>

      <Controller
        name="memberId"
        control={form.control}
        render={({ field, fieldState }) => (
          <FieldSet className="col-span-2">
            <RadioGroup
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              aria-invalid={fieldState.invalid}
            >
              {professional && (
                <FieldLabel htmlFor={`member-id-${professional.memberId}`}>
                  <Field orientation="horizontal">
                    <RadioGroupItem
                      value={professional.memberId}
                      id={`member-id-${professional.memberId}`}
                      className="size-5"
                    />
                    <FieldContent>
                      <FieldTitle>Usuário vinculado</FieldTitle>
                      <FieldDescription>
                        {professional.user.email}
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                </FieldLabel>
              )}
              {!isUsersLoading ? (
                users?.data?.map(({ user, member }) => (
                  <FieldLabel key={user.id} htmlFor={`member-id-${member.id}`}>
                    <Field orientation="horizontal">
                      <div className="m-auto">
                        <RadioGroupItem
                          value={member.id}
                          id={`member-id-${member.id}`}
                          className="size-5"
                        />
                      </div>
                      <FieldContent>
                        <FieldTitle>{user.name}</FieldTitle>
                        <FieldDescription>{user.email}</FieldDescription>
                      </FieldContent>
                      <Badge className="m-auto">
                        {memberRoleToText[member.role]}
                      </Badge>
                    </Field>
                  </FieldLabel>
                ))
              ) : (
                <Skeleton className="w-full h-18" />
              )}
            </RadioGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        )}
      />
    </FieldGroup>
  );
}
