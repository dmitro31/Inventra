import { ArrayUnique, IsArray, IsString, Length } from 'class-validator'
import { Transform } from 'class-transformer'

export class CreateRoleDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString()
    @Length(2, 50)
    name: string

    @ArrayUnique()
    @IsArray()
    permissions: string[]
}