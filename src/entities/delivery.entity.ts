import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { User } from './user.entity';

@Entity('deliveries')
export class Delivery {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_id', unique: true })
  orderId: number;

  @OneToOne(() => Order, (order) => order.delivery)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'delivery_user_id' })
  deliveryUserId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'delivery_user_id' })
  deliveryUser: User;

  @Column({
    type: 'enum',
    enum: ['ASSIGNED', 'ON_THE_WAY', 'DELIVERED'],
    default: 'ASSIGNED',
  })
  status: string;

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt: Date;

  @Column({ type: 'timestamp', name: 'delivered_at', nullable: true })
  deliveredAt: Date;
}
