import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Category } from '../entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    // Si tiene parent, verificar que exista
    if (createCategoryDto.parentCategoryId) {
      const parent = await this.categoriesRepository.findOne({
        where: { id: createCategoryDto.parentCategoryId },
      });
      if (!parent) {
        throw new BadRequestException('Parent category not found');
      }
    }

    const category = this.categoriesRepository.create(createCategoryDto);
    return await this.categoriesRepository.save(category);
  }

  // Obtener solo categorías principales (sin parent)
  async findMainCategories(): Promise<Category[]> {
    return await this.categoriesRepository.find({
      where: { parentCategoryId: IsNull(), isActive: true },
      relations: ['subcategories'],
      order: { name: 'ASC' },
    });
  }

  // Obtener todas las categorías con jerarquía completa
  async findAllWithHierarchy(): Promise<Category[]> {
    return await this.categoriesRepository.find({
      where: { parentCategoryId: IsNull() },
      relations: ['subcategories', 'subcategories.products'],
      order: { name: 'ASC' },
    });
  }

  // Obtener subcategorías de una categoría específica
  async findSubcategories(parentId: number): Promise<Category[]> {
    const parent = await this.categoriesRepository.findOne({
      where: { id: parentId },
    });

    if (!parent) {
      throw new NotFoundException(`Category with ID ${parentId} not found`);
    }

    return await this.categoriesRepository.find({
      where: { parentCategoryId: parentId, isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findAll(): Promise<Category[]> {
    return await this.categoriesRepository.find({
      relations: ['parentCategory', 'subcategories'],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: { id },
      relations: ['parentCategory', 'subcategories', 'products'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    // Validar que no se asigne a sí misma como parent
    if (updateCategoryDto.parentCategoryId === id) {
      throw new BadRequestException('Category cannot be its own parent');
    }

    // Si cambia el parent, verificar que exista
    if (updateCategoryDto.parentCategoryId) {
      const parent = await this.categoriesRepository.findOne({
        where: { id: updateCategoryDto.parentCategoryId },
      });
      if (!parent) {
        throw new BadRequestException('Parent category not found');
      }
    }

    Object.assign(category, updateCategoryDto);
    return await this.categoriesRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);
    
    // Verificar si tiene subcategorías
    if (category.subcategories && category.subcategories.length > 0) {
      throw new BadRequestException('Cannot delete category with subcategories');
    }

    // Verificar si tiene productos
    if (category.products && category.products.length > 0) {
      throw new BadRequestException('Cannot delete category with products');
    }

    await this.categoriesRepository.remove(category);
  }

  async deactivate(id: number): Promise<Category> {
    const category = await this.findOne(id);
    category.isActive = false;
    return await this.categoriesRepository.save(category);
  }
}
