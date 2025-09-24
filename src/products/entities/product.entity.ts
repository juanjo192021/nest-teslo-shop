import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ProductImage } from './product-image.entity';
import { User } from 'src/auth/entities/user.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({
  name: 'products',
  synchronize: true,
})
export class Product {

  @ApiProperty({
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    description: 'Product ID',
    uniqueItems: true,
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    example: 'Product Title',
    description: 'Product title',
  })
  @Column('text', { unique: true })
  title: string;

  @ApiProperty({
    example: 100,
    description: 'Product price',
  })
  @Column('float', { default: 0 })
  price: number;

  @ApiProperty({
    example: 'Product description',
    description: 'Product description',
  })
  @Column({
    type: 'text',
    nullable: true,
    default: null,
  })
  description: string;

  @ApiProperty({
    example: 'product-title',
    description: 'Product slug - for SEO',
    uniqueItems: true,
  })
  @Column('text', { unique: true })
  slug: string;

  @ApiProperty({
    example: 0,
    description: 'Product stock',
  })
  @Column('int', { default: 0 })
  stock: number;

  @ApiProperty({
    example: ['S', 'M', 'L'],
    description: 'Product sizes',
  })
  @Column('text', { array: true })
  sizes: string[];

  @ApiProperty({
    example: 'M',
    description: 'Product gender',
  })
  @Column('text')
  gender: string;

  // tags
  @ApiProperty({
    example: ['shirt', 't-shirt', 'clothes'],
    description: 'Product tags',
    default: [],
  })
  @Column('text', { array: true, default: [] })
  tags: string[];

  //images
  // Como un producto puede tener muchas imágenes, se usa OneToMany
  // La relación se define en el otro lado (ProductImage)
  // Un producto puede tener muchas imágenes, pero una imagen pertenece a un solo producto
  @ApiProperty({
    example: [{ url: 'http://example.com/image1.jpg' }, { url: 'http://example.com/image2.jpg' }],
    description: 'Product images',
    //type: () => [ProductImage],
  })
  @OneToMany(() => ProductImage, (productImage) => productImage.product, {
    cascade: true, // Si se guarda un producto, se guardan sus imágenes automáticamente
    eager: true, // Siempre que se consulte un producto, se traerán sus imágenes automáticamente
  })
  images?: ProductImage[];

  @ManyToOne(() => User, (user) => user.product, { eager: true })
  user: User;

  @BeforeInsert()
  // Antes de insertar el producto en la base de datos, se ejecuta este método
  checkSlugInsert() {
    if (!this.slug) {
      this.slug = this.title;
    }
    this.slug = this.slug
      .toLowerCase()
      .replaceAll(' ', '_')
      .replaceAll("'", '');
  }

  @BeforeUpdate()
  // Antes de actualizar el producto en la base de datos, se ejecuta este método
  checkSlugUpdate() {
    this.slug = this.slug
      .toLowerCase()
      .replaceAll(' ', '_')
      .replaceAll("'", '');
  }
}
