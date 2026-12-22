import { Prisma } from "@prisma/client";

const adminExcludedPermissions = [
    'organizations.delete'
]


export default async function assignSystemRolePermissions(prisma: Prisma.TransactionClient, ownerRoleId: string, adminRoleId: string) {
    const permissions = await prisma.permission.findMany()

    const ownerPermissions = permissions.map(permission => ({
        roleId: ownerRoleId,
        permissionId: permission.id
    }))

    const adminPermissions = permissions
        .filter(permission => !adminExcludedPermissions.includes(permission.code))
        .map(permission => ({
            roleId: adminRoleId,
            permissionId: permission.id
        }))

    await Promise.all([
        prisma.rolePermission.createMany({
            data: ownerPermissions,
            skipDuplicates: true
        }),

        prisma.rolePermission.createMany({
            data: adminPermissions,
            skipDuplicates: true
        })
    ])

}