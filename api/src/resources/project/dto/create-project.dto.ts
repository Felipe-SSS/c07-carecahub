import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';
import { projects } from '../../../drizzle/schema/entities/project.js';

export class CreateProjectDto {
  @ApiProperty({ type: String, example: 'CarecaHub', maxLength: 45 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(45)
  name: string;

  @ApiProperty({
    type: String,
    example: 'Plataforma para acompanhar projetos acadêmicos',
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  description: string;

  @ApiProperty({ type: String, example: 'yarn', maxLength: 15 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  dependencyManager: string;

  @ApiProperty({ type: [String], example: ['NestJS', 'MySQL'] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  tecnologies: string[];

  @ApiProperty({
    enum: projects.repositoryType.enumValues,
    example: 'Multirepo',
  })
  @IsIn(projects.repositoryType.enumValues)
  repositoryType: (typeof projects.repositoryType.enumValues)[number];
}
