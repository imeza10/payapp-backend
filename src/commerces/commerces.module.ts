import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommercesService } from './commerces.service';
import { CommercesController } from './commerces.controller';
import { Commerce } from '../entities/commerce.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Commerce])],
  controllers: [CommercesController],
  providers: [CommercesService],
  exports: [CommercesService],
})
export class CommercesModule {}
