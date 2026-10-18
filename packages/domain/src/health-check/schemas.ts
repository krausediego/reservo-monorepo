import { Type as t } from "@sinclair/typebox";

export const HealthCheckSchemas = {
  response: t.Object({
    status: t.Union([t.Literal("ok"), t.Literal("error")]),
    database: t.Union([t.Literal("up"), t.Literal("down")]),
    uptime: t.Number({ description: "Seconds since the process went up" }),
    timestamp: t.String({ format: "date-time" }),
  }),
};

export type HealthCheckResponse = typeof HealthCheckSchemas.response.static;
