import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Commerce } from '../entities/commerce.entity';
import { Category } from '../entities/category.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Commerce)
    private readonly commercesRepository: Repository<Commerce>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    // Verificar que el comercio exista
    const commerce = await this.commercesRepository.findOne({
      where: { id: createProductDto.commerceId },
    });
    if (!commerce) {
      throw new BadRequestException('Commerce not found');
    }

    // Verificar que la categoría exista
    const category = await this.categoriesRepository.findOne({
      where: { id: createProductDto.categoryId },
    });
    if (!category) {
      throw new BadRequestException('Category not found');
    }

    const product = this.productsRepository.create({
      ...createProductDto,
      commerce,
      category,
    });

    return await this.productsRepository.save(product);
  }

  async findAll(): Promise<Product[]> {
    return await this.productsRepository.find({
      relations: ['commerce', 'category'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByCommerce(commerceId: number): Promise<Product[]> {
    return await this.productsRepository.find({
      where: { commerce: { id: commerceId } },
      relations: ['category'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByCategory(categoryId: number): Promise<Product[]> {
    return await this.productsRepository.find({
      where: { category: { id: categoryId } },
      relations: ['commerce'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['commerce', 'category'],
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);

    // Si se quiere cambiar el comercio, verificar que exista
    if (updateProductDto.commerceId) {
      const commerce = await this.commercesRepository.findOne({
        where: { id: updateProductDto.commerceId },
      });
      if (!commerce) {
        throw new BadRequestException('Commerce not found');
      }
      product.commerce = commerce;
    }

    // Si se quiere cambiar la categoría, verificar que exista
    if (updateProductDto.categoryId) {
      const category = await this.categoriesRepository.findOne({
        where: { id: updateProductDto.categoryId },
      });
      if (!category) {
        throw new BadRequestException('Category not found');
      }
      product.category = category;
    }

    // Actualizar los demás campos
    Object.assign(product, updateProductDto);

    return await this.productsRepository.save(product);
  }

  async remove(id: number): Promise<void> {
    const product = await this.findOne(id);
    product.isAvailable = false;
    await this.productsRepository.save(product);
  }

  async delete(id: number): Promise<void> {
    const product = await this.findOne(id);
    await this.productsRepository.remove(product);
  }

  // Métodos de Ranking (calculado desde ratings)
  async getTopProducts(limit: number = 10): Promise<any[]> {
    return await this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.commerce', 'commerce')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoin('product.ratings', 'rating')
      .select([
        'product',
        'commerce',
        'category',
        'COALESCE(AVG(rating.rating), 0) as avgRating',
        'COUNT(rating.id) as totalRatings',
      ])
      .where('product.isAvailable = :isAvailable', { isAvailable: true })
      .groupBy('product.id')
      .addGroupBy('commerce.id')
      .addGroupBy('category.id')
      .orderBy('avgRating', 'DESC')
      .addOrderBy('totalRatings', 'DESC')
      .limit(limit)
      .getRawAndEntities()
      .then((result) => {
        return result.entities.map((entity, index) => ({
          ...entity,
          avgRating: parseFloat(result.raw[index].avgRating) || 0,
          totalRatings: parseInt(result.raw[index].totalRatings) || 0,
        }));
      });
  }

  async getTopProductsByCategory(categoryId: number, limit: number = 10): Promise<any[]> {
    return await this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.commerce', 'commerce')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoin('product.ratings', 'rating')
      .select([
        'product',
        'commerce',
        'category',
        'COALESCE(AVG(rating.rating), 0) as avgRating',
        'COUNT(rating.id) as totalRatings',
      ])
      .where('product.categoryId = :categoryId', { categoryId })
      .andWhere('product.isAvailable = :isAvailable', { isAvailable: true })
      .groupBy('product.id')
      .addGroupBy('commerce.id')
      .addGroupBy('category.id')
      .orderBy('avgRating', 'DESC')
      .addOrderBy('totalRatings', 'DESC')
      .limit(limit)
      .getRawAndEntities()
      .then((result) => {
        return result.entities.map((entity, index) => ({
          ...entity,
          avgRating: parseFloat(result.raw[index].avgRating) || 0,
          totalRatings: parseInt(result.raw[index].totalRatings) || 0,
        }));
      });
  }

  async getTopProductsByCity(city: string, limit: number = 10): Promise<any[]> {
    return await this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.commerce', 'commerce')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoin('product.ratings', 'rating')
      .select([
        'product',
        'commerce',
        'category',
        'COALESCE(AVG(rating.rating), 0) as avgRating',
        'COUNT(rating.id) as totalRatings',
      ])
      .where('commerce.city = :city', { city })
      .andWhere('product.isAvailable = :isAvailable', { isAvailable: true })
      .groupBy('product.id')
      .addGroupBy('commerce.id')
      .addGroupBy('category.id')
      .orderBy('avgRating', 'DESC')
      .addOrderBy('totalRatings', 'DESC')
      .limit(limit)
      .getRawAndEntities()
      .then((result) => {
        return result.entities.map((entity, index) => ({
          ...entity,
          avgRating: parseFloat(result.raw[index].avgRating) || 0,
          totalRatings: parseInt(result.raw[index].totalRatings) || 0,
        }));
      });
  }

  async getProductWithRating(id: number): Promise<any> {
    const result = await this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.commerce', 'commerce')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoin('product.ratings', 'rating')
      .select([
        'product',
        'commerce',
        'category',
        'COALESCE(AVG(rating.rating), 0) as avgRating',
        'COUNT(rating.id) as totalRatings',
      ])
      .where('product.id = :id', { id })
      .groupBy('product.id')
      .addGroupBy('commerce.id')
      .addGroupBy('category.id')
      .getRawAndEntities();

    if (!result.entities.length) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return {
      ...result.entities[0],
      avgRating: parseFloat(result.raw[0].avgRating) || 0,
      totalRatings: parseInt(result.raw[0].totalRatings) || 0,
    };
  }
}
