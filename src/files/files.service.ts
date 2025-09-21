import { join } from 'path';

import { BadRequestException, Injectable } from '@nestjs/common';
import { existsSync } from 'fs';

@Injectable()
export class FilesService {
  getStaticProductImage(imageName: string) {

    // Obtener la ruta de la imagen
    const path = join(__dirname, '../../static/products', imageName);

    // Verificar si la imagen existe
    if (!existsSync(path))
      throw new BadRequestException(
        `No product image found with name ${imageName}`,
      );

    return path;
  }
}
