import { NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import type { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { RepositoryService } from './repository.service.js';

describe('RepositoryService', () => {
  it('rejects an attempt to update a missing repository', async () => {
    const service = new RepositoryService({
      db: { select: () => ({ from: () => ({ where: async () => [] }) }) },
    } as unknown as DrizzleService);

    await expect(
      service.update(7, { includedInOrganization: 0 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('persists zero when clearing the organization flag', async () => {
    const existing = {
      id: 7,
      projectId: 3,
      githubUrl: 'https://github.com/c07/carecahub',
      includedInOrganization: 1,
    };
    const updated = { ...existing, includedInOrganization: 0 };
    const results = [[existing], [updated]];
    const set = vi.fn(() => ({ where: async () => [{ affectedRows: 1 }] }));
    const tx = { update: () => ({ set }) };
    const service = new RepositoryService({
      db: {
        select: () => ({
          from: () => ({ where: async () => results.shift() }),
        }),
        transaction: (callback: (transaction: typeof tx) => unknown) =>
          callback(tx),
      },
    } as unknown as DrizzleService);

    await expect(
      service.update(7, { includedInOrganization: 0 }),
    ).resolves.toEqual(updated);
    expect(set).toHaveBeenCalledWith({
      includedInOrganization: 0,
      updatedAt: expect.any(Date),
    });
  });
});
