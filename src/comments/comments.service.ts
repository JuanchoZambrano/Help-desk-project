import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAgentComments(userId: number) {
    return this.prisma.comment.findMany({
      where: {
        authorId: userId,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: { select: { firstName: true, lastName: true, email: true } },
        task: {
          select: {
            title: true,
            description: true,
            status: true,
            category: { select: { name: true } },
            creator: {
              select: {
                firstName: true,
                lastName: true,
                role: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async create(userId: number, dto: CreateCommentDto) {
    const task = await this.prisma.task.findUnique({
      where: { id: dto.taskId },
      select: {
        id: true,
        assignedAgentId: true,
      },
    });

    if (!task) {
      throw new NotFoundException(`La tarea con ID ${dto.taskId} no existe.`);
    }

    if (task.assignedAgentId !== userId) {
      throw new ForbiddenException(
        'Solo puedes comentar en tareas que tengas asignadas.',
      );
    }

    return this.prisma.comment.create({
      data: {
        content: dto.content,
        taskId: dto.taskId,
        authorId: userId,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: {
          select: { firstName: true, lastName: true, role: true, email: true },
        },
        task: {
          select: {
            title: true,
            status: true,
            priority: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.comment.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: { select: { firstName: true, lastName: true, email: true } },
        task: {
          select: {
            title: true,
            description: true,
            status: true,
            category: { select: { name: true } },
            creator: {
              select: {
                firstName: true,
                lastName: true,
                role: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async findByTask(taskId: number) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      select: { id: true, title: true },
    });

    if (!task) {
      throw new NotFoundException(`La tarea con ID ${taskId} no existe.`);
    }

    return this.prisma.comment.findMany({
      where: { taskId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        authorId: true,
      },
    });
  }
}
