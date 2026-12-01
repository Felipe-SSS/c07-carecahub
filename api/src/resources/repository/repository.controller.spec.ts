import { vi } from 'vitest';
import { RepositoryController } from './repository.controller.js';
import type { RepositoryService } from './repository.service.js';

describe('RepositoryController', () => {
  it('delegates a lookup by numeric ID to the service', async () => {
    const result = { id: 7 };
    const findOne = vi.fn(async () => result);
    const controller = new RepositoryController({
      findOne,
    } as unknown as RepositoryService);

    await expect(controller.findOne(7)).resolves.toBe(result);
    expect(findOne).toHaveBeenCalledWith(7);
  });
});
