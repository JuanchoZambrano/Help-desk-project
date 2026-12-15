import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AssignTaskDto {
  @ApiProperty({
    description: 'ID del agente al que se le asignará la tarea',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  assignedAgentId: number;
}
