import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FeeRegisterView } from "@/components/fees/FeeRegisterView";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import {
  getFinancialYearStart,
  listFinancialYearOptions,
} from "@/lib/financial-year";
import { fetchFeeRegister, updateFeePayment } from "@/lib/teacher-api";
import { queryKeys } from "@/lib/query-client";
import type { FeeRegisterStudent } from "@/lib/types/fees";

export default function FeesScreen() {
  const queryClient = useQueryClient();
  const fyOptions = listFinancialYearOptions();
  const [financialYearStart, setFinancialYearStart] = useState(
    getFinancialYearStart(),
  );

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.feeRegister(financialYearStart),
    queryFn: () => fetchFeeRegister(financialYearStart),
    staleTime: 2 * 60_000,
  });

  const paymentMutation = useMutation({
    mutationFn: ({
      student,
      month,
      amount,
    }: {
      student: FeeRegisterStudent;
      month: number;
      amount: number;
    }) =>
      updateFeePayment({
        studentId: student.id,
        financialYearStart,
        month,
        amount,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.feeRegister(financialYearStart),
      });
    },
  });

  if (isLoading) {
    return <LoadingState message="Loading fee register..." />;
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
      <Text style={styles.label}>Financial Year</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.fyRow}>
        {fyOptions.map((option) => {
          const active = financialYearStart === option.start;
          return (
            <Pressable
              key={option.start}
              style={[styles.fyChip, active && styles.fyChipActive]}
              onPress={() => setFinancialYearStart(option.start)}
            >
              <Text style={[styles.fyChipText, active && styles.fyChipTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FeeRegisterView
        register={data}
        onPaymentUpdate={async (student, month, amount) => {
          await paymentMutation.mutateAsync({ student, month, amount });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    fontWeight: "500",
  },
  fyRow: {
    flexGrow: 0,
    marginBottom: spacing.lg,
  },
  fyChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    backgroundColor: colors.surface,
  },
  fyChipActive: {
    backgroundColor: colors.schoolNavy,
    borderColor: colors.schoolNavy,
  },
  fyChipText: {
    ...typography.caption,
    color: colors.text,
  },
  fyChipTextActive: {
    color: colors.textInverse,
  },
});
