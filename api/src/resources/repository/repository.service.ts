import { Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, getTableColumns, isNull } from 'drizzle-orm';
import { repositories } from '../../drizzle/schema/entities/repository.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { assertActiveProject } from '../project/active-project.js';
import { CreateRepositoryDto } from './dto/create-repository.dto.js';
import { FindRepositoryDto } from './dto/find-repository.dto.js';
import { UpdateRepositoryDto } from './dto/update-repository.dto.js';
import { RepositoryEntity } from './entities/repository.entity.js';

const repositoryFields = getTableColumns(repositories);

function activeRepository(id: number) {
  return and(eq(repositories.id, id), isNull(repositories.deletedAt));
}

@Injectable()
export class RepositoryService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateRepositoryDto): Promise<RepositoryEntity> {
    const id = await this.drizzleService.db.transaction(async (transaction) => {
      await assertActiveProject(transaction, dto.projectId);

      const now = new Date();
      const [inserted] = await transaction
        .insert(repositories)
        .values({ ...dto, createdAt: now, updatedAt: now })
        .$returningId();

      return inserted.id;
    });

    return this.findOne(id);
  }

  async findAll({ projectId }: FindRepositoryDto = {}): Promise<RepositoryEntity[]> {
    const result = await this.drizzleService.db
      .select(repositoryFields)
      .from(repositories)
      .where(and(isNull(repositories.deletedAt), projectId === undefined ? undefined : eq(repositories.projectId, projectId)));

    return result.map((repository) => new RepositoryEntity(repository));
  }

  async findOne(id: number): Promise<RepositoryEntity> {
    const [repository] = await this.drizzleService.db
      .select(repositoryFields)
      .from(repositories)
      .where(activeRepository(id));

    if (!repository) {
      throw new NotFoundException(`Repository with id ${id} was not found`);
    }

    return new RepositoryEntity(repository);
  }

  async update(
    id: number,
    dto: UpdateRepositoryDto,
  ): Promise<RepositoryEntity> {
    await this.findOne(id);

    const { projectId } = dto;
    await this.drizzleService.db.transaction(async (transaction) => {
      if (projectId !== undefined) {
        await assertActiveProject(transaction, projectId);
      }

      await transaction
        .update(repositories)
        .set({ ...dto, updatedAt: new Date() })
        .where(activeRepository(id));
    });

    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const now = new Date();
    const [result] = await this.drizzleService.db
      .update(repositories)
      .set({ deletedAt: now, updatedAt: now })
      .where(activeRepository(id));

    if (!result.affectedRows) {
      throw new NotFoundException(`Repository with id ${id} was not found`);
    }
  }
}
