import { BadRequestException, Body, Controller, Post, Req, UseGuards , Get, Param, Patch , Res } from "@nestjs/common"
import { CreateOrganizationDto } from "./dto/create-organization.dto.js"
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js"
import type { FastifyRequest } from "fastify"
import { OrganizationService } from "./organization.service.js"
import type { FastifyReply } from "fastify/types/reply.js"
import { UpdateOrganizationDto } from "./dto/update-organization.js"

@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationController {
    constructor(
        private readonly organizationService: OrganizationService

    ) { }

    @Post()
    create(
        @Req() req: FastifyRequest,
        @Body() dto: CreateOrganizationDto
    ) {
        const user = req.user.userId
        return this.organizationService.create(dto , user)
    }

    @Get('')
    findAll(
        @Req() req: FastifyRequest
    ) {
        const user = req.user.userId

        return this.organizationService.findAll(user)
    }

    @Get('/:organizationId')
    find(
        @Param('organizationId') organizationId: string,
        @Req() req: FastifyRequest
    ) {
        return this.organizationService.findUniqueOrganization(organizationId , req.user.userId )
    }

    @Patch('/:organizationId')
    update(
        @Param('organizationId') organizationId: string,
        @Req() req: FastifyRequest,
        @Body() dto: UpdateOrganizationDto
    ) {

        const user = req.user.userId

        if (dto.name === undefined) {
            throw new BadRequestException("Organization name is required")
        }
        return this.organizationService.updateName(organizationId , dto.name , user)
    }
}
