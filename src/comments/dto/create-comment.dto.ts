import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    description: 'Contenido del comentario',
    example: 'Revisé el caso y ya estoy trabajando en la solución.',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: 'ID de la tarea asignada al usuario',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  taskId: number;
}
