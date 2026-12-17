import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { TaskStatus } from '../generated/prisma/enums.js';

@Injectable()
export class MetricsService {
    constructor(private readonly prisma: PrismaService) { }

    async getMetrics() {
        const [categories, tasksByCategory, tasksByStatus] =
            await Promise.all([
                this.prisma.category.findMany({
                    where: { isActive: true },
                    select: {
                        id: true,
                        name: true,
                    },
                    orderBy: {
                        name: 'asc',
                    },
                }),

                this.prisma.task.groupBy({
                    by: ['categoryId'],
                    _count: {
                        _all: true,
                    },
                }),

                this.prisma.task.groupBy({
                    by: ['status'],
                    _count: {
                        _all: true,
                    },
                }),
            ]);

        return {
            totalTickets: tasksByStatus.reduce(
                (total, item) => total + item._count._all,
                0,
            ),

            ticketsByCategory: categories.map((category) => {
                const result = tasksByCategory.find(
                    (item) => item.categoryId === category.id,
                );

                return {
                    categoryId: category.id,
                    categoryName: category.name,
                    total: result?._count._all ?? 0,
                };
            }),

            ticketsByStatus: Object.values(TaskStatus).map((status) => {
                const result = tasksByStatus.find(
                    (item) => item.status === status,
                );

                return {
                    status,
                    total: result?._count._all ?? 0,
                };
            }),
        };
    }
}
