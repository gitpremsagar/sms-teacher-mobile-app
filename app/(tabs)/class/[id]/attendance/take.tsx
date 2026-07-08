import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DailyRosterView } from "@/components/attendance/DailyRosterView";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { fetchDailyAttendance } from "@/lib/teacher-api";
import { queryKeys } from "@/lib/query-client";
import { todayDateString } from "@/lib/types/student-attendance";

function shiftDate(date: string, delta: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(year, month - 1, day + delta);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
}

export default function TakeAttendanceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(todayDateString());
  const today = todayDateString();

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.dailyAttendance(id ?? "", date),
    queryFn: () => fetchDailyAttendance(id!, date),
    enabled: !!id,
    staleTime: 0,
  });

  if (!id) {
    return (
      <Screen>
        <ErrorState message="Class not found" />
      </Screen>
    );
  }

  if (isLoading) {
    return <LoadingState message="Loading roster..." />;
  }

  if (isError || !data) {
    return (
      <Screen>
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load"}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <View style={styles.dateRow}>
        <Pressable
          style={styles.dateBtn}
          onPress={() => setDate(shiftDate(date, -1))}
        >
          <Text style={styles.dateBtnText}>Previous day</Text>
        </Pressable>
        <Text style={styles.dateLabel}>{date}</Text>
        <Pressable
          style={styles.dateBtn}
          disabled={date >= today}
          onPress={() => {
            const next = shiftDate(date, 1);
            if (next <= today) {
              setDate(next);
            }
          }}
        >
          <Text
            style={[
              styles.dateBtnText,
              date >= today && styles.navDisabled,
            ]}
          >
            Next day
          </Text>
        </Pressable>
      </View>

      <DailyRosterView
        roster={{ ...data, date }}
        onSaved={() => {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.dailyAttendance(id, date),
          });
          void queryClient.invalidateQueries({
            queryKey: ["attendance-register", id],
          });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  dateBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dateBtnText: {
    ...typography.caption,
    color: colors.schoolNavy,
    fontWeight: "600",
  },
  dateLabel: {
    ...typography.label,
    color: colors.text,
  },
  navDisabled: {
    opacity: 0.3,
  },
});
