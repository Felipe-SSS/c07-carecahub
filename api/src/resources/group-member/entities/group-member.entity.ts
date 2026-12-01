import { ApiProperty } from '@nestjs/swagger';
import type { groupMembers } from '../../../drizzle/schema/entities/group-member.js';

export class GroupMemberEntity {
  @ApiProperty({ example: 1 })
  groupId: number;

  @ApiProperty({ example: 2 })
  studentId: number;

  @ApiProperty({ example: false })
  isLeader: boolean;

  @ApiProperty({ type: Date, example: '2026-12-01T15:30:00.000Z' })
  joinedAt: Date;

  constructor(member: typeof groupMembers.$inferSelect) {
    this.groupId = member.groupId;
    this.studentId = member.studentId;
    this.isLeader = member.isLeader === 1;
    this.joinedAt = member.joinedAt;
  }
}
