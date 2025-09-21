import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Product } from "./product.entity";

@Entity({
  name: 'product_images',
  synchronize: true,
})
export class ProductImage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("text")
  url: string;

  // Relación ManyToOne con Product
  // Muchas imágenes pueden pertenecer a un solo producto
  // El segundo parámetro es una función que retorna la propiedad del otro lado de la relación
  @ManyToOne(
    () => Product, 
    (product) => product.images, {
      onDelete: 'CASCADE', // Si se elimina un producto, se eliminan sus imágenes
      //eager: true // Siempre cargar las imágenes cuando se cargue el producto
    })
  product: Product;

}