import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { getInitials, schoolContent } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { fetchTeacherClasses } from "@/lib/teacher-api";
import { href } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-client";

export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { data: classes = [] } = useQuery({
    queryKey: queryKeys.classes,
    queryFn: fetchTeacherClasses,
    staleTime: 120_000,
  });

  return (
    <Screen>
      <Card>
        <View style={styles.welcomeRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user ? getInitials(user.name) : "?"}
            </Text>
          </View>
          <View style={styles.welcomeText}>
            <Text style={styles.welcome}>Welcome back</Text>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>
        <Text style={styles.motto}>{schoolContent.motto}</Text>
      </Card>

      <Text style={styles.sectionTitle}>Quick actions</Text>
      <View style={styles.actions}>
        <Pressable
          style={styles.actionCard}
          onPress={() => router.push(href("/(tabs)/class"))}
        >
          <Text style={styles.actionTitle}>My Classes</Text>
          <Text style={styles.actionMeta}>
            {classes.length} assigned class{classes.length === 1 ? "" : "es"}
          </Text>
        </Pressable>
        {classes[0] ? (
          <Pressable
            style={styles.actionCard}
            onPress={() =>
              router.push(href(`/(tabs)/class/${classes[0].id}/attendance/take`))
            }
          >
            <Text style={styles.actionTitle}>Take Attendance</Text>
            <Text style={styles.actionMeta}>{classes[0].className}</Text>
          </Pressable>
        ) : null}
        <Pressable
          style={styles.actionCard}
          onPress={() => router.push(href("/(tabs)/notifications"))}
        >
          <Text style={styles.actionTitle}>Notifications</Text>
          <Text style={styles.actionMeta}>School announcements</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcomeRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: `${colors.schoolNavy}1A`,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.schoolNavy,
  },
  welcomeText: {
    flex: 1,
    gap: 2,
  },
  welcome: {
    ...typography.caption,
    color: colors.textMuted,
  },
  name: {
    ...typography.heading,
    color: colors.text,
  },
  email: {
    ...typography.caption,
    color: colors.textMuted,
  },
  motto: {
    ...typography.body,
    color: colors.textMuted,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  actions: {
    gap: spacing.md,
  },
  actionCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  actionTitle: {
    ...typography.label,
    fontSize: 16,
    color: colors.schoolNavy,
  },
  actionMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
