import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateMentorDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  id: number;

  @ApiProperty({ example: 10001 })
  @IsInt()
  @Min(1)
  registration: number;

  @ApiProperty({ example: 'Segundas, 14h às 16h', maxLength: 40 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  consultationHours: string;
}
