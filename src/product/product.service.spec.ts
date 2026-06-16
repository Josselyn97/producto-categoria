import { Test, TestingModule } from '@nestjs/testing';
//import { ProductService } from './product.service';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/category/entities/category.entity';

@Injectable()
export class ProductService {
  constructor(
    
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

  ) {}
 
async create(createProductDto: CreateProductDto): Promise<Product> {
    const name = createProductDto.name.trim().toLowerCase();

    const exists = await this.productRepository.findOne({
      where: { name },
    });

    if (exists) {
      throw new ConflictException('Product already exists');
    }

    const category = await this.categoryRepository.findOne({
      where: { id: createProductDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const product = this.productRepository.create({
      name,
      description: createProductDto.description,
      price: createProductDto.price,
      stock: createProductDto.stock,
      imageUrl: createProductDto.imageUrl,
      category,
    });

    return await this.productRepository.save(product);
  }
findAll(): Promise<Product[]> {
    return this.productRepository.find();
  }

 async findOne(id: number): Promise<Product> {
  const product = await this.productRepository.findOne({
    where: { id: id as any }
  });

  if (!product) {
    throw new NotFoundException('Product not found');
  }

  return product;
}
 

async update(
  id: number,
  updateProductDto: UpdateProductDto,
): Promise<Product> {

  const product = await this.findOne(id);

  if (updateProductDto.name) {
    const duplicate = await this.productRepository.findOne({
      where: { name: updateProductDto.name.trim().toLowerCase() },
    });

    if (duplicate && duplicate.id !== product.id) {
      throw new ConflictException('Product already exists');
    }

    updateProductDto.name =
      updateProductDto.name.trim().toLowerCase();
  }

  if (updateProductDto.categoryId) {
    const category = await this.categoryRepository.findOne({
      where: { id: updateProductDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    product.category = category;
  }

  Object.assign(product, updateProductDto);

  return await this.productRepository.save(product);
}
async remove(id: number): Promise<void> {
  const product = await this.findOne(id);

  await this.productRepository.remove(product);
}
}