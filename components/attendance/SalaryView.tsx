import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/Badge";
import { YearMonthFilter } from "@/components/filters/YearMonthFilter";
import { colors, MONTH_NAMES, spacing, typography } from "@/constants/theme";
import { formatCurrency } from "@/lib/format";
import type { SalaryBreakdown } from "@/lib/types/salary";

type SalaryViewProps = {
  breakdown: SalaryBreakdown;
  year: number;
  month: number;
  draftYear: number;
  draftMonth: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onApply: () => void;
  onReset: () => void;
};

export function SalaryView({
  breakdown,
  year,
  month,
  draftYear,
  draftMonth,
  onYearChange,
  onMonthChange,
  onApply,
  onReset,
}: SalaryViewProps) {
  return (
    <Card
      title={`My Salary — ${MONTH_NAMES[month - 1]} ${year}`}
      description="Monthly pay calculated from your attendance."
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
        <StatCard
          label="Monthly Salary"
          value={formatCurrency(breakdown.monthlySalary)}
        />
        <StatCard label="Working Days" value={String(breakdown.workingDays)} />
        <StatCard label="Daily Rate" value={formatCurrency(breakdown.dailyRate)} />
        <StatCard label="Deductions" value={formatCurrency(breakdown.deductions)} />
        <StatCard label="Present Days" value={String(breakdown.fullPresentDays)} tone="success" />
        <StatCard label="Half-days" value={String(breakdown.halfDays)} tone="violet" />
        <StatCard label="Absent Days" value={String(breakdown.absentDays)} tone="danger" />
        <StatCard label="Unmarked Days" value={String(breakdown.unmarkedDays)} tone="warning" />
      </View>

      <View style={styles.payable}>
        <Text style={styles.payableLabel}>Payable Salary</Text>
        <Text style={styles.payableValue}>
          {formatCurrency(breakdown.calculatedSalary)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  payable: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${colors.schoolNavy}33`,
    backgroundColor: `${colors.schoolNavy}0D`,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  payableLabel: {
    ...typography.body,
    color: colors.textMuted,
  },
  payableValue: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.schoolNavy,
  },
});
