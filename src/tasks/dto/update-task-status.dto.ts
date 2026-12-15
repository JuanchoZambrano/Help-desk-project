import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { TaskStatus } from '../../generated/prisma/enums.js';

export class UpdateTaskStatusDto {
  @ApiProperty({
    description: 'Nuevo estado de la tarea',
    enum: TaskStatus,
    enumName: 'TaskStatus',
  })
  @IsEnum(TaskStatus)
  status: TaskStatus;
}
