import { Module } from '@nestjs/common';
import { GroupMemberController } from './group-member.controller.js';
import { GroupMemberService } from './group-member.service.js';

@Module({
  controllers: [GroupMemberController],
  providers: [GroupMemberService],
})
export class GroupMemberModule {}
