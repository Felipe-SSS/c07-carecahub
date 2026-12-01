import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('application bootstrap', () => {
  it('loads environment variables before bootstrapping Nest', () => {
    const mainSource = readFileSync(join(process.cwd(), 'src/main.ts'), 'utf8');

    expect(mainSource).toContain("import 'dotenv/config';");
  });
});
