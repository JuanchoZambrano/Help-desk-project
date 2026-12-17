import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { TaskStatus } from '../generated/prisma/enums.js';
import { NotificationsService } from '../notifications/notifications.service.js';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // US-10: Crear ticket
  async create(dto: CreateTaskDto, userId: number) {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category || !category.isActive) {
      throw new NotFoundException('La categoría no existe');
    }

    if (!Number.isInteger(userId) || userId < 1) {
      throw new BadRequestException('Usuario autenticado inválido');
    }

    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority,
        categoryId: dto.categoryId,
        createdById: userId,
        status: TaskStatus.OPEN,
      },
    });

    await this.notificationsService.create({
      userId: userId,
      taskId: task.id,
      type: 'TASK_CREATED',
      message: `Has creado una nueva tarea: ${task.title}`,
    });

    return task;
  }

  // US-11 y US-12: Listar tickets según el rol
  async findTasks(userId: number, role: string) {
    let where = {};

    if (role === 'EMPLEADO') {
      where = { createdById: userId };
    } else if (role === 'AGENTE') {
      where = { assignedAgentId: userId };
    }

    return this.prisma.task.findMany({
      where,
      include: {
        category: true,
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
        assignedAgent: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  // US-11 y US-12: Consultar ticket según el rol
  async findTask(id: number, userId: number, role: string) {
    let where: {
      id: number;
      createdById?: number;
      assignedAgentId?: number;
    } = { id };

    if (role === 'EMPLEADO') {
      where.createdById = userId;
    } else if (role === 'AGENTE') {
      where.assignedAgentId = userId;
    }

    const task = await this.prisma.task.findFirst({
      where,
      include: {
        category: true,
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
        assignedAgent: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Ticket no encontrado');
    }

    return task;
  }

  // US-13: Actualizar estado del ticket
  async updateStatus(id: number, status: TaskStatus) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Ticket no encontrado');
    }

    const allowedTransitions: Record<TaskStatus, TaskStatus[]> = {
      OPEN: [TaskStatus.IN_PROGRESS],
      IN_PROGRESS: [TaskStatus.RESOLVED],
      RESOLVED: [TaskStatus.CLOSED],
      CLOSED: [],
    };

    if (!allowedTransitions[task.status].includes(status)) {
      throw new BadRequestException(
        `No se permite cambiar el estado de ${task.status} a ${status}`,
      );
    }

    const now = new Date();

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        status,
        ...(status === TaskStatus.RESOLVED && { resolvedAt: now }),
        ...(status === TaskStatus.CLOSED && { closedAt: now }),
      },
    });

    await this.notificationsService.create({
      userId: task.createdById,
      taskId: task.id,
      type: 'TASK_STATUS_CHANGED',
      message: `El estado de tu tarea "${task.title}" cambió de ${task.status} a ${status}.`,
    });

    return updatedTask;
  }

  // US-14: Asignar ticket a un agente
  async assignTask(id: number, assignedAgentId: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Ticket no encontrado');
    }

    const agent = await this.prisma.user.findUnique({
      where: { id: assignedAgentId },
    });

    if (!agent || agent.role !== 'AGENTE' || !agent.isActive) {
      throw new BadRequestException(
        'El usuario seleccionado no existe o no es un agente activo',
      );
    }

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        assignedAgentId,
      },
      include: {
        category: true,
        creator: {
          select: { firstName: true, lastName: true, role: true, email: true },
        },
        assignedAgent: {
          select: { firstName: true, lastName: true, role: true, email: true },
        },
      },
    });

    await this.notificationsService.create({
      userId: assignedAgentId,
      taskId: task.id,
      type: 'TASK_ASSIGNED',
      message: `Se te ha asignado la tarea: ${task.title}.`,
    });

    return updatedTask;
  }
}
