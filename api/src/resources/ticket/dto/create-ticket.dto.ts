import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';

export class CreateTicketDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  projectId: number;

  @ApiPropertyOptional({ example: 2, nullable: true, type: Number })
  @IsOptional()
  @IsInt()
  @Min(1)
  assigneeId?: number | null;

  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(1)
  creatorId: number;

  @ApiProperty({
    example: 'Implement authentication',
    minLength: 1,
    maxLength: 45,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 45)
  title: string;

  @ApiPropertyOptional({
    example: 'Implement JWT authentication endpoints',
    nullable: true,
    type: String,
  })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({
    example: '2026-12-15T18:00:00.000Z',
    nullable: true,
    type: Date,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date | null;

  @ApiProperty({ example: 'TODO', minLength: 1, maxLength: 15 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 15)
  column: string;
}
