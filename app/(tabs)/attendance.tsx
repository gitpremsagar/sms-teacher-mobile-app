import { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { SelfAttendanceView } from "@/components/attendance/SelfAttendanceView";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { fetchTeacherAttendanceRegister } from "@/lib/teacher-api";
import { queryKeys } from "@/lib/query-client";

export default function AttendanceScreen() {
  const now = new Date();
  const [appliedYear, setAppliedYear] = useState(now.getFullYear());
  const [appliedMonth, setAppliedMonth] = useState(now.getMonth() + 1);
  const [draftYear, setDraftYear] = useState(appliedYear);
  const [draftMonth, setDraftMonth] = useState(appliedMonth);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.teacherAttendance(appliedYear, appliedMonth),
    queryFn: () => fetchTeacherAttendanceRegister(appliedYear, appliedMonth),
    staleTime: 5 * 60_000,
  });

  if (isLoading) {
    return <LoadingState message="Loading attendance..." />;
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
        <SelfAttendanceView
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
        />
      </View>
    </Screen>
  );
}
