import { PickType } from '@nestjs/swagger';
import { CreateGroupMemberDto } from './create-group-member.dto.js';

export class UpdateGroupMemberDto extends PickType(CreateGroupMemberDto, [
  'isLeader',
] as const) {}
