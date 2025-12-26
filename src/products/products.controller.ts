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
  Query,
  DefaultValuePipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - Commerce or Category not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  findAll() {
    return this.productsService.findAll();
  }

  @Get('commerce/:commerceId')
  @ApiOperation({ summary: 'Get all products by commerce' })
  @ApiParam({ name: 'commerceId', type: 'number' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  findByCommerce(@Param('commerceId', ParseIntPipe) commerceId: number) {
    return this.productsService.findByCommerce(commerceId);
  }

  @Get('category/:categoryId')
  @ApiOperation({ summary: 'Get all products by category' })
  @ApiParam({ name: 'categoryId', type: 'number' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  findByCategory(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return this.productsService.findByCategory(categoryId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by ID' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Product retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a product' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Product updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft delete a product (set isAvailable to false)' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Product deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }

  @Delete(':id/permanent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Permanently delete a product from database' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Product permanently deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.delete(id);
  }

  // Endpoints de Ranking
  @Get('ranking/top')
  @ApiOperation({ summary: 'Get top products by average rating' })
  @ApiResponse({ status: 200, description: 'Top products with avgRating and totalRatings' })
  getTopProducts(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.productsService.getTopProducts(limit);
  }

  @Get('ranking/top/category/:categoryId')
  @ApiOperation({ summary: 'Get top products by category based on ratings' })
  @ApiParam({ name: 'categoryId', type: 'number' })
  @ApiResponse({ status: 200, description: 'Top products by category with avgRating' })
  getTopProductsByCategory(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.productsService.getTopProductsByCategory(categoryId, limit);
  }

  @Get('ranking/top/city/:city')
  @ApiOperation({ summary: 'Get top products by city based on ratings' })
  @ApiParam({ name: 'city', type: 'string' })
  @ApiResponse({ status: 200, description: 'Top products by city with avgRating' })
  getTopProductsByCity(
    @Param('city') city: string,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.productsService.getTopProductsByCity(city, limit);
  }

  @Get(':id/rating')
  @ApiOperation({ summary: 'Get product with average rating and total ratings' })
  @ApiParam({ name: 'id', type: 'number' })
  @ApiResponse({ status: 200, description: 'Product with avgRating and totalRatings' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  getProductWithRating(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.getProductWithRating(id);
  }
}
