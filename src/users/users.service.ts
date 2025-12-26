import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    
    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });
    
    return await this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.find({
      where: { status: 'ACTIVE' }, // Solo mostrar usuarios activos
      relations: ['role'], // Incluir la relación con rol
    });
  }

  async findAllIncludingInactive(): Promise<User[]> {
    return await this.usersRepository.find({
      relations: ['role'],
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['role'],
    });
    
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { email },
      relations: ['role'],
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    
    // Si se actualiza la contraseña, encriptarla
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    
    Object.assign(user, updateUserDto);
    return await this.usersRepository.save(user);
  }

  async remove(id: number): Promise<{ message: string }> {
    const user = await this.findOne(id);
    
    // Soft delete: cambiar status a INACTIVE en lugar de eliminar
    user.status = 'INACTIVE';
    await this.usersRepository.save(user);
    
    return { message: 'Usuario desactivado correctamente' };
  }

  // Método adicional para reactivar usuarios
  async reactivate(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ 
      where: { id },
      relations: ['role'],
    });
    
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    
    user.status = 'ACTIVE';
    return await this.usersRepository.save(user);
  }

  // Método para reactivar y actualizar datos en un solo paso
  async reactivateAndUpdate(id: number, updateData: Partial<UpdateUserDto>): Promise<User> {
    const user = await this.usersRepository.findOne({ 
      where: { id },
      relations: ['role'],
    });
    
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    
    // Actualizar datos
    Object.assign(user, updateData);
    user.status = 'ACTIVE';
    
    return await this.usersRepository.save(user);
  }

  // Método para eliminación permanente (solo para admin si es necesario)
  async permanentDelete(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }
}
