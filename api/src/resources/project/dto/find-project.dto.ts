import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class FindProjectDto {
  @ApiPropertyOptional({ example: 'CarecaHub', description: 'Filtra por trecho do nome do projeto' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(45)
  name?: string;
}
