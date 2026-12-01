import { ConflictException, NotFoundException } from '@nestjs/common';
import type { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { MentorService } from './mentor.service.js';

function createService(selectResults: unknown[][] = [], insertError?: unknown) {
  const db = {
    select: () => ({ from: () => ({ where: async () => selectResults.shift() ?? [] }) }),
    insert: () => ({
      values: () => ({
        $returningId: async () => {
          if (insertError) throw insertError;
          return [{ id: 1 }];
        },
      }),
    }),
  };

  return new (MentorService as unknown as new (drizzle: DrizzleService) => MentorService)(
    { db } as unknown as DrizzleService,
  );
}

describe('MentorService', () => {
  it('rejects creation for a missing or soft-deleted user', async () => {
    const service = createService([[]]);

    await expect(
      service.create({ id: 7, registration: 10001, consultationHours: 'Monday, 14h' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('translates a duplicate registration into conflict', async () => {
    const service = createService([[{ id: 7 }]], { code: 'ER_DUP_ENTRY' });

    await expect(
      service.create({ id: 7, registration: 10001, consultationHours: 'Monday, 14h' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
