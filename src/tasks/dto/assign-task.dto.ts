import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AssignTaskDto {
  @ApiProperty({
    description:
      'ID del usuario que será asignado como agente responsable del ticket. Debe ser un usuario AGENTE activo.',
    example: 2,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  assignedAgentId: number;
}
