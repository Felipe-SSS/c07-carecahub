import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class FindMentorDto {
  @ApiPropertyOptional({ example: 10001, description: 'Filtra pela matrícula do mentor' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  registration?: number;
}
