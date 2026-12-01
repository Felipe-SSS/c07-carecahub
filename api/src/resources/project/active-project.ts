import { NotFoundException } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { projects } from '../../drizzle/schema/entities/project.js';
import type { DrizzleTransactionClient } from '../../providers/drizzle/drizzle.service.js';

export async function assertActiveProject(
  transaction: DrizzleTransactionClient,
  projectId: number,
): Promise<void> {
  const [project] = await transaction
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
    .for('share');

  if (!project) {
    throw new NotFoundException(`Project with id ${projectId} was not found`);
  }
}
