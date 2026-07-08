import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { fetchTeacherClassDetail } from "@/lib/teacher-api";
import { href } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-client";

export default function ClassRosterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.classDetail(id ?? ""),
    queryFn: () => fetchTeacherClassDetail(id!),
    enabled: !!id,
  });

  if (!id) {
    return (
      <Screen>
        <ErrorState message="Class not found" />
      </Screen>
    );
  }

  if (isLoading) {
    return <LoadingState message="Loading roster..." />;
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
      <Card title={data.className} description={`${data.students.length} students`}>
        <View style={styles.actions}>
          <Button
            title="Take Attendance"
            onPress={() =>
              router.push(href(`/(tabs)/class/${id}/attendance/take`))
            }
            style={styles.actionBtn}
          />
          <Button
            title="Attendance Register"
            variant="outline"
            onPress={() =>
              router.push(href(`/(tabs)/class/${id}/attendance/register`))
            }
            style={styles.actionBtn}
          />
        </View>
      </Card>

      <View style={styles.listWrap}>
        <FlashList
          data={data.students}
          keyExtractor={(item, index) => `${item.studentRollNumber}-${index}`}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.roll}>{item.studentRollNumber}</Text>
              <View style={styles.rowInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.email}>{item.email}</Text>
              </View>
            </View>
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
  listWrap: {
    flex: 1,
    minHeight: 240,
    marginTop: spacing.lg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    gap: spacing.md,
  },
  roll: {
    width: 48,
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: "600",
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.label,
    color: colors.text,
  },
  email: {
    ...typography.caption,
    color: colors.textMuted,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
});
