import { Stack, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/constants/theme";
import { schoolContent } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";

function ClassStackHeader({ title }: { title: string }) {
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <SafeAreaView edges={["top"]} style={styles.headerSafe}>
      <View style={styles.header}>
        {router.canGoBack() ? (
          <Pressable onPress={() => router.back()}>
            <Text style={styles.back}>Back</Text>
          </Pressable>
        ) : (
          <View>
            <Text style={styles.school}>{schoolContent.name}</Text>
            <Text style={styles.subtitle}>Class</Text>
          </View>
        )}
        <Text style={styles.title}>{title}</Text>
        <Pressable
          onPress={() => {
            void logout().then(() => router.replace("/login"));
          }}
        >
          <Text style={styles.logout}>Log out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export default function ClassLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options }) => (
          <ClassStackHeader title={options.title ?? "Class"} />
        ),
      }}
    >
      <Stack.Screen name="index" options={{ title: "My Classes" }} />
      <Stack.Screen name="[id]/index" options={{ title: "Class Roster" }} />
      <Stack.Screen
        name="[id]/attendance/take"
        options={{ title: "Take Attendance" }}
      />
      <Stack.Screen
        name="[id]/attendance/register"
        options={{ title: "Attendance Register" }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerSafe: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  back: {
    ...typography.label,
    color: colors.schoolNavy,
  },
  school: {
    ...typography.label,
    color: colors.schoolNavy,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  title: {
    ...typography.label,
    color: colors.text,
    flex: 1,
    textAlign: "center",
  },
  logout: {
    ...typography.caption,
    color: colors.schoolNavy,
    fontWeight: "600",
  },
});
