import {
    Injectable,
    NotFoundException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import bcrypt from 'bcryptjs';
import { UserRole } from '../generated/prisma/enums.js';
@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(role?: UserRole) {
        return this.prisma.user.findMany({
            where: role ? { role } : {},
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
            orderBy: {
                id: 'asc',
            },
        });
    }

    async findOne(id: number) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });

        if (!user) {
            throw new NotFoundException('Usuario no encontrado');
        }

        return user;
    }

    async create(data: {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: 'ADMIN' | 'AGENTE' | 'EMPLEADO';
    }) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: data.email },
        });

        if (existingUser) {
            throw new ConflictException('El correo ya está registrado');
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);

        return this.prisma.user.create({
            data: {
                ...data,
                password: hashedPassword,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }

    async update(
        id: number,
        data: {
            firstName?: string;
            lastName?: string;
            email?: string;
            role?: 'ADMIN' | 'AGENTE' | 'EMPLEADO';
            isActive?: boolean
        },
    ) {
        await this.findOne(id);

        if (data.email) {
            const existingUser = await this.prisma.user.findUnique({
                where: { email: data.email },
            });

            if (existingUser && existingUser.id !== id) {
                throw new ConflictException('El correo ya está registrado');
            }
        }

        return this.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }

    async softDelete(id: number) {
        const user = await this.findOne(id);

        if (!user.isActive) {
            throw new BadRequestException('El usuario ya está desactivado');
        }

        return this.prisma.user.update({
            where: { id },
            data: { isActive: false },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
    }
}
