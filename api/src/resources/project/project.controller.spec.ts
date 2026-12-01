import { vi } from 'vitest';
import { ProjectController } from './project.controller.js';
import type { ProjectService } from './project.service.js';

describe('ProjectController', () => {
  it('delegates a lookup by numeric ID to the service', async () => {
    const result = { id: 7 };
    const findOne = vi.fn(async () => result);
    const controller = new ProjectController({
      findOne,
    } as unknown as ProjectService);

    await expect(controller.findOne(7)).resolves.toBe(result);
    expect(findOne).toHaveBeenCalledWith(7);
  });
});
