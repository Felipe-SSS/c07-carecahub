import type { Mentor } from '@db';
import { ApiProperty } from '@nestjs/swagger';

export class MentorEntity implements Mentor {
  @ApiProperty({ example: 1 })
  id: number;
  @ApiProperty({ example: 10001 })
  registration: number;
  @ApiProperty({ example: 'Segundas, 14h às 16h' })
  consultationHours: string;

  constructor(mentor: Mentor) {
    Object.assign(this, mentor);
  }
}
