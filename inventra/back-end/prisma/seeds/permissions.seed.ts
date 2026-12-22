
import { PrismaClient } from '@prisma/client'

export async function seedPermissions(prisma: PrismaClient) {

    const permissions = [
        { code: 'organizations.read', description: 'View organization' },
        { code: 'organizations.update', description: 'Update organization' },
        { code: 'organizations.delete', description: 'Delete organization' },

        { code: 'members.read', description: 'View organization members' },
        { code: 'members.invite', description: 'Invite organization members' },
        { code: 'members.update_role', description: 'Change member roles' },
        { code: 'members.remove', description: 'Remove organization members' },

        { code: 'roles.read', description: 'View roles' },
        { code: 'roles.create', description: 'Create roles' },
        { code: 'roles.update', description: 'Update roles' },
        { code: 'roles.delete', description: 'Delete roles' },

        { code: 'warehouses.read', description: 'View warehouses' },
        { code: 'warehouses.create', description: 'Create warehouses' },
        { code: 'warehouses.update', description: 'Update warehouses' },
        { code: 'warehouses.delete', description: 'Delete warehouses' },

        { code: 'products.read', description: 'View products' },
        { code: 'products.create', description: 'Create products' },
        { code: 'products.update', description: 'Update products' },
        { code: 'products.delete', description: 'Delete products' },

        { code: 'inventory.read', description: 'View inventory' },
        { code: 'inventory.adjust', description: 'Adjust inventory balances' },
        { code: 'inventory.transfer', description: 'Transfer inventory' },
        { code: 'inventory.reserve', description: 'Reserve inventory' },

        { code: 'orders.read', description: 'View orders' },
        { code: 'orders.create', description: 'Create orders' },
        { code: 'orders.update', description: 'Update orders' },
        { code: 'orders.cancel', description: 'Cancel orders' },
    ]


        for (const permission of permissions) {
            await prisma.permission.upsert({
                where: {
                    code: permission.code,
                },
                update: {
                    description: permission.description,
                },
                create: permission,
            })
        }

        console.log(`Seeded ${permissions.length} permissions`)
    }
