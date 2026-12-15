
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

import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(
    @Body() dto: CreateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.create(dto, req.user.userId);
  }

  @Get()
  findTasks(@Req() req: AuthenticatedRequest) {
    return this.tasksService.findTasks(
      req.user.userId,
      req.user.role,
    );
  }

  @Get(':id')
  findTask(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.findTask(
      id,
      req.user.userId,
      req.user.role,
    );
  }

  // US-13: Actualizar estado (solo AGENTE)
  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('AGENTE')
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
  assignTask(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignTaskDto,
  ) {
    return this.tasksService.assignTask(id, dto.assignedAgentId);
  }
}
