import { Module } from '@nestjs/common';
import { PrismaModule } from './core/database/prisma.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { OrganizationModule } from './modules/organizations/organization.module.js';
import { RoleModule } from './modules/roles/roles.module.js';


@Module({
  imports: [
    PrismaModule,
    AuthModule,
    OrganizationModule,
    RoleModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10
      }
    ])
  ],

  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ]
})
export class AppModule {}