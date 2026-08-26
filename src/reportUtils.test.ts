import { describe, expect, it } from 'vitest';
import { buildDepartmentStats } from './reportUtils.ts';

describe('buildDepartmentStats', () => {
  it('aggregates and sorts total hours by department', () => {
    const result = buildDepartmentStats([
      { id: '1', name: 'A', employeeId: '1001', department: '研发部', requestCount: 1, totalHours: 3, lastApplyDate: '2026-08-01' },
      { id: '2', name: 'B', employeeId: '1002', department: '产品部', requestCount: 1, totalHours: 5.5, lastApplyDate: '2026-08-02' },
      { id: '3', name: 'C', employeeId: '1003', department: '研发部', requestCount: 2, totalHours: 4, lastApplyDate: '2026-08-03' },
    ]);

    expect(result).toEqual({
      departments: ['研发部', '产品部'],
      totalHours: [7, 5.5],
    });
  });
});
