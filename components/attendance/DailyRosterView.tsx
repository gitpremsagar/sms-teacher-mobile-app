import { memo, useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import * as Haptics from "expo-haptics";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { colors, spacing, typography } from "@/constants/theme";
import { saveDailyAttendance } from "@/lib/teacher-api";
import {
  todayDateString,
  type DailyRosterStudent,
  type StudentAttendanceDaily,
  type StudentAttendanceStatus,
} from "@/lib/types/student-attendance";

type StudentRow = DailyRosterStudent & {
  draftStatus: StudentAttendanceStatus;
};

type DailyRosterViewProps = {
  roster: StudentAttendanceDaily;
  onSaved: () => void;
};

const RosterRow = memo(function RosterRow({
  item,
  canSave,
  onToggle,
}: {
  item: StudentRow;
  canSave: boolean;
  onToggle: (id: string, status: StudentAttendanceStatus) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowInfo}>
        <Text style={styles.roll}>{item.rollNumber}</Text>
        <Text style={styles.name}>{item.name}</Text>
      </View>
      <View style={styles.toggleGroup}>
        <Pressable
          disabled={!canSave}
          style={[
            styles.toggle,
            item.draftStatus === "PRESENT" && styles.togglePresent,
          ]}
          onPress={() => onToggle(item.id, "PRESENT")}
        >
          <Text
            style={[
              styles.toggleText,
              item.draftStatus === "PRESENT" && styles.toggleTextActive,
            ]}
          >
            P
          </Text>
        </Pressable>
        <Pressable
          disabled={!canSave}
          style={[
            styles.toggle,
            item.draftStatus === "ABSENT" && styles.toggleAbsent,
          ]}
          onPress={() => onToggle(item.id, "ABSENT")}
        >
          <Text
            style={[
              styles.toggleText,
              item.draftStatus === "ABSENT" && styles.toggleTextActive,
            ]}
          >
            A
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

export function DailyRosterView({ roster, onSaved }: DailyRosterViewProps) {
  const today = todayDateString();
  const date = roster.date;
  const [rows, setRows] = useState<StudentRow[]>(() =>
    roster.students.map((student) => ({
      ...student,
      draftStatus: student.status ?? "PRESENT",
    })),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFutureDate = date > today;
  const canSave = !roster.isHoliday && !isFutureDate && rows.length > 0 && !loading;

  const setStudentStatus = useCallback(
    (studentId: string, status: StudentAttendanceStatus) => {
      setRows((current) =>
        current.map((row) =>
          row.id === studentId ? { ...row, draftStatus: status } : row,
        ),
      );
    },
    [],
  );

  const markAllPresent = useCallback(() => {
    setRows((current) =>
      current.map((row) => ({ ...row, draftStatus: "PRESENT" as const })),
    );
  }, []);

  const handleSave = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await saveDailyAttendance(
        roster.classId,
        date,
        rows.map((row) => ({
          studentId: row.id,
          status: row.draftStatus,
        })),
      );
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save attendance");
    } finally {
      setLoading(false);
    }
  }, [roster.classId, date, rows, onSaved]);

  const renderItem = useCallback(
    ({ item }: { item: StudentRow }) => (
      <RosterRow item={item} canSave={canSave} onToggle={setStudentStatus} />
    ),
    [canSave, setStudentStatus],
  );

  return (
    <View style={styles.container}>
      <Card
        title={`Take Attendance — ${roster.className}`}
        description={`Date: ${date}`}
      >
        {roster.isHoliday ? (
          <Text style={styles.alert}>This date is a holiday.</Text>
        ) : null}
        {isFutureDate ? (
          <Text style={styles.alert}>Future dates cannot be marked.</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.actions}>
          <Button title="Mark all present" variant="outline" size="sm" onPress={markAllPresent} disabled={!canSave} />
          <Button
            title={loading ? "Saving..." : "Save attendance"}
            size="sm"
            onPress={() => void handleSave()}
            disabled={!canSave}
          />
        </View>
      </Card>

      <View style={styles.listWrap}>
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <Text style={styles.empty}>No active students in this class.</Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.lg },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  alert: {
    color: colors.warning,
    ...typography.body,
  },
  error: {
    color: colors.danger,
    ...typography.body,
  },
  listWrap: {
    flex: 1,
    minHeight: 240,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
    gap: spacing.md,
  },
  rowInfo: { flex: 1, gap: 2 },
  roll: {
    ...typography.caption,
    color: colors.textMuted,
  },
  name: {
    ...typography.label,
    color: colors.text,
  },
  toggleGroup: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  toggle: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  togglePresent: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  toggleAbsent: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  toggleText: {
    fontWeight: "700",
    color: colors.text,
  },
  toggleTextActive: {
    color: colors.textInverse,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
  empty: {
    padding: spacing.lg,
    color: colors.textMuted,
    textAlign: "center",
  },
});
