import { ApiProperty } from '@nestjs/swagger';
import { IsString, Max } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    description: 'Contenido del comentario',
    example: 'Ingresa el contenido',
    maxLength: 2000,
  })
  @Max(2000)
  @IsString()
  content: string;
}
