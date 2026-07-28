import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/client";
import { getEnv } from "./env";

const globalForDb = globalThis as unknown as { db: PrismaClient };

export const db =
  globalForDb.db ??
  (() => {
    const { DATABASE_URL } = getEnv();
    const adapter = new PrismaPg({ connectionString: DATABASE_URL });
    return new PrismaClient({ adapter });
  })();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
