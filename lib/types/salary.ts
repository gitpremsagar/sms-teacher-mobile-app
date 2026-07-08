export type SalaryBreakdown = {
  teacherId: string;
  name: string;
  employeeId: string | null;
  monthlySalary: number;
  workingDays: number;
  dailyRate: number;
  fullPresentDays: number;
  halfDays: number;
  absentDays: number;
  unmarkedDays: number;
  deductions: number;
  calculatedSalary: number;
};
