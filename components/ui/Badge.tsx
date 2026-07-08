import { StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing, typography } from "@/constants/theme";

export function Badge({
  label,
  tone = "default",
}: {
  label: string;
  tone?: "default" | "new" | "success" | "warning" | "danger";
}) {
  return (
    <View style={[styles.badge, styles[tone]]}>
      <Text style={[styles.text, tone === "new" && styles.newText]}>{label}</Text>
    </View>
  );
}

export function StatCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "success" | "warning" | "danger" | "info" | "violet";
}) {
  return (
    <View style={[styles.stat, tone !== "default" && statTones[tone]]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, tone !== "default" && statValueTones[tone]]}>
        {value}
      </Text>
    </View>
  );
}

const statTones = StyleSheet.create({
  success: { backgroundColor: colors.successBg },
  warning: { backgroundColor: colors.warningBg },
  danger: { backgroundColor: colors.dangerBg },
  info: { backgroundColor: colors.infoBg },
  violet: { backgroundColor: colors.violetBg },
});

const statValueTones = StyleSheet.create({
  success: { color: colors.success },
  warning: { color: colors.warning },
  danger: { color: colors.danger },
  info: { color: colors.info },
  violet: { color: colors.violet },
});

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: colors.border,
  },
  default: {},
  new: {
    backgroundColor: colors.schoolNavy,
  },
  success: {
    backgroundColor: colors.successBg,
  },
  warning: {
    backgroundColor: colors.warningBg,
  },
  danger: {
    backgroundColor: colors.dangerBg,
  },
  text: {
    ...typography.caption,
    fontWeight: "600",
    color: colors.text,
  },
  newText: {
    color: colors.textInverse,
  },
  stat: {
    flex: 1,
    minWidth: "45%",
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    padding: spacing.md,
    gap: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  statValue: {
    ...typography.label,
    fontSize: 16,
    color: colors.text,
  },
});
