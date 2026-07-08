export type FeePaymentCellStatus = "PAID" | "PARTIAL" | "UNPAID" | "UPCOMING";

export type FeePaymentCell = {
  status: FeePaymentCellStatus;
  amount: number;
};

export type FeeRegisterStudent = {
  id: string;
  name: string;
  rollNumber: string;
  classId: string;
  className: string;
  monthlyFee: number;
  payments: Record<number, FeePaymentCell>;
};

export type FeeRegister = {
  financialYearStart: number;
  financialYearLabel: string;
  months: { month: number; label: string; calendarYear: number }[];
  students: FeeRegisterStudent[];
  classes: { id: string; className: string; monthlyFee: number }[];
};

export type UpdateFeePaymentInput = {
  studentId: string;
  financialYearStart: number;
  month: number;
  amount: number;
};
