import type { Teacher } from '@db';
import { ApiProperty } from '@nestjs/swagger';

export class TeacherEntity implements Teacher {
  @ApiProperty({ example: 7 })
  id: number;
  @ApiProperty({ example: 'Terças, 10h às 12h' })
  consultationHours: string;

  constructor(teacher: Teacher) {
    Object.assign(this, teacher);
  }
}
