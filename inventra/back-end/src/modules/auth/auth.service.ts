import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";

import { Prisma } from "@prisma/client";

import { PrismaService } from "../../core/database/prisma.service.js";
import { PasswordService } from "./service/password.service.js";
import { TokenService } from "./service/token.service.js";

import { AuthDto, LoginDto } from "./dto/create-auth.dto.js";

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly passwordService: PasswordService,
        private readonly tokenService: TokenService


    ) { }

    private handlePrismaError(error: unknown): never {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
        ) {
            throw new ConflictException('User with this email already exists')
        }
        throw error
    }

    async register(dto: AuthDto) {
        try {
            const existingUser = await this.prisma.user.findUnique({
                where: {
                    email: dto.email
                }
            })
            if (existingUser) {
                throw new ConflictException('User with this email already exists')
            }

            const hashedPassword = await this.passwordService.hash(dto.password)

            const user = await this.prisma.user.create({
                data: {
                    email: dto.email,
                    name: dto.name,
                    password: hashedPassword
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true
                }
            })

            return user
        }
        catch (error) {
            this.handlePrismaError(error)
        }
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            },
        })

        if (!user) {
            throw new UnauthorizedException('Invalid email or password')
        }

        if (!user.password) {
            throw new UnauthorizedException('Invalid email or password')
        }

        const isPasswordValid = await this.passwordService.compare(
            dto.password,
            user.password
        )

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const refreshToken = this.tokenService.generateRefreshToken()

        const refreshTokenHash = this.tokenService.hashRefreshToken(refreshToken)
        const tokenHash = this.tokenService.hashRefreshToken(refreshToken)

        const accessToken = await this.tokenService.generateAccessToken(user.id)

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        await this.prisma.$transaction(async (tx) => {
            await tx.authSession.create({
                data: {
                    userId: user.id,
                    expiresAt,
                    refreshTokens: {
                        create: {
                            tokenHash,
                            expiresAt
                        }
                    }
                },

            })
        })

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            },
            refreshToken,
            accessToken
        }
    }


    async refresh(refreshToken: string) {
        const storedHash = await this.prisma.authRefreshToken.findUnique({
            where: {
                tokenHash: this.tokenService.hashRefreshToken(refreshToken)
            },
            include: {
                session: true
            }
        })

        if (!storedHash) {
            throw new UnauthorizedException('Invalid refresh token')
        }

        if (storedHash.usedAt !== null) {
            await this.prisma.authSession.updateMany({
                where: {
                    id: storedHash.sessionId,
                    revokedAt: null
                },
                data: {
                    revokedAt: new Date()
                }
            })

            throw new UnauthorizedException('Refresh token reuse detected')
        }

        if (
            storedHash.revokedAt !== null ||
            storedHash.expiresAt <= new Date() ||
            storedHash.session.revokedAt !== null ||
            storedHash.session.expiresAt <= new Date()
        ) {
            throw new UnauthorizedException('Invalid refresh token')
        }

        const newRefreshToken = this.tokenService.generateRefreshToken()
        const newRefreshTokenHash = this.tokenService.hashRefreshToken(newRefreshToken)

        const accessToken = await this.tokenService.generateAccessToken(storedHash.session.userId)

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        const result = await this.prisma.$transaction(async (tx) => {
            const now = new Date()

            const updateToken = await tx.authRefreshToken.updateMany({
                where: {
                    id: storedHash.id,
                    usedAt: null,
                    revokedAt: null,
                    expiresAt: { gt: now }
                },
                data: {
                    usedAt: now
                }
            })

            if (updateToken.count === 0) {
                return { rotated: false as const }
            }

            await tx.authRefreshToken.create({
                data: {
                    sessionId: storedHash.sessionId,
                    tokenHash: newRefreshTokenHash,
                    expiresAt
                }
            })

            return {
                rotated: true as const,
                refreshToken: newRefreshToken,
                accessToken
            }
        })

        if (!result.rotated) {
            const latestToken = await this.prisma.authRefreshToken.findUnique({
                where: {
                    id: storedHash.id
                },
                select: {
                    usedAt: true
                }
            })

            if (latestToken && latestToken.usedAt !== null) {
                await this.prisma.authSession.updateMany({
                    where: {
                        id: storedHash.sessionId,
                        revokedAt: null
                    },
                    data: {
                        revokedAt: new Date()
                    }
                })

                throw new UnauthorizedException('Refresh token reuse detected')
            }

            throw new UnauthorizedException('Invalid refresh token')
        }

        return {
            refreshToken: result.refreshToken,
            accessToken: result.accessToken
        }
    }

    async logout(refreshToken: string) {
        const refreshTokenHash = this.tokenService.hashRefreshToken(refreshToken)

        await this.prisma.authSession.updateMany({
            where: {
                refreshTokenHash,
                revokedAt: null
            },
            data: {
                revokedAt: new Date(),
            }
        })
    }

    async getMe(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true
            }
        })

        if (!user) {
            throw new UnauthorizedException('User not found')
        }
        return user
    }

    async logoutAll(userId: string) {
        await this.prisma.authSession.updateMany({
            where: {
                userId,
                revokedAt: null,
                expiresAt: {
                    gt: new Date()
                }
            },
            data: {
                revokedAt: new Date()
            }
        })
    }


}


