import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { randomBytes , createHash } from "node:crypto";

@Injectable()
export class TokenService {
    constructor(
        private readonly jwtService: JwtService
    ) {}
    


    generateRefreshToken() {
        const refreshToken = randomBytes(32).toString('base64url')

        return refreshToken
    }

    hashRefreshToken(token: string){
       return createHash('sha256').update(token).digest('hex')
    }
    
    generateAccessToken(userId: string) {
      return this.jwtService.signAsync({
            sub: userId
        })
    }
}