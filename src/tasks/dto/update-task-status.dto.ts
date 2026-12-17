import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { TaskStatus } from '../../generated/prisma/enums.js';

export class UpdateTaskStatusDto {
  @ApiProperty({
    description:
      'Nuevo estado del ticket. Debe respetar el orden del flujo: OPEN → IN_PROGRESS → RESOLVED → CLOSED.',
    enum: TaskStatus,
    enumName: 'TaskStatus',
    example: TaskStatus.IN_PROGRESS,
  })
  @IsEnum(TaskStatus)
  status: TaskStatus;
}
