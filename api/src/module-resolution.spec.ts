import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDirectory = join(process.cwd(), 'src');

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      return sourceFiles(entryPath);
    }

    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts')
      ? [entryPath]
      : [];
  });
}

describe('runtime module resolution', () => {
  it('does not use TypeScript-only @ aliases in executable source files', () => {
    const filesUsingAliases = sourceFiles(sourceDirectory).filter((file) =>
      /from ['"]@\//.test(readFileSync(file, 'utf8')),
    );

    expect(filesUsingAliases).toEqual([]);
  });
});
