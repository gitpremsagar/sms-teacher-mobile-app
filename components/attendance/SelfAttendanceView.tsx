import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/Badge";
import { YearMonthFilter } from "@/components/filters/YearMonthFilter";
import { colors, DAY_NAMES, spacing, typography } from "@/constants/theme";
import { formatDisplayDate } from "@/lib/format";
import {
  classifyDay,
  formatDate,
  formatPunchTime,
  getTeacherSummary,
  recordKey,
  type AttendanceRegister,
  type AttendanceRecord,
  type RegisterTeacher,
} from "@/lib/types/attendance";

type AttendanceRow = {
  id: string;
  displayDate: string;
  dayLabel: string;
  status: string;
  punchIn: string;
  punchOut: string;
  late: string;
  halfDay: string;
  rowTone: "holiday" | "present" | "absent" | "in-progress" | "default";
};

function getStatusLabel(
  isHoliday: boolean,
  isDeclaredHoliday: boolean,
  record?: AttendanceRecord,
): string {
  if (isHoliday) {
    return isDeclaredHoliday ? "Declared Holiday" : "Holiday";
  }
  if (!record) {
    return "—";
  }
  switch (record.status) {
    case "PRESENT":
      return "Present";
    case "ABSENT":
      return "Absent";
    case "IN_PROGRESS":
      return "In Progress";
    default:
      return "—";
  }
}

function buildRows(
  register: AttendanceRegister,
  teacher: RegisterTeacher,
): AttendanceRow[] {
  const holidaySet = new Set(register.holidays);
  const declaredHolidaySet = new Set(register.declaredHolidays);
  const rows: AttendanceRow[] = [];

  for (let day = 1; day <= register.daysInMonth; day++) {
    const date = formatDate(register.year, register.month, day);
    const [year, month, dayNum] = date.split("-").map(Number);
    const weekday = new Date(year, month - 1, dayNum).getDay();
    const record = register.records[recordKey(teacher.id, date)];
    const isHoliday = holidaySet.has(date);
    const isDeclaredHoliday = declaredHolidaySet.has(date);
    const metrics =
      record?.status === "PRESENT"
        ? classifyDay(record, teacher, isHoliday)
        : null;

    let rowTone: AttendanceRow["rowTone"] = "default";
    if (isHoliday) rowTone = "holiday";
    else if (record?.status === "PRESENT") rowTone = "present";
    else if (record?.status === "ABSENT") rowTone = "absent";
    else if (record?.status === "IN_PROGRESS") rowTone = "in-progress";

    rows.push({
      id: date,
      displayDate: formatDisplayDate(day, register.month, register.year),
      dayLabel: DAY_NAMES[weekday] ?? "—",
      status: getStatusLabel(isHoliday, isDeclaredHoliday, record),
      punchIn: isHoliday ? "—" : formatPunchTime(record?.punchIn ?? null),
      punchOut: isHoliday ? "—" : formatPunchTime(record?.punchOut ?? null),
      late: isHoliday ? "—" : metrics?.isLatePunchIn ? "Yes" : "No",
      halfDay: isHoliday ? "—" : metrics?.isHalfDay ? "Yes" : "No",
      rowTone,
    });
  }

  return rows;
}

const rowToneStyles = StyleSheet.create({
  holiday: { backgroundColor: colors.holidayBg },
  present: { backgroundColor: "#f0fdf4" },
  absent: { backgroundColor: colors.dangerBg },
  "in-progress": { backgroundColor: colors.infoBg },
  default: { backgroundColor: colors.surface },
});

type SelfAttendanceViewProps = {
  register: AttendanceRegister;
  draftYear: number;
  draftMonth: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onApply: () => void;
  onReset: () => void;
};

function AttendanceRowItem({ item }: { item: AttendanceRow }) {
  return (
    <View style={[styles.row, rowToneStyles[item.rowTone]]}>
      <View style={styles.rowMain}>
        <Text style={styles.rowDate}>{item.displayDate}</Text>
        <Text style={styles.rowDay}>{item.dayLabel}</Text>
      </View>
      <Text style={styles.rowStatus}>{item.status}</Text>
      <Text style={styles.rowMeta}>
        In: {item.punchIn} · Out: {item.punchOut}
      </Text>
      {(item.late === "Yes" || item.halfDay === "Yes") && (
        <Text style={styles.rowFlags}>
          {item.late === "Yes" ? "Late" : ""}
          {item.late === "Yes" && item.halfDay === "Yes" ? " · " : ""}
          {item.halfDay === "Yes" ? "Half day" : ""}
        </Text>
      )}
    </View>
  );
}

export function SelfAttendanceView({
  register,
  draftYear,
  draftMonth,
  onYearChange,
  onMonthChange,
  onApply,
  onReset,
}: SelfAttendanceViewProps) {
  const teacher = register.teachers[0];
  const rows = useMemo(
    () => (teacher ? buildRows(register, teacher) : []),
    [register, teacher],
  );
  const summary = teacher ? getTeacherSummary(register, teacher.id) : null;

  if (!teacher) {
    return (
      <Card title="My Attendance">
        <Text style={styles.muted}>Unable to load your attendance profile.</Text>
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      <Card
        title={`Attendance — ${register.month}/${register.year}`}
        description="Monthly register (read-only)."
      >
        <YearMonthFilter
          year={draftYear}
          month={draftMonth}
          onYearChange={onYearChange}
          onMonthChange={onMonthChange}
          onApply={onApply}
          onReset={onReset}
        />

        <View style={styles.statsGrid}>
          <StatCard label="Present" value={String(summary?.present ?? 0)} tone="success" />
          <StatCard label="Absent" value={String(summary?.absent ?? 0)} tone="danger" />
          <StatCard label="Late" value={String(summary?.latePunchIn ?? 0)} tone="warning" />
          <StatCard label="Half Day" value={String(summary?.halfDay ?? 0)} tone="violet" />
        </View>
      </Card>

      <View style={styles.listWrap}>
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AttendanceRowItem item={item} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.lg,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  listWrap: {
    flex: 1,
    minHeight: 300,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  row: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  rowMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowDate: {
    ...typography.label,
    color: colors.text,
  },
  rowDay: {
    ...typography.caption,
    color: colors.textMuted,
  },
  rowStatus: {
    ...typography.label,
    color: colors.schoolNavy,
  },
  rowMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  rowFlags: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
  muted: {
    color: colors.textMuted,
  },
});
