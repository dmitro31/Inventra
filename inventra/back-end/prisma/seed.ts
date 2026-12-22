import RolePermissionsSeed from "./seeds/role-permissions.seed.js";
import { seedPermissions } from "./seeds/permissions.seed.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient()

async function main() {

  try {
    await seedPermissions(prisma)
    await new RolePermissionsSeed().run(prisma)
  } catch (error) {
    console.error(error)
    process.exitCode = 1
  } finally {
    await prisma.$disconnect()
  }
}

main()