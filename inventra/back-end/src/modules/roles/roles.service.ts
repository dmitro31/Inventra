import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../core/database/prisma.service.js";

@Injectable()
export class RoleService {
    constructor(
        private readonly prisma: PrismaService
    ) { }

    async create(userId: string, organizationId: string, name: string, permissions: string[]) {
        const member = await this.prisma.organizationMember.findFirst({
            where: {
                userId,
                organizationId
            },
            select: {
                role: {
                    select: {
                        permissions: {
                            select: {
                                permission: {
                                    select: {
                                        code: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        })

        if (!member) {
            throw new NotFoundException('Organization membership not found')
        }

        const userPermissions = member.role.permissions.map(
            item => item.permission.code
        )

        if (!userPermissions.includes('roles.create')) {
            throw new ForbiddenException('Insufficient permissions')
        }

        const requestedPermissions = await this.prisma.permission.findMany({
            where: {
                code: {
                    in: permissions
                }
            }
        })

        if (permissions.length !== requestedPermissions.length) {
            throw new BadRequestException('')
        }

        const canAssignPermissions = requestedPermissions.every(permission =>
            userPermissions.includes(permission.code)
        )

        if (!canAssignPermissions) {
            throw new ForbiddenException('')
        }

        const baseCode = `CUSTOM_${name
            .normalize('NFKC')
            .trim()
            .toUpperCase()
            .replace(/[^\p{L}\p{N}]+/gu, '_')
            .replace(/^_|_$/g, '')}`;

        let code = baseCode


        let suffix = 2;

        while (true) {
            const findRole = await this.prisma.role.findUnique({
                where: {
                    organizationId_code: {
                        organizationId,
                        code
                    }
                }
            })

            if (!findRole) {
                break
            }

            code = `${baseCode}_${suffix}`

            suffix++
        }

        return this.prisma.$transaction(async (tx) => {
            const role = await tx.role.create({
                data: {
                    organizationId,
                    code,
                    name,
                    isSystem: false
                },
            })

            await tx.rolePermission.createMany({
                data: requestedPermissions.map(permission => ({
                    roleId: role.id,
                    permissionId: permission.id
                }))

            })

            const createdRole = await tx.role.findUnique({
                where: {
                    id: role.id
                },
                include: {
                    permissions: {
                        include: {
                            permission: true
                        }
                    }
                }
            });



            return { createdRole}
        })

    }
}
