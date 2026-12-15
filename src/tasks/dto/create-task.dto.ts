import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsEnum,
  IsInt,
  Min,
} from 'class-validator';

import { TaskPriority } from '../../generated/prisma/enums.js';

export class CreateTaskDto {
  @ApiProperty({
    description: 'Título de la tarea',
    example: 'Arreglar PCs',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @ApiProperty({
    description: 'Descripción detallada de la tarea',
    example:
      'Configurar cables de PCs en Administración.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Nivel de prioridad de la tarea',
    enum: TaskPriority,
    enumName: 'TaskPriority',
  })
  @IsEnum(TaskPriority)
  priority: TaskPriority;

  @ApiProperty({
    description: 'ID de la categoría a la que pertenece la tarea',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  categoryId: number;
}
