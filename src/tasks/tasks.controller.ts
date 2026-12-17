import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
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
} from '@nestjs/swagger';
import { TasksService } from './tasks.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { AssignTaskDto } from './dto/assign-task.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { MetricsService } from '../metrics/metrics.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@ApiTags('Tickets')
@ApiBearerAuth('access-token')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService,
    private readonly metricsService: MetricsService,
  ) { }

  @Get('metrics')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'AGENTE')

  @ApiOperation({
    summary: 'Consultar métricas del Help Desk',
    description:
      'Devuelve el total de tickets, agrupados por categoría y estado. Incluye categorías y estados que todavía no tienen tickets.',
  })
  @ApiOkResponse({
    description: 'Métricas obtenidas correctamente.',
    schema: {
      example: {
        totalTickets: 5,
        ticketsByCategory: [
          {
            categoryId: 1,
            categoryName: 'Hardware',
            total: 3,
          },
          {
            categoryId: 2,
            categoryName: 'Software',
            total: 2,
          },
        ],
        ticketsByStatus: [
          { status: 'OPEN', total: 2 },
          { status: 'IN_PROGRESS', total: 1 },
          { status: 'RESOLVED', total: 1 },
          { status: 'CLOSED', total: 1 },
        ],
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'Solo ADMIN y AGENTE pueden consultar las métricas.',
  })
  getMetrics() {
    return this.metricsService.getMetrics();
  }

  @Post()
  @ApiOperation({
    summary: 'Crear un ticket',
    description:
      'Permite a cualquier usuario autenticado registrar un ticket. El creador se obtiene automáticamente del token JWT y el ticket comienza con estado OPEN.',
  })
  @ApiCreatedResponse({
    description: 'Ticket creado correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'Los datos enviados no son válidos.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiNotFoundResponse({
    description: 'La categoría no existe o está inactiva.',
  })
  create(@Body() dto: CreateTaskDto, @Req() req: AuthenticatedRequest) {
    return this.tasksService.create(dto, req.user.userId);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar tickets',
    description:
      'Devuelve los tickets visibles según el rol del usuario: EMPLEADO ve los que creó, AGENTE ve los que tiene asignados y ADMIN puede consultar todos.',
  })
  @ApiOkResponse({
    description: 'Listado de tickets obtenido correctamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  findTasks(@Req() req: AuthenticatedRequest) {
    return this.tasksService.findTasks(req.user.userId, req.user.role);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar un ticket por ID',
    description:
      'Busca un ticket específico respetando la visibilidad correspondiente al rol del usuario autenticado.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador numérico del ticket.',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Ticket encontrado correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'El ID debe ser un número entero.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiNotFoundResponse({
    description: 'El ticket no existe o no está disponible para este usuario.',
  })
  findTask(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.findTask(id, req.user.userId, req.user.role);
  }

  // US-13: Actualizar estado (solo AGENTE)
  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('AGENTE')
  @ApiOperation({
    summary: 'Actualizar el estado de un ticket',
    description:
      'Permite a un AGENTE avanzar el ticket al siguiente estado permitido: OPEN → IN_PROGRESS → RESOLVED → CLOSED. No se permiten saltos de estado ni retrocesos.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador numérico del ticket.',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Estado del ticket actualizado correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'El estado enviado no es válido o la transición no está permitida.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'Solo los usuarios con rol AGENTE pueden actualizar estados.',
  })
  @ApiNotFoundResponse({
    description: 'El ticket no existe.',
  })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskStatusDto,
  ) {
    return this.tasksService.updateStatus(id, dto.status);
  }

  // US-14: Asignar agente (solo ADMIN)
  @Patch(':id/assign')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Asignar un agente a un ticket',
    description:
      'Permite exclusivamente al ADMIN asignar un ticket a un usuario que tenga rol AGENTE y esté activo.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador numérico del ticket.',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Agente asignado correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'El usuario seleccionado no existe, no es AGENTE o está inactivo.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'Solo los usuarios con rol ADMIN pueden asignar agentes.',
  })
  @ApiNotFoundResponse({
    description: 'El ticket no existe.',
  })
  assignTask(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignTaskDto,
  ) {
    return this.tasksService.assignTask(id, dto.assignedAgentId);
  }
}
