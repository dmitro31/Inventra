
import { Body, Controller, Post, Req, Res, UnauthorizedException, UseGuards, Get } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { Throttle } from "@nestjs/throttler"
import { AuthDto, LoginDto } from "./dto/create-auth.dto.js";
import type { FastifyReply, FastifyRequest } from 'fastify';
import '@fastify/cookie';
import { JwtAuthGuard } from "./guards/jwt-auth.guard.js";
import { AuthUser } from "./interfaces/auth-user.interface.js";



@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }



    @Throttle({ default: { limit: 5, ttl: 60000 } })
    @Post('register')
    register(@Body() dto: AuthDto) {
        return this.authService.register(dto)
    }

    @Throttle({ default: { limit: 5, ttl: 60000 } })
    @Post('login')
    async login(
        @Body() dto: LoginDto,
        @Res({ passthrough: true }) res: FastifyReply,
    ) {
        const result = await this.authService.login(dto)

        res.setCookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/auth',
            maxAge: 7 * 24 * 60 * 60
        })

        return {
            user: result.user,
            accessToken: result.accessToken
        }
    }

    @Post('refresh')
    async refresh(
        @Req() req: FastifyRequest,
        @Res({ passthrough: true }) res: FastifyReply
    ) {
        const cookie = req.cookies.refreshToken

        if (!cookie) {
            throw new UnauthorizedException('')
        }

        const result = await this.authService.refresh(cookie)

        res.setCookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/auth',
            maxAge: 7 * 24 * 60 * 60
        })

        return {
            accessToken: result.accessToken
        }
    }

    @Post('logout')
    async logout(
        @Req() req: FastifyRequest,
        @Res({ passthrough: true }) res: FastifyReply
    ) {
        const refreshToken = req.cookies.refreshToken

        if (refreshToken) {
            await this.authService.logout(refreshToken)
        }

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/auth'
        })

        return { message: 'Logged out successfully' }
    }
    @UseGuards(JwtAuthGuard)
    @Get('me')
    getMe(@Req() req: FastifyRequest) {
        return this.authService.getMe(req.user.userId)
    }

    @Post('logout-all')
    @UseGuards(JwtAuthGuard)
    async logoutAll(
        @Req() req: FastifyRequest,
        @Res({ passthrough: true }) res: FastifyReply
    ) {
        await this.authService.logoutAll(req.user.userId)

        res.clearCookie('refreshToken' , {
            httpOnly: true,
            secure: process.env.NODE_ENV == 'production',
            sameSite: 'lax',
            path: '/auth'
        })

        return {
            message: 'All sessions logged out successfully'
        }
    }

}