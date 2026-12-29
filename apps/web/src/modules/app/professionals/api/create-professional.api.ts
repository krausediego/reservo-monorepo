import { clientAPI } from "@/lib/axios";
import type { ICreateProfessionalSchema } from "@reservo/types";

export async function createProfessionalApi(
  params: ICreateProfessionalSchema.GetParams,
): Promise<ICreateProfessionalSchema.GetResponse> {
  const formData = new FormData();

  const { servicesIds, professionalAvailabilities, ...rest } = params;

  for (const [key, value] of Object.entries(rest)) {
    if (value == null) continue;
    formData.append(key, value);
  }

  formData.append("servicesIds", JSON.stringify(servicesIds));

  formData.append(
    "professionalAvailabilities",
    JSON.stringify(professionalAvailabilities),
  );

  const { data } = await clientAPI.post<ICreateProfessionalSchema.GetResponse>(
    "/professional",
    formData,
  );

  return data;
}
