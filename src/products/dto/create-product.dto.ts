import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {

  @ApiProperty({
    example: 'T-Shirt Teslo',
    description: 'Product title',
    required: true,
  })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({
    example: 100,
    description: 'Product price',
    required: false,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  price?: number;

  @ApiProperty({
    example: 'This is a teslo t-shirt',
    description: 'Product description',
    default: null,
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: 't-shirt-teslo',
    description: 'Product slug - for SEO',
    required: false,
  })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({
    example: 10,
    description: 'Product stock',
    default: 0,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @IsPositive()
  @Min(0)
  stock?: number;

  @ApiProperty({
    example: ['M', 'XL', 'XXL'],
    description: 'Product sizes',
    required: true,
  })
  //Cada uno de los elementos del array debe ser string
  @IsString({ each: true })
  @IsArray()
  sizes: string[];

  @ApiProperty({
    example: 'men',
    description: 'Product gender',
    required: true,
  })
  @IsIn(['men', 'women', 'unisex'])
  gender: string;

  @ApiProperty({
    example: ['shirt', 't-shirt'],
    description: 'Product tags for search',
    required: false,
  })
  @IsString({ each: true })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiProperty({
    example: [
      'https://example.com/image1.jpg',
      'https://example.com/image2.jpg',
    ],
    description: 'Product images',
    required: false,
  })
  @IsString({ each: true })
  @IsArray()
  @IsOptional()
  images?: string[];

}
