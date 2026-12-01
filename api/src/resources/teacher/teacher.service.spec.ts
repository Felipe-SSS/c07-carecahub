import type { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { TeacherService } from './teacher.service.js';

describe('TeacherService', () => {
  it('physically deletes an existing teacher specialization', async () => {
    const deletedIds: number[] = [];
    const db = {
      select: () => ({ from: () => ({ where: async () => [{ id: 7, consultationHours: 'Tuesday, 10h' }] }) }),
      delete: () => ({ where: async () => deletedIds.push(7) }),
    };
    const service = new (TeacherService as unknown as new (drizzle: DrizzleService) => TeacherService)(
      { db } as unknown as DrizzleService,
    );

    await expect(service.delete(7)).resolves.toBeUndefined();
    expect(deletedIds).toEqual([7]);
  });
});
