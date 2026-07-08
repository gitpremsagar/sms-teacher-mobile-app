import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SalaryView } from "@/components/attendance/SalaryView";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { fetchTeacherSalary } from "@/lib/teacher-api";
import { queryKeys } from "@/lib/query-client";

export default function SalaryScreen() {
  const now = new Date();
  const [appliedYear, setAppliedYear] = useState(now.getFullYear());
  const [appliedMonth, setAppliedMonth] = useState(now.getMonth() + 1);
  const [draftYear, setDraftYear] = useState(appliedYear);
  const [draftMonth, setDraftMonth] = useState(appliedMonth);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.teacherSalary(appliedYear, appliedMonth),
    queryFn: () => fetchTeacherSalary(appliedYear, appliedMonth),
    staleTime: 5 * 60_000,
  });

  if (isLoading) {
    return <LoadingState message="Loading salary..." />;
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
      <SalaryView
        breakdown={data}
        year={appliedYear}
        month={appliedMonth}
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
    </Screen>
  );
}
