import {
    IsEmail,
    IsEnum,
    IsString,
    MinLength,
    MaxLength,
} from 'class-validator';
import { UserRole } from '../../generated/prisma/enums.js';

export class CreateUserDto {
    @IsString()
    @MaxLength(100)
    firstName: string;

    @IsString()
    @MaxLength(100)
    lastName: string;

    @IsEmail()
    @MaxLength(150)
    email: string;

    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password: string;

    @IsEnum(UserRole)
    role: UserRole;
}
