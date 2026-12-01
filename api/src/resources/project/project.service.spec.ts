import { NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import type { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { ProjectService } from './project.service.js';

describe('ProjectService', () => {
  it('stores project fields and returns the created project', async () => {
    const dto = {
      name: 'CarecaHub',
      description: 'Gestão de projetos acadêmicos',
      dependencyManager: 'yarn',
      tecnologies: ['NestJS', 'MySQL'],
      repositoryType: 'Multirepo' as const,
    };
    const project = { id: 7, ...dto };
    const values = vi.fn(() => ({ $returningId: async () => [{ id: 7 }] }));
    const service = new ProjectService({
      db: {
        insert: () => ({ values }),
        select: () => ({ from: () => ({ where: async () => [project] }) }),
      },
    } as unknown as DrizzleService);

    await expect(service.create(dto)).resolves.toEqual(project);
    expect(values).toHaveBeenCalledWith({
      ...dto,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  it('reports a missing project when logical deletion affects no row', async () => {
    const service = new ProjectService({
      db: {
        update: () => ({
          set: () => ({ where: async () => [{ affectedRows: 0 }] }),
        }),
      },
    } as unknown as DrizzleService);

    await expect(service.delete(7)).rejects.toBeInstanceOf(NotFoundException);
  });
});
