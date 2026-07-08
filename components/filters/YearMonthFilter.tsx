import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, MONTH_NAMES, spacing, typography } from "@/constants/theme";

type YearMonthFilterProps = {
  year: number;
  month: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onApply: () => void;
  onReset: () => void;
};

function Stepper({
  label,
  value,
  onDecrement,
  onIncrement,
}: {
  label: string;
  value: string;
  onDecrement: () => void;
  onIncrement: () => void;
}) {
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable style={styles.stepBtn} onPress={onDecrement}>
          <Text style={styles.stepBtnText}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{value}</Text>
        <Pressable style={styles.stepBtn} onPress={onIncrement}>
          <Text style={styles.stepBtnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function YearMonthFilter({
  year,
  month,
  onYearChange,
  onMonthChange,
  onApply,
  onReset,
}: YearMonthFilterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <View style={styles.filterRow}>
      <Stepper
        label="Year"
        value={String(year)}
        onDecrement={() => onYearChange(Math.max(currentYear - 2, year - 1))}
        onIncrement={() => onYearChange(Math.min(currentYear + 2, year + 1))}
      />
      <Stepper
        label="Month"
        value={MONTH_NAMES[month - 1]}
        onDecrement={() => onMonthChange(month === 1 ? 12 : month - 1)}
        onIncrement={() => onMonthChange(month === 12 ? 1 : month + 1)}
      />
      <View style={styles.actions}>
        <Pressable onPress={onApply}>
          <Text style={styles.actionLink}>Apply</Text>
        </Pressable>
        <Pressable onPress={onReset}>
          <Text style={styles.actionLinkMuted}>Reset</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    gap: spacing.md,
  },
  stepperWrap: {
    gap: spacing.xs,
  },
  stepperLabel: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: "500",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  stepBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  stepBtnText: {
    fontSize: 20,
    color: colors.schoolNavy,
    fontWeight: "600",
  },
  stepValue: {
    flex: 1,
    textAlign: "center",
    ...typography.label,
    color: colors.text,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  actionLink: {
    ...typography.label,
    color: colors.schoolNavy,
  },
  actionLinkMuted: {
    ...typography.label,
    color: colors.textMuted,
  },
});
