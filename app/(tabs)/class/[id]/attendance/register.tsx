import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RegisterGridView } from "@/components/attendance/RegisterGridView";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { fetchStudentAttendanceRegister } from "@/lib/teacher-api";
import { queryKeys } from "@/lib/query-client";

export default function AttendanceRegisterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const now = new Date();
  const [appliedYear, setAppliedYear] = useState(now.getFullYear());
  const [appliedMonth, setAppliedMonth] = useState(now.getMonth() + 1);
  const [draftYear, setDraftYear] = useState(appliedYear);
  const [draftMonth, setDraftMonth] = useState(appliedMonth);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.attendanceRegister(id ?? "", appliedYear, appliedMonth),
    queryFn: () =>
      fetchStudentAttendanceRegister(id!, appliedYear, appliedMonth),
    enabled: !!id,
    staleTime: 60_000,
  });

  if (!id) {
    return (
      <Screen>
        <ErrorState message="Class not found" />
      </Screen>
    );
  }

  if (isLoading) {
    return <LoadingState message="Loading register..." />;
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
      <View style={{ flex: 1, minHeight: 500 }}>
        <RegisterGridView
          register={data}
          draftYear={draftYear}
          draftMonth={draftMonth}
          onYearChange={setDraftYear}
          onMonthChange={setDraftMonth}
          onApply={() => {
            setAppliedYear(draftYear);
            setAppliedMonth(draftMonth);
          }}
          onReset={() => {
            const current = new Date();
            const year = current.getFullYear();
            const month = current.getMonth() + 1;
            setDraftYear(year);
            setDraftMonth(month);
            setAppliedYear(year);
            setAppliedMonth(month);
          }}
          onUpdated={() => {
            void queryClient.invalidateQueries({
              queryKey: queryKeys.attendanceRegister(id, appliedYear, appliedMonth),
            });
          }}
        />
      </View>
    </Screen>
  );
}
