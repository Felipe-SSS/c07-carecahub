type UniqueViolation = {
  code?: '23505' | 'ER_DUP_ENTRY';
  errno?: 1062;
};

export function isUniqueViolation(error: unknown): error is UniqueViolation {
  return hasDatabaseError(error, ['23505', 'ER_DUP_ENTRY'], [1062]);
}

export function isForeignKeyViolation(error: unknown): boolean {
  return hasDatabaseError(
    error,
    ['ER_ROW_IS_REFERENCED_2', 'ER_NO_REFERENCED_ROW_2'],
    [1451, 1452],
  );
}

function hasDatabaseError(
  error: unknown,
  codes: string[],
  numbers: number[],
): boolean {
  const visited = new Set<object>();
  let currentError = error;

  while (
    typeof currentError === 'object' &&
    currentError !== null &&
    !visited.has(currentError)
  ) {
    visited.add(currentError);

    const { code, errno, cause } = currentError as {
      code?: unknown;
      errno?: unknown;
      cause?: unknown;
    };

    if (
      (typeof code === 'string' && codes.includes(code)) ||
      (typeof errno === 'number' && numbers.includes(errno))
    ) {
      return true;
    }

    currentError = cause;
  }

  return false;
}
