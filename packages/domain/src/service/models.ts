import { Type as t } from "@sinclair/typebox";

export const ServiceModels = {
  service: t.Object({
    id: t.String(),
    organizationId: t.String(),
    categoryId: t.String(),
    name: t.String(),
    description: t.String(),
    durationMinutes: t.Integer(),
    priceCents: t.Integer(),
    isActive: t.Boolean(),
    createdAt: t.Date(),
    updatedAt: t.Date(),
  }),

  overviewResponse: t.Object({
    totalServices: t.Integer(),
    totalActiveServices: t.Integer(),
    totalInactiveServices: t.Integer(),
    avgDuration: t.Integer({ description: "Average in minutes" }),
    avgPrice: t.Integer({ description: "Average in cents" }),
  }),
};
