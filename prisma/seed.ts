import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import * as bcrypt from 'bcryptjs';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL no está definida');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Iniciando seed de demostración...');

  const password = await bcrypt.hash('Demo1234!', 10);

  // Usuarios de demostración
  const usersData = [
    {
      firstName: 'Administrador',
      lastName: 'Demo',
      email: 'admin.demo@helpdesk.local',
      role: 'ADMIN' as const,
    },
    {
      firstName: 'Agente',
      lastName: 'Demo',
      email: 'agente.demo@helpdesk.local',
      role: 'AGENTE' as const,
    },
    {
      firstName: 'Empleado',
      lastName: 'Demo',
      email: 'empleado.demo@helpdesk.local',
      role: 'EMPLEADO' as const,
    },
  ];

  const users = [];

  for (const data of usersData) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
        password,
        isActive: true,
      },
      create: {
        ...data,
        password,
      },
    });

    users.push(user);
  }

  const admin = users.find((user) => user.role === 'ADMIN')!;
  const agent = users.find((user) => user.role === 'AGENTE')!;
  const employee = users.find((user) => user.role === 'EMPLEADO')!;

  // Categorías de demostración
  const categoriesData = [
    {
      name: 'Hardware',
      description: 'Problemas con equipos y dispositivos.',
    },
    {
      name: 'Software',
      description: 'Incidencias con aplicaciones y programas.',
    },
    {
      name: 'Redes',
      description: 'Problemas de conectividad y acceso a red.',
    },
    {
      name: 'Accesos',
      description: 'Solicitudes de acceso y permisos.',
    },
  ];

  const categories = [];

  for (const data of categoriesData) {
    const category = await prisma.category.upsert({
      where: { name: data.name },
      update: {
        description: data.description,
        isActive: true,
      },
      create: data,
    });

    categories.push(category);
  }

  // Tickets con distintos estados
  const tasksData = [
    {
      title: '[DEMO] Equipo no enciende',
      description: 'La computadora del empleado no enciende.',
      status: 'OPEN' as const,
      priority: 'HIGH' as const,
      category: 'Hardware',
      assignedAgentId: null,
    },
    {
      title: '[DEMO] Error al abrir aplicación',
      description: 'La aplicación de trabajo muestra un error.',
      status: 'IN_PROGRESS' as const,
      priority: 'MEDIUM' as const,
      category: 'Software',
      assignedAgentId: agent.id,
    },
    {
      title: '[DEMO] Sin conexión a internet',
      description: 'El equipo perdió la conexión a la red.',
      status: 'RESOLVED' as const,
      priority: 'URGENT' as const,
      category: 'Redes',
      assignedAgentId: agent.id,
    },
    {
      title: '[DEMO] Solicitud de acceso',
      description: 'El empleado solicita acceso a un recurso interno.',
      status: 'CLOSED' as const,
      priority: 'LOW' as const,
      category: 'Accesos',
      assignedAgentId: agent.id,
    },
  ];

  const tasks = [];

  for (const data of tasksData) {
    const category = categories.find(
      (item) => item.name === data.category,
    )!;

    const taskData = {
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      createdById: employee.id,
      assignedAgentId: data.assignedAgentId,
      categoryId: category.id,
      resolvedAt:
        data.status === 'RESOLVED' || data.status === 'CLOSED'
          ? new Date()
          : null,
      closedAt: data.status === 'CLOSED' ? new Date() : null,
    };

    const existingTask = await prisma.task.findFirst({
      where: { title: data.title },
    });

    const task = existingTask
      ? await prisma.task.update({
          where: { id: existingTask.id },
          data: taskData,
        })
      : await prisma.task.create({
          data: taskData,
        });

    tasks.push(task);
  }

  // Comentarios de demostración
  const commentsData = [
    {
      taskIndex: 0,
      authorId: employee.id,
      content: 'Reporto que mi equipo no enciende.',
    },
    {
      taskIndex: 1,
      authorId: agent.id,
      content: 'Estoy revisando el problema de la aplicación.',
    },
    {
      taskIndex: 2,
      authorId: agent.id,
      content: 'Se restableció la conexión a internet.',
    },
    {
      taskIndex: 3,
      authorId: admin.id,
      content: 'La solicitud fue atendida y cerrada.',
    },
  ];

  for (const data of commentsData) {
    const task = tasks[data.taskIndex];

    const existingComment = await prisma.comment.findFirst({
      where: {
        taskId: task.id,
        authorId: data.authorId,
        content: data.content,
      },
    });

    if (!existingComment) {
      await prisma.comment.create({
        data: {
          taskId: task.id,
          authorId: data.authorId,
          content: data.content,
        },
      });
    }
  }

  console.log('Seed completado correctamente.');
  console.log(`Usuarios: ${users.length}`);
  console.log(`Categorías: ${categories.length}`);
  console.log(`Tickets: ${tasks.length}`);
  console.log(`Comentarios de demostración: ${commentsData.length}`);
}

main()
  .catch((error) => {
    console.error('Error al ejecutar el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });