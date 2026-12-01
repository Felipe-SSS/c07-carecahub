import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class FindTeacherDto {
  @ApiPropertyOptional({ example: 'Terças, 10h às 12h', description: 'Filtra pelo horário de consulta' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  consultationHours?: string;
}
