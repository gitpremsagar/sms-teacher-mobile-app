import { apiFetch } from "@/lib/api";
import type { AttendanceRegister } from "@/lib/types/attendance";
import type { FeeRegister, UpdateFeePaymentInput } from "@/lib/types/fees";
import type { SalaryBreakdown } from "@/lib/types/salary";
import type {
  StudentAttendanceDaily,
  StudentAttendanceRecord,
  StudentAttendanceRegister,
  StudentAttendanceStatus,
} from "@/lib/types/student-attendance";
import type {
  TeacherClassDetail,
  TeacherClassSummary,
  TeacherNotification,
} from "@/lib/types/teacher";

export async function fetchTeacherAttendanceRegister(
  year: number,
  month: number,
): Promise<AttendanceRegister> {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  const data = await apiFetch<{ register: AttendanceRegister }>(
    `/api/teacher/attendance/register?${params}`,
  );
  return data.register;
}

export async function fetchTeacherSalary(
  year: number,
  month: number,
): Promise<SalaryBreakdown> {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  const data = await apiFetch<{ breakdown: SalaryBreakdown }>(
    `/api/teacher/salary?${params}`,
  );
  return data.breakdown;
}

export async function fetchNotifications(): Promise<TeacherNotification[]> {
  const data = await apiFetch<{ notifications: TeacherNotification[] }>(
    "/api/teacher/notifications",
  );
  return data.notifications;
}

export async function markNotificationRead(
  notificationId: string,
): Promise<void> {
  await apiFetch(`/api/teacher/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export async function fetchFeeRegister(
  financialYearStart: number,
  classId?: string,
): Promise<FeeRegister> {
  const params = new URLSearchParams({
    financialYearStart: String(financialYearStart),
  });
  if (classId) {
    params.set("classId", classId);
  }
  const data = await apiFetch<{ register: FeeRegister }>(
    `/api/fees/register?${params}`,
  );
  return data.register;
}

export async function updateFeePayment(
  input: UpdateFeePaymentInput,
): Promise<void> {
  await apiFetch("/api/fees/payments", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function fetchTeacherClasses(): Promise<TeacherClassSummary[]> {
  const data = await apiFetch<{ classes: TeacherClassSummary[] }>(
    "/api/teacher/classes",
  );
  return data.classes;
}

export async function fetchTeacherClassDetail(
  classId: string,
): Promise<TeacherClassDetail> {
  const data = await apiFetch<{ class: TeacherClassDetail }>(
    `/api/teacher/classes/${classId}`,
  );
  return data.class;
}

export async function fetchDailyAttendance(
  classId: string,
  date: string,
): Promise<StudentAttendanceDaily> {
  const params = new URLSearchParams({ date });
  const data = await apiFetch<{ roster: StudentAttendanceDaily }>(
    `/api/teacher/classes/${classId}/student-attendance/daily?${params}`,
  );
  return data.roster;
}

export async function saveDailyAttendance(
  classId: string,
  date: string,
  entries: { studentId: string; status: StudentAttendanceStatus }[],
): Promise<void> {
  await apiFetch(
    `/api/teacher/classes/${classId}/student-attendance/save`,
    {
      method: "POST",
      body: JSON.stringify({ date, entries }),
    },
  );
}

export async function markStudentAttendance(
  classId: string,
  studentId: string,
  date: string,
  status: StudentAttendanceStatus,
): Promise<StudentAttendanceRecord> {
  const data = await apiFetch<{ record: StudentAttendanceRecord }>(
    `/api/teacher/classes/${classId}/student-attendance/mark`,
    {
      method: "POST",
      body: JSON.stringify({ studentId, date, status }),
    },
  );
  return data.record;
}

export async function undoStudentAttendance(
  classId: string,
  studentId: string,
  date: string,
): Promise<void> {
  const params = new URLSearchParams({ studentId, date });
  await apiFetch(
    `/api/teacher/classes/${classId}/student-attendance/record?${params}`,
    { method: "DELETE" },
  );
}

export async function fetchStudentAttendanceRegister(
  classId: string,
  year: number,
  month: number,
): Promise<StudentAttendanceRegister> {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  const data = await apiFetch<{ register: StudentAttendanceRegister }>(
    `/api/teacher/classes/${classId}/student-attendance/register?${params}`,
  );
  return data.register;
}

export function feeStatusSymbol(status?: string): string {
  if (status === "PAID" || status === "PARTIAL") {
    return "P";
  }
  if (status === "UNPAID") {
    return "U";
  }
  return "-";
}

export function feeCellColors(status: string | undefined) {
  switch (status) {
    case "PAID":
      return { bg: "#e2efda", text: "#375623" };
    case "PARTIAL":
      return { bg: "#fff2cc", text: "#7f6000" };
    case "UNPAID":
      return { bg: "#fce4d6", text: "#c65911" };
    default:
      return { bg: "#ffffff", text: "#808080" };
  }
}
