import { Global, Module } from '@nestjs/common';

import { PrismaService } from './prisma.service.js';
import { AppConfigModule } from '../../config/config.module.js';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
  imports: [ AppConfigModule]
})
export class PrismaModule {}
