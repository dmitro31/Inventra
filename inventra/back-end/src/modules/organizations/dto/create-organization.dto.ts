
import { IsString, Length, MaxLength } from 'class-validator'
import { Transform } from 'class-transformer'

export class CreateOrganizationDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString()
    @Length(2, 100)
    name: string
}
