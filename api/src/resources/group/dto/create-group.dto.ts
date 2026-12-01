import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateGroupDto {
  @ApiProperty({ type: String, example: 'C07', maxLength: 30 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  friendlyId: string;

  @ApiPropertyOptional({ type: Number, example: 1, minimum: 1, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  projectId?: number | null;
}
