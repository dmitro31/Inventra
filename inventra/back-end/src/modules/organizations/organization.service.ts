import { PrismaService } from "../../core/database/prisma.service.js";
import { CreateOrganizationDto } from "./dto/create-organization.dto.js";
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import assignSystemRolePermissions from "../../common/permissions/assign-system-role-permissions.js";

@Injectable()
export class OrganizationService {
    constructor(
        private readonly prisma: PrismaService
    ) { }

    async create(dto: CreateOrganizationDto, userId: string) {
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true
            }
        })
        if (!user) {
            throw new NotFoundException('user not found')
        }
        const organization = await this.prisma.$transaction(async (tx) => {

            const organization = await tx.organization.create({
                data: {
                    name: dto.name,

                }
            })
            const ownerRole = await tx.role.create({
                data: {
                    organizationId: organization.id,
                    name: 'Owner',
                    isSystem: true,
                    code: 'OWNER'
                }
            })

            const adminRole = await tx.role.create({
                data: {
                    organizationId: organization.id,
                    name: 'Admin',
                    isSystem: true,
                    code: 'ADMIN'
                }
            })

            await tx.organizationMember.create({
                data: {
                    userId: userId,
                    organizationId: organization.id,
                    roleId: ownerRole.id,
                    isOwner: true
                }

            })

            await assignSystemRolePermissions(tx, ownerRole.id, adminRole.id)


            return organization

        })
        return organization
    }

    async findAll(userId: string) {
        const organizationAll = await this.prisma.organization.findMany({
            where: {
                organizationMembers: {
                    some: {
                        userId: userId
                    }
                }
            },

            select: {
                name: true,
                id: true
            }
        })

        return organizationAll

    }

    async findUniqueOrganization(organizationId: string, userId: string) {
        const organization = await this.prisma.organization.findFirst({
            where: {
                id: organizationId,
                organizationMembers: {
                    some: {
                        userId: userId
                    }
                }
            }
        })

        return organization
    }

    async updateName(organizationId: string, name: string, userId: string) {
        const member = await this.prisma.organizationMember.findFirst({
            where: {
                userId: userId,
                organizationId: organizationId,

            },
            include: {
                role: {
                    include: {
                        permissions: {
                            include: {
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

        if (!userPermissions.includes('organizations.update')) {
            throw new ForbiddenException('Insufficient permissions');
        }


        const update = await this.prisma.organization.update({
            where: {
                id: organizationId,
            },

            data: {
                name
            }
        })

        return update
    }
}
