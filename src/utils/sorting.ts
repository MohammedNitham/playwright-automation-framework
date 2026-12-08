export type SortDirection = 'ascending' | 'descending';

function compare(a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

/** Returns a sorted copy without mutating the input. */
export function sortValues<T extends string | number>(values: readonly T[], direction: SortDirection): T[] {
  const sorted = [...values].sort(compare);
  return direction === 'ascending' ? sorted : sorted.reverse();
}

export function isSorted(values: readonly (string | number)[], direction: SortDirection): boolean {
  return values.every((value, index) => {
    if (index === 0) return true;
    const order = compare(values[index - 1], value);
    return direction === 'ascending' ? order <= 0 : order >= 0;
  });
}
