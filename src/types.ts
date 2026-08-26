export interface OvertimeFormData {
  name: string;
  employeeId: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
}

export interface OvertimeRecord {
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  reason: string;
  status: '已通过' | '待审批';
}

export interface ApplicantReport {
  id: string;
  name: string;
  employeeId: string;
  department: string;
  requestCount: number;
  totalHours: number;
  lastApplyDate: string;
  records: OvertimeRecord[];
}

export type ApplicantSummary = Omit<ApplicantReport, 'records'>;
