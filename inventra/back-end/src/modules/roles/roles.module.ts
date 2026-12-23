import { Module } from "@nestjs/common";
import { RoleService } from "./roles.service.js";
import { RolesController } from "./roles.controller.js";

@Module({
    providers: [RoleService],
    controllers: [RolesController]
})

export class RoleModule {}