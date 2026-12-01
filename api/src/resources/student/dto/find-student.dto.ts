import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class FindStudentDto {
  @ApiPropertyOptional({ example: 20001, description: 'Filtra pela matrícula do estudante' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  registration?: number;
}
