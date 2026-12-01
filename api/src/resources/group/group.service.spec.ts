import { ConflictException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import type { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { GroupService } from './group.service.js';

describe('GroupService', () => {
  it('rejects a project that is missing or no longer active', async () => {
    const insert = vi.fn();
    const transaction = {
      select: () => ({
        from: () => ({ where: () => ({ for: async () => [] }) }),
      }),
      insert,
    };
    const service = new GroupService({
      db: {
        transaction: (callback: (tx: typeof transaction) => unknown) =>
          callback(transaction),
      },
    } as unknown as DrizzleService);

    await expect(
      service.create({ friendlyId: 'C07', projectId: 1 }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(insert).not.toHaveBeenCalled();
  });

  it('translates the unique project link violation into a conflict', async () => {
    const transaction = {
      select: () => ({
        from: () => ({ where: () => ({ for: async () => [{ id: 1 }] }) }),
      }),
      insert: () => ({
        values: () => ({
          $returningId: async () => {
            throw new Error('insert failed', {
              cause: { code: 'ER_DUP_ENTRY' },
            });
          },
        }),
      }),
    };
    const service = new GroupService({
      db: {
        transaction: (callback: (tx: typeof transaction) => unknown) =>
          callback(transaction),
      },
    } as unknown as DrizzleService);

    await expect(
      service.create({ friendlyId: 'C07', projectId: 1 }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
