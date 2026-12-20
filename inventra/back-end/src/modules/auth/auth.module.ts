import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt"
import { ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service.js";
import { TokenService } from "./service/token.service.js";
import { PasswordService } from "./service/password.service.js";
import { AuthController } from "./auth.controller.js";
import { PassportModule } from '@nestjs/passport';
import { JwtAuthGuard } from "./guards/jwt-auth.guard.js";
import { JwtStrategy } from "./strategies/jwt.strategies.js";

@Module({

    imports: [

        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
                signOptions: {
                    expiresIn: '15m'
                }
            })
        }),

        PassportModule
    ],

    providers:
        [
            AuthService,
            TokenService,
            PasswordService,
            JwtAuthGuard,
            JwtStrategy
        ],

    controllers: [AuthController]
})

export class AuthModule { }