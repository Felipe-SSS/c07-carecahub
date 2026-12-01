import { ApiProperty } from '@nestjs/swagger';
import type { Project } from '@db';

export class ProjectEntity implements Project {
  @ApiProperty({ type: Number, example: 1 })
  id: number;

  @ApiProperty({ type: String, example: 'CarecaHub' })
  name: string;

  @ApiProperty({
    type: String,
    example: 'Plataforma para acompanhar projetos acadêmicos',
  })
  description: string;

  @ApiProperty({ type: String, example: 'yarn' })
  dependencyManager: string;

  @ApiProperty({ type: [String], example: ['NestJS', 'MySQL'] })
  tecnologies: Project['tecnologies'];

  @ApiProperty({ enum: ['Monorepo', 'Multirepo'], example: 'Multirepo' })
  repositoryType: Project['repositoryType'];

  @ApiProperty({ type: Date, example: '2026-12-01T11:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ type: Date, example: '2026-12-01T11:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ type: Date, nullable: true, example: null })
  deletedAt: Date | null;

  constructor(project: Project) {
    Object.assign(this, project);
  }
}
