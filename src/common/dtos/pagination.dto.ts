import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsPositive, Min } from "class-validator";

export class PaginationDto {
  
  @ApiProperty({
    required: false,
    description: 'Number of items to return',
    example: 10,
    default: 10,
  })
  @IsOptional()
  @IsPositive()
  // Transformar a number
  @Type(() => Number) // Similiar a enableImplicitConversion: true
  limit?: number;

  @ApiProperty({
    required: false,
    description: 'Number of items to skip',
    example: 0,
    default: 0,
  })
  @IsOptional()
  @Min(0)
  @Type(() => Number)
  offset?: number;
}