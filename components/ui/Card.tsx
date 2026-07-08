import { StyleSheet, Text, View, type ViewProps } from "react-native";
import { colors, radii, spacing, typography } from "@/constants/theme";

type CardProps = ViewProps & {
  title?: string;
  description?: string;
  children: React.ReactNode;
};

export function Card({ title, description, children, style, ...props }: CardProps) {
  return (
    <View style={[styles.card, style]} {...props}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  description: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: -spacing.xs,
  },
});
