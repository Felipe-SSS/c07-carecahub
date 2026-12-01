import { NotFoundException } from '@nestjs/common';
import type { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { StudentService } from './student.service.js';

describe('StudentService', () => {
  it('rejects creation for a missing or soft-deleted user', async () => {
    const db = {
      select: () => ({ from: () => ({ where: async () => [] }) }),
    };
    const service = new (StudentService as unknown as new (drizzle: DrizzleService) => StudentService)(
      { db } as unknown as DrizzleService,
    );

    await expect(service.create({ id: 7, registration: 20001, classroom: 'A' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
