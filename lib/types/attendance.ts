export type AttendanceStatus = "IN_PROGRESS" | "PRESENT" | "ABSENT";

export type AttendanceRecord = {
  status: AttendanceStatus;
  punchIn: string | null;
  punchOut: string | null;
};

export type RegisterTeacher = {
  id: string;
  name: string;
  employeeId: string | null;
  workStartTime: string;
  workEndTime: string;
  halfDayThresholdTime: string;
};

export type MonthlySummary = {
  present: number;
  absent: number;
  latePunchIn: number;
  halfDay: number;
};

export type AttendanceRegister = {
  teachers: RegisterTeacher[];
  records: Record<string, AttendanceRecord>;
  summaries: Record<string, MonthlySummary>;
  holidays: string[];
  declaredHolidays: string[];
  year: number;
  month: number;
  daysInMonth: number;
};

export type TeacherSchedule = {
  workStartTime: string;
  workEndTime: string;
  halfDayThresholdTime: string;
};

export type DayMetrics = {
  isPresent: boolean;
  isAbsent: boolean;
  isLatePunchIn: boolean;
  isHalfDay: boolean;
  isEarlyExit: boolean;
};

export function recordKey(teacherId: string, date: string): string {
  return `${teacherId}:${date}`;
}

export function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function isSunday(date: string): boolean {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).getDay() === 0;
}

export function formatPunchTime(iso: string | null): string {
  if (!iso) {
    return "—";
  }

  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

function getPunchMinutes(iso: string): number {
  const date = new Date(iso);
  return date.getUTCHours() * 60 + date.getUTCMinutes();
}

export function classifyDay(
  record: AttendanceRecord | undefined,
  schedule: TeacherSchedule,
  isHoliday: boolean,
): DayMetrics {
  const empty: DayMetrics = {
    isPresent: false,
    isAbsent: false,
    isLatePunchIn: false,
    isHalfDay: false,
    isEarlyExit: false,
  };

  if (!record || isHoliday) {
    return empty;
  }

  if (record.status === "ABSENT") {
    return { ...empty, isAbsent: true };
  }

  if (record.status !== "PRESENT" || !record.punchIn || !record.punchOut) {
    return empty;
  }

  const workStart = parseTimeToMinutes(schedule.workStartTime);
  const workEnd = parseTimeToMinutes(schedule.workEndTime);
  const halfDayThreshold = parseTimeToMinutes(schedule.halfDayThresholdTime);
  const punchInMinutes = getPunchMinutes(record.punchIn);
  const punchOutMinutes = getPunchMinutes(record.punchOut);

  const isHalfDay =
    punchInMinutes > halfDayThreshold || punchOutMinutes < halfDayThreshold;
  const isLatePunchIn = !isHalfDay && punchInMinutes > workStart;
  const isEarlyExit = punchOutMinutes < workEnd;

  return {
    isPresent: true,
    isAbsent: false,
    isLatePunchIn,
    isHalfDay,
    isEarlyExit,
  };
}

export function getTeacherSummary(
  register: AttendanceRegister,
  teacherId: string,
): MonthlySummary {
  return (
    register.summaries[teacherId] ?? {
      present: 0,
      absent: 0,
      latePunchIn: 0,
      halfDay: 0,
    }
  );
}
