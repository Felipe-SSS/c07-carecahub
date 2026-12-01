import { ApiProperty } from '@nestjs/swagger';
import type { repositories } from '../../../drizzle/schema/entities/repository.js';

type Repository = typeof repositories.$inferSelect;

export class RepositoryEntity implements Repository {
  @ApiProperty({ type: Number, example: 1 })
  id: number;

  @ApiProperty({ type: Number, example: 1 })
  projectId: number;

  @ApiProperty({ type: String, example: 'https://github.com/c07/carecahub' })
  githubUrl: string;

  @ApiProperty({ type: Number, example: 1 })
  includedInOrganization: number;

  @ApiProperty({ type: Date, example: '2026-12-01T11:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ type: Date, example: '2026-12-01T11:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ type: Date, nullable: true, example: null })
  deletedAt: Date | null;

  constructor(repository: Repository) {
    Object.assign(this, repository);
  }
}
