import { IsEmail, IsString, MinLength, MaxLength, IsNotEmpty, } from "class-validator"
import { Transform } from "class-transformer"

export class AuthDto {
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    @IsNotEmpty()
    @Transform(({ value }) => value.trim())
    name: string

    @IsEmail()
    @IsNotEmpty()
    email: string

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(50)
    password: string;
}

export class LoginDto {
    @IsEmail()
    @IsNotEmpty()
    email: string

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(50)
    password: string;
}