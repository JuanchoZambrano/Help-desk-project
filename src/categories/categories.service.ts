
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // US-08: Consultar categorías activas
  async findAll() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  // Consultar una categoría por ID
  async findOne(id: number) {
    const category = await this.prisma.category.findFirst({
      where: { id, isActive: true },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return category;
  }

  // US-09: Crear categoría
  async create(dto: CreateCategoryDto) {
    const existingCategory = await this.prisma.category.findUnique({
      where: { name: dto.name },
    });

    if (existingCategory) {
      throw new ConflictException('Ya existe una categoría con ese nombre');
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        description: dto.description,
      },
    });
  }

  // US-09: Actualizar categoría
  async update(id: number, dto: UpdateCategoryDto) {
    await this.findOne(id);

    if (dto.name) {
      const existingCategory = await this.prisma.category.findUnique({
        where: { name: dto.name },
      });

      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException(
          'Ya existe otra categoría con ese nombre',
        );
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: dto,
    });
  }

  // US-09: Eliminación lógica
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
