import type { ApplicantReport, ApplicantSummary, OvertimeFormData } from './types.ts';

const mockApplicants: ApplicantReport[] = [
  {
    id: 'u-1001',
    name: '张三',
    employeeId: '1024',
    department: '研发部',
    requestCount: 3,
    totalHours: 9.5,
    lastApplyDate: '2026-08-21',
    records: [
      { date: '2026-08-10', startTime: '18:30', endTime: '21:30', hours: 3, reason: '加班申请', status: '已通过' },
      { date: '2026-08-16', startTime: '19:00', endTime: '22:00', hours: 3, reason: '加班申请', status: '已通过' },
      { date: '2026-08-21', startTime: '18:30', endTime: '22:00', hours: 3.5, reason: '加班申请', status: '待审批' },
    ],
  },
  {
    id: 'u-1002',
    name: '李四',
    employeeId: '2088',
    department: '产品部',
    requestCount: 2,
    totalHours: 5,
    lastApplyDate: '2026-08-20',
    records: [
      { date: '2026-08-11', startTime: '18:00', endTime: '20:00', hours: 2, reason: '申请加班', status: '已通过' },
      { date: '2026-08-20', startTime: '18:30', endTime: '21:30', hours: 3, reason: '申请加班', status: '待审批' },
    ],
  },
  {
    id: 'u-1003',
    name: '王五',
    employeeId: '3566',
    department: '运营部',
    requestCount: 2,
    totalHours: 6.5,
    lastApplyDate: '2026-08-22',
    records: [
      { date: '2026-08-15', startTime: '18:00', endTime: '21:00', hours: 3, reason: '紧急报告', status: '已通过' },
      { date: '2026-08-22', startTime: '18:30', endTime: '22:00', hours: 3.5, reason: '紧急报告', status: '待审批' },
    ],
  },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function submitOvertimeApplication(_payload: OvertimeFormData): Promise<{ id: string; message: string }> {
  await delay(200);
  return {
    id: `OT-${Date.now()}`,
    message: '提交成功，已进入审批流程',
  };
}

export async function fetchApplicantSummaries(): Promise<ApplicantSummary[]> {
  await delay(200);
  return mockApplicants.map(({ records, ...summary }) => ({ ...summary }));
}

export async function fetchApplicantDetail(applicantId: string): Promise<ApplicantReport> {
  await delay(200);
  const detail = mockApplicants.find((item) => item.id === applicantId);
  if (!detail) {
    throw new Error(`找不到申请人：${applicantId}`);
  }
  return detail;
}
