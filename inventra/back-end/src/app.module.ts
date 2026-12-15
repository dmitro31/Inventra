import { Module } from '@nestjs/common';
import { PrismaModule } from './core/database/prisma.module.js';

@Module({
  imports: [
    PrismaModule,
  ],
})
export class AppModule {}