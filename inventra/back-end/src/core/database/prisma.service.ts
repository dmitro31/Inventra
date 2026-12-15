import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly configService: ConfigService;
  constructor(
    configService: ConfigService
  ) {
    const connectionString = configService.getOrThrow<string>("DATABASE_URL")
  
    super({
      adapter: new PrismaPg({
        connectionString,
      }),
      log:
        configService.getOrThrow<string>("NODE_ENV") === 'development'
          ? ['query', 'warn', 'error']
          : ['error'],
    });

    this.configService = configService
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
