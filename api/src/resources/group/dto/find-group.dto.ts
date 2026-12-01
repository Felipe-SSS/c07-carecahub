import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class FindGroupDto {
  @ApiPropertyOptional({ example: 'C07', description: 'Filtra pelo identificador amigável do grupo' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  friendlyId?: string;
}
