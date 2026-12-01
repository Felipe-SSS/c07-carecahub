import { ApiProperty } from '@nestjs/swagger';
import type { Group } from '@db';

export class GroupEntity implements Group {
  @ApiProperty({ type: Number, example: 1 })
  id: number;

  @ApiProperty({ type: String, example: 'C07' })
  friendlyId: string;

  @ApiProperty({ type: Number, example: 1, nullable: true })
  projectId: number | null;

  @ApiProperty({ type: Date, example: '2026-12-01T11:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ type: Date, example: '2026-12-01T11:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ type: Date, nullable: true, example: null })
  deletedAt: Date | null;

  constructor(group: Group) {
    Object.assign(this, group);
  }
}
