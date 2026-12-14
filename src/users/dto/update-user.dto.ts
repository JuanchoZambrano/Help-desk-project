import {
    IsEmail,
    IsEnum,
    IsOptional,
    IsString,
    IsBoolean,
    MaxLength,
} from 'class-validator';
import { UserRole } from '../../generated/prisma/enums.js';

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    firstName?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    lastName?: string;

    @IsOptional()
    @IsEmail()
    @MaxLength(150)
    email?: string;

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
