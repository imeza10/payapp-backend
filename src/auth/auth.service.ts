import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    
    if (!user) {
      return null;
    }

    // Verificar que el usuario esté activo
    if (user.status === 'INACTIVE') {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = { 
      email: user.email, 
      sub: user.id,
      roleId: user.roleId,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    // Verificar si el email ya existe
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    
    if (existingUser) {
      // Si el usuario existe pero está inactivo, reactivarlo
      if (existingUser.status === 'INACTIVE') {
        // Encriptar la nueva contraseña
        const hashedPassword = await bcrypt.hash(registerDto.password, 10);
        
        // Reactivar y actualizar en un solo paso
        const reactivatedUser = await this.usersService.reactivateAndUpdate(existingUser.id, {
          name: registerDto.name,
          password: hashedPassword,
          phone: registerDto.phone,
          roleId: registerDto.roleId,
        });
        
        // Generar token
        const payload = { 
          email: reactivatedUser.email, 
          sub: reactivatedUser.id,
          roleId: reactivatedUser.roleId,
        };

        return {
          access_token: this.jwtService.sign(payload),
          user: {
            id: reactivatedUser.id,
            name: reactivatedUser.name,
            email: reactivatedUser.email,
            roleId: reactivatedUser.roleId,
          },
          message: 'Tu cuenta ha sido reactivada exitosamente',
        };
      }
      
      // Si está activo, lanzar error
      throw new ConflictException('El email ya está registrado');
    }

    // Crear el usuario nuevo
    const user = await this.usersService.create(registerDto);

    // Generar token
    const payload = { 
      email: user.email, 
      sub: user.id,
      roleId: user.roleId,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
      },
    };
  }
}
