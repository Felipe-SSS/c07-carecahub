import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';

export class CreateStudentDto {
  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  id: number;

  @ApiProperty({ example: 20001 })
  @IsInt()
  @Min(1)
  registration: number;

  @ApiProperty({ example: 'A', minLength: 1, maxLength: 1 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 1)
  classroom: string;
}
