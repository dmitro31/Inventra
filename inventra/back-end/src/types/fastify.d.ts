import type { AuthUser } from '../modules/auth/interfaces/auth-user.interface.js';

declare module 'fastify' {
    interface FastifyRequest {
        user: AuthUser;
    }
}

export {};