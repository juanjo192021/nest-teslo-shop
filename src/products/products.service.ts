import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { validate as isUUID } from 'uuid';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from 'src/common/dtos/pagination.dto';
import { Product, ProductImage } from './entities';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class ProductsService {
  // Crea una propiedad dentro de la clase
  private readonly logger = new Logger('ProductsService');

  // Tratar de usar el patrón Repository de TypeORM
  constructor(
    // Inyectar el repositorio de productos
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    // Inyectar el repositorio de productos
    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,

    // Inyectar el DataSource para manejar transacciones
    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto, user: User) {
    try {
      // Desestructurar para separar las imágenes del resto de los detalles del producto
      // El primer elemento (images) es un array vacío por defecto
      // El operador rest (...) agrupa el resto de las propiedades en un objeto llamado productDetails
      const { images = [], ...productDetails } = createProductDto;

      const product = this.productRepository.create({
        ...productDetails,
        // TypeORM infiere que debe crear nuevas instancias de ProductImage
        images: images.map((image) =>
          this.productImageRepository.create({ url: image }),
        ),
        user, // Usuario que crea el producto
      });
      await this.productRepository.save(product);

      // Se usar el operador spread para devolver el producto junto con las imágenes
      // Tomando el formato de images
      return {...product, images};
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    try {
      const { limit = 10, offset = 0 } = paginationDto;

      const products = await this.productRepository.find({
        take: limit,
        skip: offset,
        relations: { images: true },
      });

      return products.map((product) => ({
        ...product,
        images: (product.images ?? []).map((img) => img.url),
      }));

    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async findOne(term: string) {
    let product: Product | null;

    if (isUUID(term)) {
      product = await this.productRepository.findOneBy({ id: term });
    } else {
      // Query Builder de TypeORM ayuda a hacer consultas más complejas
      const queryBuilder = this.productRepository.createQueryBuilder('prod');
      product = await queryBuilder
        .where('LOWER(title) =:title or LOWER(slug) =:slug', {
          title: term.toLowerCase(),
          slug: term.toLowerCase(),
        })
        .leftJoinAndSelect('prod.images', 'prodImages') // Hacer un join con la tabla de imágenes
        .getOne(); // Esta función devuelve un solo registro de todas las coincidencias
    }

    if (!product) throw new NotFoundException(`Product with ${term} not found`);
    return product;
  }


  async findOnePlain(term: string) {
    const { images = [], ...rest } = await this.findOne(term);
    return {...rest, images: images.map(image => image.url)};
  }


  async update(id: string, updateProductDto: UpdateProductDto, user: User) {


    const { images, ...toUpdate } = updateProductDto;

    // Buscar el producto por id y cargar los nuevos datos
    // Esto prepara la entidad para ser actualizada
    const product = await this.productRepository.preload({
      id,
      ...toUpdate
    });

    if (!product)
      throw new NotFoundException(`Product with id: ${id} not found`);

    // Crear una query runner para manejar la transacción 
    // Una transacción es un conjunto de operaciones que se ejecutan como una sola unidad
    // Si una de las operaciones falla, todas las operaciones se revierten
    // Esto asegura la integridad de los datos
    const queryRunner = this.dataSource.createQueryRunner();
    // Nos conectamos a la base de datos
    await queryRunner.connect();
    // Iniciamos una transacción
    await queryRunner.startTransaction();

    try {
      // Si se envían imagenes, significa que deseamos actualizar las imágenes
      // borrando las antiguas y creando las nuevas
      if (images) {
        // Eliminar por id todas las imágenes asociadas al producto
        // Primer parametro: la entidad a eliminar
        // Segundo parametro: la condición para eliminar
        await queryRunner.manager.delete(ProductImage, { product: { id } });

        // Asignar las nuevas imágenes al producto 
        // Se crean nuevas instancias de ProductImage
        product.images = images.map((image) => 
          this.productImageRepository.create({ url: image })
        );
      }

      product.user = user;

      // Guardar el producto usando el query runner
      // Usamos el manager del query runner para asegurarnos que la operación
      // se ejecute dentro de la transacción
      await queryRunner.manager.save(product);
      // Si todo sale bien, confirmamos la transacción
      await queryRunner.commitTransaction();
      // Liberar el query runner
      await queryRunner.release();

      return this.findOnePlain(id);

    } catch (error) {
      
      // Si algo sale mal, revertimos la transacción
      await queryRunner.rollbackTransaction();
      // Liberar el query runner
      await queryRunner.release();

      this.handleDBExceptions(error);
    }
  }

  async remove(id: string) {

    const product = await this.findOne(id);
    await this.productRepository.remove(product);
  }

  private handleDBExceptions(error: any) {
    if (error.code === '23505') throw new BadRequestException(error.detail);

    this.logger.error(error);

    throw new InternalServerErrorException(
      'Unexpected error, check server logs',
    );
  }

  async deleteAllProducts() {
    const query = this.productRepository.createQueryBuilder('product');

    try {
      return await query
        .delete()
        .where({})
        .execute();

    } catch (error) {
      this.handleDBExceptions(error);
    }

  }
}
