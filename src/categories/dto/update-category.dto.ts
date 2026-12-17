import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  MaxLength,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';

export class UpdateCategoryDto {
  @ApiPropertyOptional({
    description: 'Nuevo nombre de la categoría',
    example: 'Soporte técnico nivel 2',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({
    description: 'Nueva descripción de la categoría',
    example: 'Incidencias escaladas o de mayor complejidad técnica.',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
