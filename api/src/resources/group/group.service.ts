import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, getTableColumns, isNull, like } from 'drizzle-orm';
import { groups } from '../../drizzle/schema/entities/group.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { isUniqueViolation } from '../../utils/query-violations.js';
import { assertActiveProject } from '../project/active-project.js';
import { CreateGroupDto } from './dto/create-group.dto.js';
import { FindGroupDto } from './dto/find-group.dto.js';
import { UpdateGroupDto } from './dto/update-group.dto.js';
import { GroupEntity } from './entities/group.entity.js';

const groupFields = getTableColumns(groups);

function activeGroup(id: number) {
  return and(eq(groups.id, id), isNull(groups.deletedAt));
}

function translateGroupConflict(error: unknown): never {
  if (isUniqueViolation(error)) {
    throw new ConflictException('This project is already linked to a group');
  }

  throw error;
}

@Injectable()
export class GroupService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateGroupDto): Promise<GroupEntity> {
    const { projectId } = dto;

    try {
      const id = await this.drizzleService.db.transaction(
        async (transaction) => {
          if (projectId !== undefined && projectId !== null) {
            await assertActiveProject(transaction, projectId);
          }

          const now = new Date();
          const [inserted] = await transaction
            .insert(groups)
            .values({ ...dto, createdAt: now, updatedAt: now })
            .$returningId();

          return inserted.id;
        },
      );

      return this.findOne(id);
    } catch (error) {
      translateGroupConflict(error);
    }
  }

  async findAll({ friendlyId }: FindGroupDto = {}): Promise<GroupEntity[]> {
    const result = await this.drizzleService.db
      .select(groupFields)
      .from(groups)
      .where(and(isNull(groups.deletedAt), friendlyId ? like(groups.friendlyId, `%${friendlyId}%`) : undefined));

    return result.map((group) => new GroupEntity(group));
  }

  async findOne(id: number): Promise<GroupEntity> {
    const [group] = await this.drizzleService.db
      .select(groupFields)
      .from(groups)
      .where(activeGroup(id));

    if (!group) {
      throw new NotFoundException(`Group with id ${id} was not found`);
    }

    return new GroupEntity(group);
  }

  async update(id: number, dto: UpdateGroupDto): Promise<GroupEntity> {
    await this.findOne(id);

    try {
      const { projectId } = dto;
      await this.drizzleService.db.transaction(async (transaction) => {
        if (projectId !== undefined && projectId !== null) {
          await assertActiveProject(transaction, projectId);
        }

        await transaction
          .update(groups)
          .set({ ...dto, updatedAt: new Date() })
          .where(activeGroup(id));
      });
    } catch (error) {
      translateGroupConflict(error);
    }

    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const now = new Date();
    const [result] = await this.drizzleService.db
      .update(groups)
      .set({ deletedAt: now, updatedAt: now })
      .where(activeGroup(id));

    if (!result.affectedRows) {
      throw new NotFoundException(`Group with id ${id} was not found`);
    }
  }
}
