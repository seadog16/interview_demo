import type { ApplicantSummary } from './types.ts';

export interface DepartmentStats {
  departments: string[];
  totalHours: number[];
}

export function buildDepartmentStats(summaries: ApplicantSummary[]): DepartmentStats {
  const map = new Map<string, number>();

  for (const item of summaries) {
    map.set(item.department, (map.get(item.department) ?? 0) + item.totalHours);
  }

  const entries = [...map.entries()].sort((a, b) => b[1] - a[1]);
  return {
    departments: entries.map(([department]) => department),
    totalHours: entries.map(([, hours]) => Number(hours.toFixed(1))),
  };
}
