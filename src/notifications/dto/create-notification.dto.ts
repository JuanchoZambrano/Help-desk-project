import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({
    description: 'ID del usuario destinatario',
    example: 2,
  })
  @IsInt()
  @Min(1)
  userId: number;

  @ApiProperty({
    description: 'ID de la tarea relacionada',
    example: 5,
  })
  @IsInt()
  @Min(1)
  taskId: number;

  @ApiProperty({
    description: 'Tipo de notificación',
    example: 'TASK_ASSIGNED',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  type: string;

  @ApiProperty({
    description: 'Mensaje de la notificación',
    example: 'Se te ha asignado una nueva tarea',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}
