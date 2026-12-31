import { clientAPI } from "@/lib/axios";
import type { IUpdateProfessionalSchema } from "@reservo/types";

export async function updateProfessionalApi(
  params: IUpdateProfessionalSchema.GetParams,
): Promise<IUpdateProfessionalSchema.GetResponse> {
  const formData = new FormData();

  const { id, servicesIds, professionalAvailabilities, isActive, ...rest } =
    params;

  for (const [key, value] of Object.entries(rest)) {
    if (value == null) continue;
    formData.append(key, value);
  }

  formData.append("servicesIds", JSON.stringify(servicesIds));
  formData.append("isActive", JSON.stringify(isActive));
  formData.append(
    "professionalAvailabilities",
    JSON.stringify(professionalAvailabilities),
  );

  const { data } = await clientAPI.put<IUpdateProfessionalSchema.GetResponse>(
    `/professional/${id}`,
    formData,
  );

  return data;
}
