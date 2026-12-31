import { setTraceId, setDatabaseContext } from "@/helpers";
import {
  type ILoggingManager,
  type IDatabase,
  NotFoundError,
  type IStorage,
  BadRequestError,
  ConflictError,
  ForbiddenError,
} from "@/infra";
import { BaseDatabaseService } from "@/modules/shared";

import type { UpdateProfessional, IUpdateProfessional } from ".";

export class UpdateProfessionalService
  extends BaseDatabaseService
  implements IUpdateProfessional
{
  constructor(
    protected readonly logger: ILoggingManager,
    protected readonly database: IDatabase,
    private readonly storage: IStorage,
  ) {
    super(logger, database);
  }

  @setTraceId
  @setDatabaseContext
  async run(
    params: UpdateProfessional.Params,
  ): Promise<UpdateProfessional.Response> {
    this.log("info", "Starting process update-professional");

    const hasProfessional = await this.db.professionals.findUnique({
      select: {
        id: true,
        memberId: true,
        avatarStorageKey: true,
      },
      where: {
        id: params.id,
        deleted: false,
      },
    });

    if (!hasProfessional) {
      this.log("warn", "Professional not found", {
        id: params.id,
      });
      throw new NotFoundError("Profissional não encontrado");
    }

    if (params.memberId !== hasProfessional.memberId) {
      const member = await this.db.members.findFirst({
        where: { id: params.memberId, organizationId: params.organizationId },
        select: { professionals: { select: { id: true } } },
      });

      if (!member) {
        throw new NotFoundError("Membro não encontrado");
      }
      if (member.professionals) {
        throw new ConflictError(
          "Este membro já está vinculado a outro profissional",
        );
      }
    }

    if (params.servicesIds.length < 1) {
      this.log("warn", "The professional must have at least 1 linked service");
      throw new ForbiddenError(
        "O profissional deve ter ao menos 1 serviço vinculado",
      );
    }

    const incomingIds = [...new Set(params.servicesIds)];

    const hasServices = await this.db.services.findMany({
      select: {
        id: true,
      },
      where: {
        id: { in: incomingIds },
        isActive: true,
        deleted: false,
      },
    });

    if (hasServices.length !== incomingIds.length) {
      this.log("warn", "One or more services not found");
      throw new NotFoundError("Um ou mais serviços não foram encontrados");
    }

    const currentProfessionalServices =
      await this.db.professionalServices.findMany({
        select: {
          serviceId: true,
        },
        where: {
          professionalId: hasProfessional.id,
        },
      });

    const currentIds = new Set(
      currentProfessionalServices.map((r) => r.serviceId),
    );
    const desiredIds = new Set(params.servicesIds);

    const toRemove = [...currentIds].filter((id) => !desiredIds.has(id));
    const toAdd = [...desiredIds].filter((id) => !currentIds.has(id));

    const avatarStorageKey = await this.uploadAvatar({
      image: params.avatar,
      professionalId: hasProfessional.id,
      organizationId: params.organizationId,
    });

    const updatedProfessional = await this.db
      .$transaction(async (tx) => {
        if (toRemove.length) {
          await tx.professionalServices.deleteMany({
            where: {
              professionalId: hasProfessional.id,
              serviceId: { in: toRemove },
            },
          });
        }

        if (toAdd.length) {
          await tx.professionalServices.createMany({
            data: toAdd.map((serviceId) => ({
              professionalId: hasProfessional.id,
              serviceId,
            })),
          });
        }

        const professional = await tx.professionals.update({
          data: {
            memberId: params.memberId,
            name: params.name,
            visibleName: params.visibleName,
            phone: params.phone,
            type: params.type,
            bio: params.bio,
            avatarStorageKey: avatarStorageKey ?? undefined,
            isActive: params.isActive,
          },
          where: {
            id: hasProfessional.id,
          },
        });

        for (const availability of params.professionalAvailabilities) {
          await tx.professionalAvailabilities.upsert({
            create: { ...availability, professionalId: professional.id },
            update: availability,
            where: {
              professionalId_dayOfWeek: {
                dayOfWeek: availability.dayOfWeek,
                professionalId: professional.id,
              },
            },
          });
        }

        return professional;
      })
      .catch(async (error: unknown) => {
        if (avatarStorageKey) {
          await this.storage.deleteByKey({ key: avatarStorageKey });
        }

        this.log("warn", "Error in update professional", {
          id: params.id,
          message: error instanceof Error ? error.message : String(error),
        });
        throw new BadRequestError(
          "Ocorreu um erro ao editar os dados do profissional",
        );
      });

    if (avatarStorageKey && hasProfessional.avatarStorageKey) {
      try {
        await this.storage.deleteByKey({
          key: hasProfessional.avatarStorageKey,
        });
      } catch (error) {
        this.log("error", "An error occurred in delete old avatar image", {
          oldAvatarImageKey: hasProfessional.avatarStorageKey,
          professionalId: params.id,
          newAvatarImageKey: avatarStorageKey,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }

    const avatarUrl = await this.getSignedUrl({
      key: updatedProfessional.avatarStorageKey,
    }).catch(() => null);

    return {
      professional: { ...updatedProfessional, avatarUrl },
    };
  }

  private async getSignedUrl(
    params: UpdateProfessional.GetSignedUrlParams,
  ): Promise<string | null> {
    if (!params.key) {
      return null;
    }

    return this.storage.getSignedUrl({ key: params.key });
  }

  private async uploadAvatar(
    params: UpdateProfessional.UploadImageParams,
  ): Promise<string | null> {
    if (!params.image) {
      return null;
    }

    const { key } = await this.storage.upload({
      organizationId: params.organizationId,
      context: "professionals",
      entityId: params.professionalId,
      fileName: `avatar_${Date.now()}.webp`,
      body: Buffer.from(await params.image.arrayBuffer()),
      contentType: params.image.type,
    });

    return key;
  }
}
