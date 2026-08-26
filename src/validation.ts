import type { OvertimeFormData } from './types.ts';

export type ValidationErrors = Partial<Record<keyof OvertimeFormData, string>>;

function parseTimeToMinutes(value: string): number {
  const [hourText, minuteText] = value.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  return hour * 60 + minute;
}

function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

export function validateOvertimeForm(data: OvertimeFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (isBlank(data.name)) {
    errors.name = '请输入姓名';
  } else if (data.name.trim().length < 2) {
    errors.name = '姓名至少 2 个字符';
  }

  if (isBlank(data.employeeId)) {
    errors.employeeId = '请输入工号';
  } else if (!/^\d{4,10}$/.test(data.employeeId)) {
    errors.employeeId = '工号需为 4-10 位数字';
  }

  if (isBlank(data.department)) {
    errors.department = '请输入部门';
  }

  if (isBlank(data.date)) {
    errors.date = '请选择加班日期';
  }

  if (isBlank(data.startTime)) {
    errors.startTime = '请选择开始时间';
  }

  if (isBlank(data.endTime)) {
    errors.endTime = '请选择结束时间';
  }

  if (!errors.startTime && !errors.endTime) {
    const start = parseTimeToMinutes(data.startTime);
    const end = parseTimeToMinutes(data.endTime);

    if (Number.isNaN(start) || Number.isNaN(end)) {
      errors.endTime = '时间格式不正确';
    } else if (end <= start) {
      errors.endTime = '结束时间必须晚于开始时间';
    } else if (end - start > 16 * 60) {
      errors.endTime = '单次加班时长不能超过 16 小时';
    }
  }

  if (isBlank(data.reason)) {
    errors.reason = '请输入加班事由';
  } else if (data.reason.trim().length < 5) {
    errors.reason = '加班事由至少 5 个字符';
  }

  return errors;
}
