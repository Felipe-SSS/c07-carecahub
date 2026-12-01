import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, getTableColumns, isNull, ne } from 'drizzle-orm';
import { groupMembers } from '../../drizzle/schema/entities/group-member.js';
import { groups } from '../../drizzle/schema/entities/group.js';
import { students } from '../../drizzle/schema/entities/student.js';
import { users } from '../../drizzle/schema/entities/user.js';
import {
  type DrizzleDatabase,
  DrizzleService,
  type DrizzleTransactionClient,
} from '../../providers/drizzle/drizzle.service.js';
import { isUniqueViolation } from '../../utils/query-violations.js';
import { CreateGroupMemberDto } from './dto/create-group-member.dto.js';
import { FindGroupMemberDto } from './dto/find-group-member.dto.js';
import { UpdateGroupMemberDto } from './dto/update-group-member.dto.js';
import { GroupMemberEntity } from './entities/group-member.entity.js';

const memberFields = getTableColumns(groupMembers);

function memberKey(groupId: number, studentId: number) {
  return and(
    eq(groupMembers.groupId, groupId),
    eq(groupMembers.studentId, studentId),
  );
}

@Injectable()
export class GroupMemberService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateGroupMemberDto): Promise<GroupMemberEntity> {
    const { groupId, studentId, isLeader = false } = dto;

    try {
      return await this.drizzleService.db.transaction(async (tx) => {
        await this.lockActiveGroup(tx, groupId);
        await this.lockActiveStudent(tx, studentId);
        if (isLeader) await this.assertNoOtherLeader(tx, groupId, studentId);

        await tx.insert(groupMembers).values({
          studentId,
          groupId,
          isLeader: Number(isLeader),
          joinedAt: new Date(),
        });
        return this.readMember(tx, groupId, studentId);
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Este estudante já faz parte do grupo.');
      }
      throw error;
    }
  }

  async findAll({ groupId }: FindGroupMemberDto = {}): Promise<GroupMemberEntity[]> {
    const members = await this.drizzleService.db
      .select(memberFields)
      .from(groupMembers)
      .innerJoin(groups, eq(groups.id, groupMembers.groupId))
      .where(and(isNull(groups.deletedAt), groupId === undefined ? undefined : eq(groupMembers.groupId, groupId)))
      .orderBy(groupMembers.groupId, groupMembers.studentId);

    return members.map((member) => new GroupMemberEntity(member));
  }

  findOne(groupId: number, studentId: number): Promise<GroupMemberEntity> {
    return this.readMember(this.drizzleService.db, groupId, studentId);
  }

  update(
    groupId: number,
    studentId: number,
    { isLeader }: UpdateGroupMemberDto,
  ): Promise<GroupMemberEntity> {
    return this.drizzleService.db.transaction(async (tx) => {
      await this.lockActiveGroup(tx, groupId);
      const member = await this.readMember(tx, groupId, studentId);
      if (isLeader === undefined || isLeader === member.isLeader) return member;

      if (isLeader) {
        await this.lockActiveStudent(tx, studentId);
        await this.assertNoOtherLeader(tx, groupId, studentId);
      }

      await tx
        .update(groupMembers)
        .set({ isLeader: Number(isLeader) })
        .where(memberKey(groupId, studentId));

      return this.readMember(tx, groupId, studentId);
    });
  }

  delete(groupId: number, studentId: number): Promise<void> {
    return this.drizzleService.db.transaction(async (tx) => {
      await this.lockActiveGroup(tx, groupId);
      await this.readMember(tx, groupId, studentId);
      await tx.delete(groupMembers).where(memberKey(groupId, studentId));
    });
  }

  private async readMember(
    db: Pick<DrizzleDatabase, 'select'>,
    groupId: number,
    studentId: number,
  ): Promise<GroupMemberEntity> {
    const [member] = await db
      .select(memberFields)
      .from(groupMembers)
      .innerJoin(groups, eq(groups.id, groupMembers.groupId))
      .where(and(memberKey(groupId, studentId), isNull(groups.deletedAt)));

    if (!member) {
      throw new NotFoundException(
        `Estudante ${studentId} não encontrado no grupo ${groupId}.`,
      );
    }
    return new GroupMemberEntity(member);
  }

  private async lockActiveGroup(
    tx: DrizzleTransactionClient,
    groupId: number,
  ): Promise<void> {
    // Lock before reading members so concurrent requests see the last committed leader.
    const [group] = await tx
      .select({ id: groups.id })
      .from(groups)
      .where(and(eq(groups.id, groupId), isNull(groups.deletedAt)))
      .for('update');
    if (!group) {
      throw new NotFoundException(`Grupo ativo ${groupId} não encontrado.`);
    }
  }

  private async lockActiveStudent(
    tx: DrizzleTransactionClient,
    studentId: number,
  ): Promise<void> {
    const [student] = await tx
      .select({ id: students.id })
      .from(students)
      .innerJoin(users, eq(users.id, students.id))
      .where(and(eq(students.id, studentId), isNull(users.deletedAt)))
      .for('update');
    if (!student) {
      throw new NotFoundException(
        `Estudante ativo ${studentId} não encontrado.`,
      );
    }
  }

  private async assertNoOtherLeader(
    tx: DrizzleTransactionClient,
    groupId: number,
    studentId: number,
  ): Promise<void> {
    const [leader] = await tx
      .select({ studentId: groupMembers.studentId })
      .from(groupMembers)
      .where(
        and(
          eq(groupMembers.groupId, groupId),
          eq(groupMembers.isLeader, 1),
          ne(groupMembers.studentId, studentId),
        ),
      )
      .limit(1);

    if (leader) {
      throw new ConflictException('Este grupo já possui um líder cadastrado.');
    }
  }
}
