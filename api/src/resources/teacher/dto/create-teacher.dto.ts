import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateTeacherDto {
  @ApiProperty({ example: 7 })
  @IsInt()
  @Min(1)
  id: number;

  @ApiProperty({ example: 'Terças, 10h às 12h', maxLength: 40 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  consultationHours: string;
}
