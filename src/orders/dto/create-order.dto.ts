import { IsNotEmpty, IsInt, IsArray, IsOptional, IsString, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ example: 1, description: 'ID del usuario que realiza la orden' })
  @IsNotEmpty()
  @IsInt()
  userId: number;

  @ApiProperty({ example: 1, description: 'ID del comercio donde se realiza la orden' })
  @IsNotEmpty()
  @IsInt()
  commerceId: number;

  @ApiProperty({
    example: [
      { productId: 1, quantity: 2 },
      { productId: 3, quantity: 1 }
    ],
    description: 'Lista de productos y cantidades'
  })
  @IsArray()
  items: Array<{ productId: number; quantity: number }>;

  @ApiPropertyOptional({ example: 'Efectivo', description: 'Método de pago' })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({ example: 25000, description: 'Total de la orden' })
  @IsOptional()
  @IsNumber()
  total?: number;

  @ApiPropertyOptional({ example: 'Calle 123 #45-67', description: 'Dirección de entrega' })
  @IsOptional()
  @IsString()
  deliveryAddress?: string;
}
