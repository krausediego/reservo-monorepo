import { PrismaClient } from "generated/prisma/client";

import { makeLogging } from "@/infra/logging";
import { PrismaPg } from "@prisma/adapter-pg";

import { DatabaseEnv } from "../config";
import { IDatabase } from "./database.interface";
import { PrismaService } from "./prisma";

const adapter = new PrismaPg({
  connectionString: DatabaseEnv.connectionString,
});

export const basePrisma = new PrismaClient({ adapter });

export const makeDatabase = (): IDatabase => {
  return new PrismaService(makeLogging(), basePrisma, {
    skipTenant: new Set([
      "AuditLogs",
      "Users",
      "Organizations",
      "Establishments",
      "Members",
      "Invitations",
      "Sessions",
      "ServiceCategories",
    ]),
    skipAudit: new Set(["AuditLogs", "Invitations", "Members", "Sessions"]),
  });
};
