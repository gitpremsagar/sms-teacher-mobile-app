import { memo, useCallback, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { YearMonthFilter } from "@/components/filters/YearMonthFilter";
import { colors, spacing, typography } from "@/constants/theme";
import {
  markStudentAttendance,
  undoStudentAttendance,
} from "@/lib/teacher-api";
import {
  formatDate,
  getCellSymbol,
  recordKey,
  todayDateString,
  type RegisterStudent,
  type StudentAttendanceRegister,
} from "@/lib/types/student-attendance";

type RegisterGridProps = {
  register: StudentAttendanceRegister;
  draftYear: number;
  draftMonth: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onApply: () => void;
  onReset: () => void;
  onUpdated: () => void;
};

type SelectedCell = {
  student: RegisterStudent;
  date: string;
  dateLabel: string;
};

const CELL_SIZE = 36;

const RegisterRow = memo(function RegisterRow({
  student,
  register,
  holidaySet,
  onCellPress,
}: {
  student: RegisterStudent;
  register: StudentAttendanceRegister;
  holidaySet: Set<string>;
  onCellPress: (student: RegisterStudent, date: string, day: number) => void;
}) {
  const summary = register.summaries[student.id];

  return (
    <View style={styles.registerRow}>
      <View style={styles.fixedCol}>
        <Text style={styles.roll}>{student.rollNumber}</Text>
        <Text style={styles.studentName} numberOfLines={1}>
          {student.name}
        </Text>
        <Text style={styles.totals}>
          P:{summary?.present ?? 0} A:{summary?.absent ?? 0}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.dayRow}>
          {Array.from({ length: register.daysInMonth }, (_, index) => {
            const day = index + 1;
            const date = formatDate(register.year, register.month, day);
            const isHoliday = holidaySet.has(date);
            const symbol = getCellSymbol(
              isHoliday,
              register.records[recordKey(student.id, date)],
            );

            return (
              <Pressable
                key={date}
                style={[
                  styles.cell,
                  symbol === "P" && styles.cellPresent,
                  symbol === "A" && styles.cellAbsent,
                  symbol === "H" && styles.cellHoliday,
                ]}
                onPress={() => onCellPress(student, date, day)}
              >
                <Text style={styles.cellText}>{symbol}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
});

export function RegisterGridView({
  register,
  draftYear,
  draftMonth,
  onYearChange,
  onMonthChange,
  onApply,
  onReset,
  onUpdated,
}: RegisterGridProps) {
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const holidaySet = useMemo(() => new Set(register.holidays), [register.holidays]);

  const handleCellPress = useCallback(
    (student: RegisterStudent, date: string, day: number) => {
      if (holidaySet.has(date) || date > todayDateString()) {
        return;
      }
      setSelectedCell({
        student,
        date,
        dateLabel: `${String(day).padStart(2, "0")}/${register.month}/${register.year}`,
      });
      setError(null);
    },
    [holidaySet, register.month, register.year],
  );

  const selectedRecord = selectedCell
    ? register.records[recordKey(selectedCell.student.id, selectedCell.date)]
    : undefined;

  const handleMark = useCallback(
    async (status: "PRESENT" | "ABSENT") => {
      if (!selectedCell) return;
      setLoading(true);
      setError(null);
      try {
        await markStudentAttendance(
          register.classId,
          selectedCell.student.id,
          selectedCell.date,
          status,
        );
        setSelectedCell(null);
        onUpdated();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to mark attendance");
      } finally {
        setLoading(false);
      }
    },
    [selectedCell, register.classId, onUpdated],
  );

  const handleClear = useCallback(async () => {
    if (!selectedCell) return;
    setLoading(true);
    setError(null);
    try {
      await undoStudentAttendance(
        register.classId,
        selectedCell.student.id,
        selectedCell.date,
      );
      setSelectedCell(null);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear attendance");
    } finally {
      setLoading(false);
    }
  }, [selectedCell, register.classId, onUpdated]);

  const renderItem = useCallback(
    ({ item }: { item: RegisterStudent }) => (
      <RegisterRow
        student={item}
        register={register}
        holidaySet={holidaySet}
        onCellPress={handleCellPress}
      />
    ),
    [register, holidaySet, handleCellPress],
  );

  return (
    <View style={styles.container}>
      <Card
        title={`Register — ${register.className}`}
        description="Tap a day cell to mark present, absent, or clear."
      >
        <YearMonthFilter
          year={draftYear}
          month={draftMonth}
          onYearChange={onYearChange}
          onMonthChange={onMonthChange}
          onApply={onApply}
          onReset={onReset}
        />
        <Text style={styles.legend}>P = Present · A = Absent · H = Holiday · - = Unmarked</Text>
      </Card>

      <View style={styles.listWrap}>
        <FlashList
          data={register.students}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </View>

      <Modal visible={!!selectedCell} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedCell ? (
              <>
                <Text style={styles.modalTitle}>
                  {selectedCell.student.name}
                </Text>
                <Text style={styles.modalMeta}>{selectedCell.dateLabel}</Text>
                <Text style={styles.modalMeta}>
                  Current: {selectedRecord?.status ?? "Unmarked"}
                </Text>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <View style={styles.modalActions}>
                  <Button
                    title="Present"
                    variant="success"
                    size="sm"
                    onPress={() => void handleMark("PRESENT")}
                    disabled={loading}
                    style={styles.modalBtn}
                  />
                  <Button
                    title="Absent"
                    variant="danger"
                    size="sm"
                    onPress={() => void handleMark("ABSENT")}
                    disabled={loading}
                    style={styles.modalBtn}
                  />
                  <Button
                    title="Clear"
                    variant="outline"
                    size="sm"
                    onPress={() => void handleClear()}
                    disabled={loading}
                    style={styles.modalBtn}
                  />
                </View>
                <Button
                  title="Cancel"
                  variant="secondary"
                  onPress={() => setSelectedCell(null)}
                />
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.lg },
  legend: {
    ...typography.caption,
    color: colors.textMuted,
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
  registerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingLeft: spacing.sm,
  },
  fixedCol: {
    width: 110,
    gap: 2,
    paddingRight: spacing.sm,
  },
  roll: {
    ...typography.caption,
    color: colors.textMuted,
  },
  studentName: {
    ...typography.label,
    color: colors.text,
  },
  totals: {
    ...typography.caption,
    color: colors.schoolNavy,
    fontWeight: "600",
  },
  dayRow: {
    flexDirection: "row",
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  cellPresent: {
    backgroundColor: colors.successBg,
  },
  cellAbsent: {
    backgroundColor: colors.dangerBg,
  },
  cellHoliday: {
    backgroundColor: colors.holidayBg,
  },
  cellText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: spacing.xl,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.xl,
    gap: spacing.md,
  },
  modalTitle: {
    ...typography.heading,
    color: colors.text,
  },
  modalMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  error: {
    color: colors.danger,
  },
  modalActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  modalBtn: { flex: 1 },
});
