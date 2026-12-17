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
    description: 'Título del ticket',
    example: 'Arreglar computadoras',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @ApiProperty({
    description: 'Descripción detallada del problema o solicitud',
    example: 'La computadora del área de Administración no enciende.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Nivel de prioridad del ticket',
    enum: TaskPriority,
    enumName: 'TaskPriority',
  })
  @IsEnum(TaskPriority)
  priority: TaskPriority;

  @ApiProperty({
    description: 'ID de la categoría a la que pertenece el ticket',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  categoryId: number;
}
