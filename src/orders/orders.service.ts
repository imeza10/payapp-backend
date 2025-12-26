import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { User } from '../entities/user.entity';
import { Commerce } from '../entities/commerce.entity';
import { Product } from '../entities/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Commerce)
    private readonly commercesRepository: Repository<Commerce>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const user = await this.usersRepository.findOne({ where: { id: createOrderDto.userId } });
    if (!user) throw new BadRequestException('User not found');

    const commerce = await this.commercesRepository.findOne({ where: { id: createOrderDto.commerceId } });
    if (!commerce) throw new BadRequestException('Commerce not found');

    const order = this.ordersRepository.create({
      user,
      commerce,
      paymentMethod: createOrderDto.paymentMethod,
      total: createOrderDto.total,
      deliveryAddress: createOrderDto.deliveryAddress,
      status: 'PENDING',
    });
    const savedOrder = await this.ordersRepository.save(order);

    // Crear los items de la orden
    for (const item of createOrderDto.items) {
      const product = await this.productsRepository.findOne({ where: { id: item.productId } });
      if (!product) throw new BadRequestException(`Product ${item.productId} not found`);
      const orderItem = this.orderItemsRepository.create({
        order: savedOrder,
        product,
        quantity: item.quantity,
        price: product.price,
      });
      await this.orderItemsRepository.save(orderItem);
    }

    return await this.ordersRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['user', 'commerce', 'orderItems', 'orderItems.product'],
    });
  }

  async findAll(): Promise<Order[]> {
    return await this.ordersRepository.find({
      relations: ['user', 'commerce', 'orderItems', 'orderItems.product'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['user', 'commerce', 'orderItems', 'orderItems.product'],
    });
    if (!order) throw new NotFoundException(`Order with ID ${id} not found`);
    return order;
  }

  async update(id: number, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderDto);
    return await this.ordersRepository.save(order);
  }

  async remove(id: number): Promise<void> {
    const order = await this.findOne(id);
    await this.ordersRepository.remove(order);
  }

  async cancel(id: number): Promise<Order> {
    const order = await this.findOne(id);
    order.status = 'CANCELLED';
    return await this.ordersRepository.save(order);
  }
}
