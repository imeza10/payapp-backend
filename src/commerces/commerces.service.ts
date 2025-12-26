import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Commerce } from '../entities/commerce.entity';
import { CreateCommerceDto } from './dto/create-commerce.dto';
import { UpdateCommerceDto } from './dto/update-commerce.dto';

@Injectable()
export class CommercesService {
  constructor(
    @InjectRepository(Commerce)
    private readonly commercesRepository: Repository<Commerce>,
  ) {}

  async create(createCommerceDto: CreateCommerceDto): Promise<Commerce> {
    const commerce = this.commercesRepository.create(createCommerceDto);
    return await this.commercesRepository.save(commerce);
  }

  async findAll(): Promise<Commerce[]> {
    return await this.commercesRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: number): Promise<Commerce> {
    const commerce = await this.commercesRepository.findOne({ where: { id } });
    if (!commerce) {
      throw new NotFoundException(`Commerce with ID ${id} not found`);
    }
    return commerce;
  }

  async update(id: number, updateCommerceDto: UpdateCommerceDto): Promise<Commerce> {
    const commerce = await this.findOne(id);
    Object.assign(commerce, updateCommerceDto);
    return await this.commercesRepository.save(commerce);
  }

  async remove(id: number): Promise<void> {
    const commerce = await this.findOne(id);
    await this.commercesRepository.remove(commerce);
  }

  async deactivate(id: number): Promise<Commerce> {
    const commerce = await this.findOne(id);
    commerce.isActive = false;
    return await this.commercesRepository.save(commerce);
  }
}
