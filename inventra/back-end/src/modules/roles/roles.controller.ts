import { Body, Controller, Param, Post, Req, UseGuards } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import { CreateRoleDto } from "./dto/create-role.dto.js";
import { RoleService } from "./roles.service.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";


@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class RolesController {
    constructor(
        private readonly roleService: RoleService

    ) {}


    @Post(':organizationId/roles')
    create(
        @Req() req: FastifyRequest,
        @Param('organizationId') organizationId: string,
        @Body() dto: CreateRoleDto
    ) {
        const user = req.user.userId

        return this.roleService.create(user , organizationId , dto.name , dto.permissions)
    }

}