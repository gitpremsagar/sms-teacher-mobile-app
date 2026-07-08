import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { fetchTeacherClasses, fetchTeacherClassDetail } from "@/lib/teacher-api";
import { href } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-client";
import type { TeacherClassSummary } from "@/lib/types/teacher";

function ClassRow({
  item,
  onPress,
  onPressIn,
}: {
  item: TeacherClassSummary;
  onPress: () => void;
  onPressIn: () => void;
}) {
  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      onPressIn={onPressIn}
    >
      <View style={styles.rowText}>
        <Text style={styles.className}>{item.className}</Text>
        <Text style={styles.meta}>
          {item.studentCount} student{item.studentCount === 1 ? "" : "s"}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function ClassListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.classes,
    queryFn: fetchTeacherClasses,
    staleTime: 2 * 60_000,
  });

  if (isLoading) {
    return <LoadingState message="Loading classes..." />;
  }

  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load"}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  const classes = data ?? [];

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()} padded={false}>
      <View style={styles.listWrap}>
        <FlashList
          data={classes}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.empty}>No classes assigned to you yet.</Text>
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <ClassRow
              item={item}
              onPress={() => router.push(href(`/(tabs)/class/${item.id}`))}
              onPressIn={() => {
                void queryClient.prefetchQuery({
                  queryKey: queryKeys.classDetail(item.id),
                  queryFn: () => fetchTeacherClassDetail(item.id),
                });
              }}
            />
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listWrap: {
    flex: 1,
    minHeight: 300,
    padding: spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  rowText: {
    flex: 1,
    gap: spacing.xs,
  },
  className: {
    ...typography.label,
    fontSize: 16,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  chevron: {
    fontSize: 24,
    color: colors.textMuted,
  },
  separator: {
    height: spacing.md,
  },
  empty: {
    textAlign: "center",
    color: colors.textMuted,
    padding: spacing.xl,
  },
});
