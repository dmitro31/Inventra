import { PrismaClient } from '@prisma/client'

const adminExcludedPermissions = [
    'organizations.delete'
]


export default class RolePermissionsSeed {

    async run(prisma: PrismaClient) {
        const organizations = await prisma.organization.findMany({
            include: {
                roles: {
                    where: {
                        code: {
                            in: ['OWNER', 'ADMIN']
                        }
                    }
                }
            }
        })

        const permissions = await prisma.permission.findMany(

        )

        for (const organization of organizations) {
            const ownerRole = organization.roles.find(
                role => role.code === "OWNER"
            )

            const adminRole = organization.roles.find(
                role => role.code === "ADMIN"
            )

            if (!ownerRole || !adminRole) {
                throw new Error(`System roles missing for organization ${organization.id}`)
            }

            const ownerPermissions = permissions.map(permission => ({
                roleId: ownerRole.id,
                permissionId: permission.id
            }))

            const adminPermissions = permissions
                .filter(permission => !adminExcludedPermissions.includes(permission.code))
                .map(permission => ({
                    roleId: adminRole.id,
                    permissionId: permission.id
                }))

            await prisma.$transaction([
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
    }


}