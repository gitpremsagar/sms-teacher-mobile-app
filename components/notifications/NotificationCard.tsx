import { memo, useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, typography } from "@/constants/theme";
import { formatDateTime } from "@/lib/format";
import { markNotificationRead } from "@/lib/teacher-api";
import type { TeacherNotification } from "@/lib/types/teacher";

type NotificationCardProps = {
  notification: TeacherNotification;
  expanded: boolean;
  onToggle: (notification: TeacherNotification) => void;
};

export const NotificationCard = memo(function NotificationCard({
  notification,
  expanded,
  onToggle,
}: NotificationCardProps) {
  return (
    <Pressable
      style={[styles.card, !notification.read && styles.unread]}
      onPress={() => onToggle(notification)}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{notification.title}</Text>
          <Text style={styles.meta}>
            {formatDateTime(notification.createdAt)} · {notification.authorName}
          </Text>
        </View>
        {!notification.read ? <Badge label="New" tone="new" /> : null}
      </View>
      <Text style={styles.body} numberOfLines={expanded ? undefined : 2}>
        {notification.body}
      </Text>
    </Pressable>
  );
});

export function useNotificationExpansion(
  onMarkedRead: (id: string) => void,
) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleToggle = useCallback(
    async (notification: TeacherNotification) => {
      const nextExpanded =
        expandedId === notification.id ? null : notification.id;
      setExpandedId(nextExpanded);

      if (!notification.read && nextExpanded === notification.id) {
        setLoadingId(notification.id);
        try {
          await markNotificationRead(notification.id);
          onMarkedRead(notification.id);
        } finally {
          setLoadingId(null);
        }
      }
    },
    [expandedId, onMarkedRead],
  );

  return { expandedId, loadingId, handleToggle };
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  unread: {
    borderColor: `${colors.schoolNavy}4D`,
    backgroundColor: `${colors.schoolNavy}0D`,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.label,
    fontSize: 16,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
});
