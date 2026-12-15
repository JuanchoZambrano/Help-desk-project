import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CommentsService } from './comments.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
  };
}

@ApiTags('Comments')
@ApiBearerAuth('access-token')
@Controller('comments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Roles('ADMIN')
  @Get()
  @ApiOperation({
    summary: 'Listar todos los comentarios (ADMIN)',
    description:
      'Obtiene el listado completo de comentarios del sistema. Exclusivo para administradores.',
  })
  @ApiOkResponse({
    description: 'Listado de comentarios obtenido correctamente.',
  })
  @ApiForbiddenResponse({
    description: 'Acceso denegado: se requiere rol ADMIN.',
  })
  findAll() {
    return this.commentsService.findAll();
  }

  @Roles('AGENTE')
  @Get('my-comments')
  @ApiOperation({
    summary: 'Listar comentarios del agente autenticado (AGENTE)',
    description:
      'Obtiene los comentarios creados por el agente autenticado según el ID del token JWT.',
  })
  @ApiOkResponse({
    description: 'Comentarios del agente obtenidos correctamente.',
  })
  @ApiForbiddenResponse({
    description: 'Acceso denegado: se requiere rol AGENTE.',
  })
  findAgentComments(@Req() req: AuthenticatedRequest) {
    return this.commentsService.findAgentComments(req.user.userId);
  }

  @Roles('AGENTE')
  @Post()
  @ApiOperation({
    summary: 'Crear comentario en una tarea asignada (AGENTE)',
    description:
      'Crea un nuevo comentario únicamente si la tarea existe y está asignada al agente autenticado.',
  })
  @ApiOkResponse({ description: 'Comentario creado correctamente.' })
  @ApiNotFoundResponse({ description: 'La tarea especificada no existe.' })
  @ApiForbiddenResponse({
    description:
      'No autorizado para comentar en esta tarea o rol insuficiente.',
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.commentsService.create(req.user.userId, createCommentDto);
  }

  @Roles('ADMIN')
  @Get('task/:taskId')
  @ApiOperation({
    summary: 'Obtener historial de comentarios de una tarea (ADMIN)',
    description:
      'Devuelve todos los comentarios asociados a una tarea específica ordenados cronológicamente. Exclusivo para Administrador.',
  })
  @ApiParam({
    name: 'taskId',
    type: Number,
    description: 'ID de la tarea',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Historial de comentarios obtenido correctamente.',
  })
  @ApiNotFoundResponse({ description: 'La tarea especificada no existe.' })
  findByTask(@Param('taskId', ParseIntPipe) taskId: number) {
    return this.commentsService.findByTask(taskId);
  }
}
