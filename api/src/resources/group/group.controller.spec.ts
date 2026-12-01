import { vi } from 'vitest';
import { GroupController } from './group.controller.js';
import type { GroupService } from './group.service.js';

describe('GroupController', () => {
  it('delegates a lookup by numeric ID to the service', async () => {
    const result = { id: 7 };
    const findOne = vi.fn(async () => result);
    const controller = new GroupController({
      findOne,
    } as unknown as GroupService);

    await expect(controller.findOne(7)).resolves.toBe(result);
    expect(findOne).toHaveBeenCalledWith(7);
  });
});
