import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      gcTime: 5 * 60_000,
    },
  },
});

export const queryKeys = {
  teacherAttendance: (year: number, month: number) =>
    ["teacher-attendance", year, month] as const,
  teacherSalary: (year: number, month: number) =>
    ["teacher-salary", year, month] as const,
  notifications: ["teacher-notifications"] as const,
  feeRegister: (fyStart: number, classId?: string) =>
    ["fee-register", fyStart, classId ?? "all"] as const,
  classes: ["teacher-classes"] as const,
  classDetail: (id: string) => ["teacher-class", id] as const,
  dailyAttendance: (classId: string, date: string) =>
    ["daily-attendance", classId, date] as const,
  attendanceRegister: (classId: string, year: number, month: number) =>
    ["attendance-register", classId, year, month] as const,
};
