import { describe, expect, it } from 'vitest';
import { validateOvertimeForm } from './validation.ts';

describe('validateOvertimeForm', () => {
  it('returns required field errors', () => {
    const errors = validateOvertimeForm({
      name: '',
      employeeId: '',
      department: '',
      date: '',
      startTime: '',
      endTime: '',
      reason: '',
    });

    expect(errors).toEqual({
      name: '请输入姓名',
      employeeId: '请输入工号',
      department: '请输入部门',
      date: '请选择加班日期',
      startTime: '请选择开始时间',
      endTime: '请选择结束时间',
      reason: '请输入加班事由',
    });
  });

  it('checks format and time relationship', () => {
    const errors = validateOvertimeForm({
      name: 'A',
      employeeId: 'abc',
      department: '研发部',
      date: '2026-08-25',
      startTime: '21:00',
      endTime: '20:00',
      reason: '短',
    });

    expect(errors).toEqual({
      name: '姓名至少 2 个字符',
      employeeId: '工号需为 4-10 位数字',
      endTime: '结束时间必须晚于开始时间',
      reason: '加班事由至少 5 个字符',
    });
  });

  it('passes valid payload', () => {
    const errors = validateOvertimeForm({
      name: '张晨',
      employeeId: '1024',
      department: '研发部',
      date: '2026-08-25',
      startTime: '18:30',
      endTime: '21:30',
      reason: '版本上线前回归测试',
    });

    expect(errors).toEqual({});
  });
});
