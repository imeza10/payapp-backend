import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { User } from './user.entity';
import { Commerce } from './commerce.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from './payment.entity';
import { Delivery } from './delivery.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => User, (user) => user.orders)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'commerce_id' })
  commerceId: number;

  @ManyToOne(() => Commerce, (commerce) => commerce.orders)
  @JoinColumn({ name: 'commerce_id' })
  commerce: Commerce;

  @Column({
    type: 'enum',
    enum: ['PICKUP', 'DELIVERY'],
    name: 'delivery_type',
  })
  deliveryType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'total_amount' })
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: ['CREATED', 'PREPARING', 'READY', 'ON_THE_WAY', 'DELIVERED'],
    default: 'CREATED',
  })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, { cascade: true })
  items: OrderItem[];

  @OneToOne(() => Payment, (payment) => payment.order)
  payment: Payment;

  @OneToOne(() => Delivery, (delivery) => delivery.order)
  delivery: Delivery;
}
