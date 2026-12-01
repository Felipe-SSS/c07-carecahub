import type { Student } from '@db';
import { ApiProperty } from '@nestjs/swagger';

export class StudentEntity implements Student {
  @ApiProperty({ example: 2 })
  id: number;
  @ApiProperty({ example: 20001 })
  registration: number;
  @ApiProperty({ example: 'A' })
  classroom: string;

  constructor(student: Student) {
    Object.assign(this, student);
  }
}
