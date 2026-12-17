import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Categorías')
@ApiBearerAuth('access-token')
@Controller('categories')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) { }

  @Get()
  @ApiOperation({
    summary: 'Listar categorías activas',
    description: 'Obtiene todas las categorías que se encuentran activas.',
  })
  @ApiOkResponse({
    description: 'Lista de categorías obtenida correctamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token JWT válido.',
  })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar categoría por ID',
    description: 'Busca una categoría activa mediante su identificador.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador de la categoría.',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Categoría encontrada correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'El identificador proporcionado no es válido.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token JWT válido.',
  })
  @ApiNotFoundResponse({
    description: 'La categoría no existe o está inactiva.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Crear categoría',
    description: 'Permite a ADMIN y AGENTE registrar una nueva categoría.',
  })
  @ApiCreatedResponse({
    description: 'Categoría creada correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'Los datos enviados no cumplen las validaciones.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token JWT válido.',
  })
  @ApiForbiddenResponse({
    description: 'El rol del usuario no tiene permiso para crear categorías.',
  })
  @ApiConflictResponse({
    description: 'Ya existe una categoría con ese nombre.',
  })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Actualizar categoría',
    description: 'Permite a ADMIN y AGENTE modificar una categoría existente.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador de la categoría.',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Categoría actualizada correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'El ID o los datos enviados no son válidos.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token JWT válido.',
  })
  @ApiForbiddenResponse({
    description: 'El rol del usuario no tiene permiso para actualizar categorías.',
  })
  @ApiNotFoundResponse({
    description: 'La categoría no existe o está inactiva.',
  })
  @ApiConflictResponse({
    description: 'Ya existe otra categoría con ese nombre.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'AGENTE')
  @ApiOperation({
    summary: 'Desactivar categoría',
    description:
      'Realiza una eliminación lógica. La categoría permanece en la base de datos, pero queda inactiva.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador de la categoría.',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Categoría desactivada correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'El identificador proporcionado no es válido.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token JWT válido.',
  })
  @ApiForbiddenResponse({
    description: 'El rol del usuario no tiene permiso para desactivar categorías.',
  })
  @ApiNotFoundResponse({
    description: 'La categoría no existe o está inactiva.',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.remove(id);
  }
}
