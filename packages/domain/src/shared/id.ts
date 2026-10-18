import { Type as t } from "@sinclair/typebox";

export const Id = (error: string) =>
  t.String({ pattern: "^[0-9a-z]+$", error, examples: ["cmvba98fd000f0p7s"] });
