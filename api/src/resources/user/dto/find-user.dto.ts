import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class FindUserDto {
  @ApiPropertyOptional({ example: 'Ada', description: 'Filtra por trecho do nome do usuário' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(45)
  name?: string;
}
