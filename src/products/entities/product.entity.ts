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

@Entity({
  name: 'products',
  synchronize: true,
})
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text', { unique: true })
  title: string;

  @Column('float', { default: 0 })
  price: number;

  @Column({
    type: 'text',
    nullable: true,
    default: null,
  })
  description: string;

  @Column('text', { unique: true })
  slug: string;

  @Column('int', { default: 0 })
  stock: number;

  @Column('text', { array: true })
  sizes: string[];

  @Column('text')
  gender: string;

  // tags
  @Column('text', { array: true, default: [] })
  tags: string[];

  //images
  // Como un producto puede tener muchas imágenes, se usa OneToMany
  // La relación se define en el otro lado (ProductImage)
  // Un producto puede tener muchas imágenes, pero una imagen pertenece a un solo producto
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
