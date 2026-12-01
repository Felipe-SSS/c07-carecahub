import { Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, getTableColumns, isNull, like } from 'drizzle-orm';
import { projects } from '../../drizzle/schema/entities/project.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { FindProjectDto } from './dto/find-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { ProjectEntity } from './entities/project.entity.js';

const projectFields = getTableColumns(projects);

function activeProject(id: number) {
  return and(eq(projects.id, id), isNull(projects.deletedAt));
}

@Injectable()
export class ProjectService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateProjectDto): Promise<ProjectEntity> {
    const now = new Date();
    const [{ id }] = await this.drizzleService.db
      .insert(projects)
      .values({ ...dto, createdAt: now, updatedAt: now })
      .$returningId();

    return this.findOne(id);
  }

  async findAll({ name }: FindProjectDto = {}): Promise<ProjectEntity[]> {
    const result = await this.drizzleService.db
      .select(projectFields)
      .from(projects)
      .where(and(isNull(projects.deletedAt), name ? like(projects.name, `%${name}%`) : undefined));

    return result.map((project) => new ProjectEntity(project));
  }

  async findOne(id: number): Promise<ProjectEntity> {
    const [project] = await this.drizzleService.db
      .select(projectFields)
      .from(projects)
      .where(activeProject(id));

    if (!project) {
      throw new NotFoundException(`Project with id ${id} was not found`);
    }

    return new ProjectEntity(project);
  }

  async update(id: number, dto: UpdateProjectDto): Promise<ProjectEntity> {
    await this.drizzleService.db
      .update(projects)
      .set({ ...dto, updatedAt: new Date() })
      .where(activeProject(id));

    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const now = new Date();
    const [result] = await this.drizzleService.db
      .update(projects)
      .set({ deletedAt: now, updatedAt: now })
      .where(activeProject(id));

    if (!result.affectedRows) {
      throw new NotFoundException(`Project with id ${id} was not found`);
    }
  }
}
