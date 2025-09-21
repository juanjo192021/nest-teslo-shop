import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage } from 'multer';

import { fileFilter, fileNamer } from './helpers';
import { FilesService } from './files.service';
import { ok } from 'assert';
import { ConfigService } from '@nestjs/config';

@Controller('files')
export class FilesController {
  constructor(
    private readonly filesService: FilesService,
    private readonly configService: ConfigService,
  ) {}

  @Get('product/:imageName')
  findProductImage(
    @Res() res, // Respuesta personalizada de Express que se sobrepone a la de Nest
    @Param('imageName') imageName: string,
  ) {
    const path = this.filesService.getStaticProductImage(imageName);

    // Otra forma de enviar la respuesta esto se salta interceptores y algunos
    // componentes del ciclo de vida de Nest
    // res.status().json({
    //   ok: false,
    //   path
    // })

    return res.sendFile(path);
  }

  @Post('product')
  // Interpector para manejar la subida de archivos
  // No utilizarlo para grandes servicios
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: fileFilter,
      //limits: { fileSize: 1024 * 1024 * 5 }, // 5MB
      storage: diskStorage({
        destination: './static/products',
        filename: fileNamer,
      }),
    }),
  )
  uploadProductImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Make sure that the file is an image');
    }

    const secureUrl = `${this.configService.get('HOST_API')}/files/product/${file.filename}`;

    return secureUrl;
  }
}
