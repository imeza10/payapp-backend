import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { CommercesService } from './commerces.service';
import { CreateCommerceDto } from './dto/create-commerce.dto';
import { UpdateCommerceDto } from './dto/update-commerce.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';

@ApiTags('commerces')
@Controller('commerces')
export class CommercesController {
  constructor(private readonly commercesService: CommercesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new commerce' })
  @ApiResponse({ status: 201, description: 'Commerce created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createCommerceDto: CreateCommerceDto) {
    return this.commercesService.create(createCommerceDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all commerces' })
  @ApiResponse({ status: 200, description: 'Commerces retrieved successfully' })
  findAll() {
    return this.commercesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a commerce by ID' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Commerce retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Commerce not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.commercesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a commerce' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Commerce updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Commerce not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommerceDto: UpdateCommerceDto,
  ) {
    return this.commercesService.update(id, updateCommerceDto);
  }

  @Patch(':id/deactivate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deactivate a commerce (soft delete)' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Commerce deactivated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Commerce not found' })
  deactivate(@Param('id', ParseIntPipe) id: number) {
    return this.commercesService.deactivate(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a commerce' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Commerce deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Commerce not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.commercesService.remove(id);
  }
}
